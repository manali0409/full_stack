import express from "express";
import {
  placeOrder,
  getOrders,
  cancelOrder,
} from "../controller/orderController.js";

const router = express.Router();

/* ================= PLACE ORDER ================= */
router.post("/place", placeOrder);

/* ================= GET ORDERS BY USER EMAIL ================= */
router.get("/:email", getOrders);

/* ================= CANCEL ORDER (USER SIDE) ================= */
router.put("/cancel/:orderId", cancelOrder);

export default router;
