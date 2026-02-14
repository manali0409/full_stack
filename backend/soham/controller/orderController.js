import Order from "../models/Order.js";
import Product from "../models/Product.js";

/* ================= PLACE ORDER ================= */
export const placeOrder = async (req, res) => {
  try {
    const {
      userEmail,
      items,
      totalAmount,
      shippingAddress,
    } = req.body;

    /* ✅ CHECK STOCK */
    for (let item of items) {
      const product = await Product.findById(item.productId);

      if (!product) {
        return res.status(404).json({
          message: "Product not found",
        });
      }

      if (product.stock < item.qty) {
        return res.status(400).json({
          message: `${product.title} is out of stock`,
        });
      }
    }

    /* ✅ REDUCE STOCK */
    for (let item of items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: -item.qty },
      });
    }

    /* ✅ CREATE ORDER */
    const order = await Order.create({
      userEmail,
      items,
      totalAmount,

      paymentStatus: "PAID", // because user placed order
      orderStatus: "PLACED",

      shippingAddress,
    });

    res.status(201).json({
      message: "Order placed successfully",
      order,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


/* ================= UPDATE STATUS (ADMIN) ================= */
export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus: status },
      { new: true }
    );

    res.json(order);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


/* ================= GET USER ORDERS ================= */
export const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      userEmail: req.params.email,
    }).sort({ createdAt: -1 });

    res.json(orders);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
