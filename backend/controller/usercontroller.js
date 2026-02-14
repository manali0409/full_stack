import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

/* ================= REGISTER ================= */

export const registerUser = async (req, res) => {

  try {

    const { name, email, password } = req.body;

    const exists = await User.findOne({ email });

    if (exists) {
      return res.status(400).json({
        message: "Email already registered",
      });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashed,
    });

    res.status(201).json({
      success: true,
      user,
    });

  } catch (err) {

    console.log("REGISTER ERROR:", err);

    res.status(500).json({
      message: "Register failed",
    });
  }
};


/* ================= LOGIN ================= */

export const loginUser = async (req, res) => {

  try {

    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const match = await bcrypt.compare(
      password,
      user.password
    );

    if (!match) {
      return res.status(400).json({
        message: "Wrong password",
      });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET || "secret",
      { expiresIn: "7d" }
    );

    res.json({
      success: true,
      token,
      user,
    });

  } catch (err) {

    console.log("LOGIN ERROR:", err);

    res.status(500).json({
      message: "Login failed",
    });
  }
};


/* ================= GET USER ================= */

export const getUser = async (req, res) => {

  try {

    const user = await User.findById(req.params.id)
      .select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json(user);

  } catch (err) {

    res.status(500).json({
      message: "Fetch failed",
    });
  }
};


/* ================= UPDATE ================= */

export const updateUser = async (req, res) => {
  try {

    const updateData = {
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      address: req.body.address,
    };

    // ✅ Save image path
    if (req.file) {
      updateData.image =
        "/uploads/profile/" + req.file.filename;
    }

    const updatedUser =
      await User.findByIdAndUpdate(
        req.params.id,
        updateData,
        { new: true }
      );

    if (!updatedUser)
      return res.status(404).json({ message: "User not found" });

    res.json(updatedUser);

  } catch (err) {

    console.log("IMAGE UPDATE ERROR:", err);

    res.status(500).json({ message: "Update failed" });
  }
};



/* ================= DELETE (FIXED) ================= */

export const deleteUser = async (req, res) => {

  try {

    const user = await User.findByIdAndDelete(
      req.params.id
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json({
      success: true,
      message: "User deleted",
    });

  } catch (err) {

    console.log("DELETE ERROR:", err);

    res.status(500).json({
      message: "Delete failed",
    });
  }
};
