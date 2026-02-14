import Order from "../models/Order.js";
import Product from "../models/Product.js";

/* ================= PLACE ORDER ================= */
export const placeOrder = async (req, res) => {
  try {
    const { userEmail, items, totalAmount, shippingAddress } = req.body;  
    

    /* ========== VALIDATION ========== */
    if (!userEmail)
      return res.status(400).json({
        success: false,
        message: "Email required",
      });

    if (!items || !Array.isArray(items) || items.length === 0)
      return res.status(400).json({
        success: false,
        message: "Items required",
      });

    if (!totalAmount || totalAmount <= 0)
      return res.status(400).json({
        success: false,
        message: "Invalid total amount",
      });

    if (!shippingAddress)
      return res.status(400).json({
        success: false,
        message: "Address required",
      });

    /* ========== CHECK & REDUCE STOCK ========== */
    for (let item of items) {
      const product = await Product.findById(item.productId);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      if (product.stock < item.qty) {
        return res.status(400).json({
          success: false,
          message: `${product.title} is out of stock`,
        });
      }
    }

    // 🔻 Reduce stock
    for (let item of items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: -item.qty },
      });
    }

    /* ========== CREATE ORDER ========== */
    const order = await Order.create({
      userEmail,
      items,
      totalAmount,
      shippingAddress,
      paymentStatus: "UNPAID",
      orderStatus: "PLACED", // pending
    });

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order,
    });
  } catch (err) {
    console.error("PLACE ORDER ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Order creation failed",
    });
  }
};

/* ================= GET USER ORDERS ================= */
export const getOrders = async (req, res) => {
  try {
    const userEmail = req.params.email;

    if (!userEmail)
      return res.status(400).json({
        success: false,
        message: "Email missing",
      });

    const orders = await Order.find({ userEmail }).sort({
      createdAt: -1,
    });

    res.json({
      success: true,
      orders,
    });
  } catch (err) {
    console.error("GET ORDER ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
    });
  }
};

/* ================= CANCEL ORDER (USER SIDE) ================= */
export const cancelOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId);

    if (!order)
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });

    if (order.orderStatus === "CANCELLED") {
      return res.json({
        success: false,
        message: "Order already cancelled",
      });
    }

    if (order.orderStatus === "DELIVERED") {
      return res.json({
        success: false,
        message: "Delivered order cannot be cancelled",
      });
    }

    /* ========== RESTORE STOCK ========== */
    for (let item of order.items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: item.qty },
      });
    }

    order.orderStatus = "CANCELLED";
    await order.save();

    res.json({
      success: true,
      message: "Order cancelled successfully",
    });
  } catch (err) {
    console.error("CANCEL ORDER ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Cancel order failed",
    });
  }
};
