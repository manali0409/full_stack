import express from "express";
import {
  createProduct,
  getAllProducts,
  getProductById,
  getRelatedProducts,
  updateProduct,
  deleteProduct,
  getBestSellers,
  reduceStock,
  getCategories   
} from "../controller/productController.js";

import upload from "../middleware/upload.js";

const router = express.Router();

router.get("/categories/all", getCategories);

router.post(
  "/",
  upload.fields([
    { name: "mainImage", maxCount: 1 },
    { name: "galleryImages", maxCount: 3 }
  ]),
  createProduct
);

router.get("/", getAllProducts);
router.get("/best-sellers", getBestSellers);
router.get("/:id", getProductById);
router.get("/:id/related", getRelatedProducts);



router.put(
  "/:id",
  upload.fields([
    { name: "mainImage", maxCount: 1 },
    { name: "galleryImages", maxCount: 3 }
  ]),
  updateProduct
);

router.delete("/:id", deleteProduct);
router.put("/reduce-stock/:id", reduceStock);

export default router;
