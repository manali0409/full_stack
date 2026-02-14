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
      required: true
    },

    price: {
      type: Number,
      required: true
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
      validate: {
        validator: function (v) {
          return v.length === 3;
        },
        message: "Gallery must contain exactly 3 images"
      }
    },

    stock: {
      type: Number,
      default: 1
    },

    isBestSeller: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

export default mongoose.model("Product", productSchema);
