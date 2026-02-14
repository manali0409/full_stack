import express from "express";
import upload from "../middleware/upload.js";
import verifyToken from "../middleware/auth.js"; // ✅ ADD THIS LINE

import {
  registerUser,
  loginUser,
  getUser,
  updateUser,
  deleteUser
} from "../controller/usercontroller.js";

const router = express.Router();

/* ================= AUTH ================= */

router.post("/register", registerUser);
router.post("/login", loginUser);

/* ================= USER ================= */

router.get("/:id", getUser);
router.put("/:id", updateUser);

router.put(
  "/update/:id",
  verifyToken, // ✅ NOW IT WORKS
  upload.single("image"),
  updateUser
);

router.delete("/:id", deleteUser);

export default router;
