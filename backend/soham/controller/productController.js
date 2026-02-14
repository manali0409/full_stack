import Product from "../models/Product.js";

/* ================= CREATE PRODUCT ================= */
export const createProduct = async (req, res) => {
  try {
    const {
      title,
      category,
      price,
      description,
      stock,
      isBestSeller
    } = req.body;

    // VALIDATION
    if (!req.files?.mainImage || !req.files?.galleryImages) {
      return res.status(400).json({
        message: "Main image and 3 gallery images are required"
      });
    }

    if (req.files.galleryImages.length !== 3) {
      return res.status(400).json({
        message: "Exactly 3 gallery images are required"
      });
    }

    // CREATE PRODUCT
    const product = await Product.create({
      title,
      category,
      price,
      description,
      stock,
      // 🔴 IMPORTANT FIX → force boolean
      isBestSeller: isBestSeller === "true",
      mainImage: req.files.mainImage[0].path,
      galleryImages: req.files.galleryImages.map(img => img.path)
    });

    res.status(201).json(product);

  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

/* ================= GET ALL PRODUCTS ================= */
export const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* ================= GET PRODUCT BY ID ================= */
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* ================= GET RELATED PRODUCTS ================= */
export const getRelatedProducts = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const relatedProducts = await Product.find({
      category: product.category,
      _id: { $ne: product._id }
    }).limit(4);

    res.json(relatedProducts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* ================= UPDATE PRODUCT ================= */
export const updateProduct = async (req, res) => {
  try {
    const updateData = {
      ...req.body
    };

    // 🔴 FORCE BOOLEAN ON UPDATE TOO
    if (req.body.isBestSeller !== undefined) {
      updateData.isBestSeller = req.body.isBestSeller === "true";
    }

    if (req.files?.mainImage) {
      updateData.mainImage = req.files.mainImage[0].path;
    }

    if (req.files?.galleryImages) {
      if (req.files.galleryImages.length !== 3) {
        return res.status(400).json({
          message: "Exactly 3 gallery images are required"
        });
      }

      updateData.galleryImages = req.files.galleryImages.map(img => img.path);
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    if (!updatedProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(updatedProduct);

  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

/* ================= DELETE PRODUCT ================= */
export const deleteProduct = async (req, res) => {
  try {
    const deletedProduct = await Product.findByIdAndDelete(req.params.id);

    if (!deletedProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({ message: "Product deleted successfully" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* ================= BEST SELLERS ================= */
export const getBestSellers = async (req, res) => {
  try {
    const products = await Product.find({ isBestSeller: true }).limit(8);
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
