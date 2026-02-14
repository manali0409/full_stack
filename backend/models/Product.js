import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    category: {
      type: String,
      required: true,
      lowercase: true // 🔥 prevents MEN/Women mix bug
    },

    price: {
      type: Number,
      required: true,
      min: 0
    },

    description: {
      type: String,
      default: ""
    },

    mainImage: {
      type: String,
      required: true
    },

    galleryImages: {
      type: [String],
      required: true,
      validate: v => v.length === 3 // 🔥 ensure exactly 3
    },

    stock: {
      type: Number,
      default: 1,
      min: 0
    },

    isBestSeller: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

export default mongoose.model("Product", productSchema);
