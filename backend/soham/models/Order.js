import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    userEmail: {
      type: String,
      required: true,
    },

    items: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
        },

        title: String,
        price: Number,
        qty: Number,
        image: String,
      },
    ],

    totalAmount: {
      type: Number,
      required: true,
    },

    /* ✅ PAYMENT STATUS */
    paymentStatus: {
      type: String,
      enum: ["PAID", "UNPAID"],
      default: "UNPAID",
    },

    /* ✅ SHIPPING STATUS */
    orderStatus: {
      type: String,
      enum: ["PLACED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"],
      default: "PLACED",
    },

    /* ✅ ADDRESS */
    shippingAddress: {
      first: String,
      last: String,
      phone: String,
      address: String,
      city: String,
      pin: String,
    },
  },

  { timestamps: true }
);

export default mongoose.model("Order", orderSchema);
