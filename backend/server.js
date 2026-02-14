import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer"; // Added for image uploads

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";

/* ================= PATH ================= */

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, ".env") });

/* ================= APP ================= */

const app = express();

/* ================= CORS ================= */

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

/* ================= BODY ================= */

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* ================= STATIC ================= */
/* ✅ THIS FIXES IMAGE DISPLAY */
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

/* ================= ROUTES ================= */

app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);

/* ================= MULTER ================= */
/* ❌ LOGIC NOT CHANGED – ONLY PATH FIXED */

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/profile"); // profile images
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

/* ================= PROFILE ROUTES ================= */

app.get("/api/profile/:userId", async (req, res) => {
  try {
    const User = (await import("./models/User.js")).default;
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ profile: user });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/api/profile/save", upload.single("image"), async (req, res) => {
  try {
    const User = (await import("./models/User.js")).default;
    const { userId, name, email, phone, address } = req.body;

    const updateData = { name, email, phone, address };

    if (req.file) {
      updateData.image = "/uploads/profile/" + req.file.filename;
    }

    const user = await User.findByIdAndUpdate(userId, updateData, { new: true });

    res.json({ success: true, profile: user });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});


/* ================= ORDERS ROUTE ================= */

app.get("/api/orders/:userId", async (req, res) => {
  try {
    const Order = (await import("./models/Order.js")).default;
    const orders = await Order.find({ userId: req.params.userId });
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/* ================= DB ================= */

mongoose
  .connect(process.env.MONGO_URL)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => {
    console.log("❌ DB Error:", err);
    process.exit(1);
  });

/* ================= TEST ================= */

app.get("/", (req, res) => {
  res.send("Server Running...");
});

/* ================= START ================= */

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on ${PORT}`);
});
