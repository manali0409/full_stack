import Product from "../models/Product.js";

/* ================= CREATE ================= */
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

    if (!req.files?.mainImage || !req.files?.galleryImages) {
      return res.status(400).json({
        message: "Main + 3 gallery images required"
      });
    }

    if (req.files.galleryImages.length !== 3) {
      return res.status(400).json({
        message: "Upload exactly 3 gallery images"
      });
    }

    const product = await Product.create({
      title,
      category: category.toLowerCase(),
      price: Number(price),
      description,
      stock: Number(stock),
      isBestSeller: isBestSeller === "true",

      mainImage: `/uploads/product/${req.files.mainImage[0].filename}`,
      galleryImages: req.files.galleryImages.map(
        img => `/uploads/product/${img.filename}`
      )
    });

    res.status(201).json(product);
  } catch (error) {
    console.error("CREATE ERROR:", error);
    res.status(400).json({ message: error.message });
  }
};

/* ================= GET ALL ================= */
export const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


/* ================= CATEGORIES ================= */
export const getCategories = async (req, res) => {
  try {
    const categories = await Product.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


/* ================= GET BY ID ================= */
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Not found" });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
export const getProductsByCategory = async (req, res) => {
  const category = req.params.category.toLowerCase();
  const products = await Product.find({ category });
  res.json(products);
};


/* ================= RELATED ================= */
export const getRelatedProducts = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Not found" });
    }

    const related = await Product.find({
      category: product.category,
      _id: { $ne: product._id }
    }).limit(4);

    res.json(related);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* ================= UPDATE ================= */
export const updateProduct = async (req, res) => {
  try {
    const updateData = { ...req.body };

    if (req.body.category) {
      updateData.category = req.body.category.toLowerCase();
    }

    if (req.body.isBestSeller !== undefined) {
      updateData.isBestSeller = req.body.isBestSeller === "true";
    }

    if (req.body.stock !== undefined) {
      updateData.stock = Number(req.body.stock);
    }

    if (req.files?.mainImage) {
      updateData.mainImage =
        `/uploads/product/${req.files.mainImage[0].filename}`;
    }

    if (req.files?.galleryImages) {
      if (req.files.galleryImages.length !== 3) {
        return res.status(400).json({
          message: "Need exactly 3 gallery images"
        });
      }

      updateData.galleryImages =
        req.files.galleryImages.map(
          img => `/uploads/product/${img.filename}`
        );
    }

    const updated =
      await Product.findByIdAndUpdate(
        req.params.id,
        updateData,
        { new: true, runValidators: true }
      );

    if (!updated) {
      return res.status(404).json({ message: "Not found" });
    }

    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

/* ================= DELETE ================= */
export const deleteProduct = async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Not found" });
    }
    res.json({ message: "Deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* ================= BEST ================= */
export const getBestSellers = async (req, res) => {
  try {
    const products = await Product.find({ isBestSeller: true }).limit(8);
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* ================= STOCK ================= */
export const reduceStock = async (req, res) => {
  try {
    const { quantity } = req.body;
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Not found" });
    }

    if (product.stock < quantity) {
      return res.status(400).json({ message: "No stock" });
    }

    product.stock -= Number(quantity);
    await product.save();

    res.json({ success: true, stock: product.stock });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
