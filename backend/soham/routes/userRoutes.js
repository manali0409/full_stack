import express from "express";
import {
  createUser,
  loginUser,
  refreshAccessToken,
  getUsers,
  getUserById,
  updateUser,
  deleteUser
} from "../controller/usercontroller.js";

import verifyToken from "../middleware/auth.js";

const router = express.Router();

// PUBLIC
router.post("/create", createUser);

// LOGIN → protected by access token from CREATE
router.post("/login", loginUser);

// REFRESH TOKEN
router.post("/refresh", refreshAccessToken);

// PROTECTED CRUD ROUTES
router.get("/fetch-all", getUsers);
router.get("/fetch/:id", verifyToken, getUserById);
router.put("/update/:id", verifyToken, updateUser);
router.delete("/delete/:id", verifyToken, deleteUser);

export default router;
