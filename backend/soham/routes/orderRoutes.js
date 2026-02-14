import express from "express";
import {
  placeOrder,
  updateOrderStatus,
  getUserOrders,
} from "../controller/orderController.js";

const router = express.Router();

/* PLACE ORDER */
router.post("/place", placeOrder);

/* UPDATE STATUS (ADMIN) */
router.put("/status/:id", updateOrderStatus);

/* USER ORDERS */
router.get("/user/:email", getUserOrders);

export default router;
