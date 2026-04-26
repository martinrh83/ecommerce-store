import { Router } from "express";

import {
  createProduct,
  getAllProducts,
  getFeaturedProducts,
  getProductById,
  getProductsByCategory,
  getRecommendedProducts,
  toggleFeaturedProduct,
  updateProduct,
} from "#/controllers/productController";
import { adminRoute, protectRoute } from "#/middlewares/authMiddleware";

const router = Router();

router.get("/", protectRoute, adminRoute, getAllProducts);
router.post("/", protectRoute, adminRoute, createProduct);
router.get("/featured", getFeaturedProducts);
router.get("/recommended", getRecommendedProducts);
router.get("/category/:category", getProductsByCategory);
router.patch("/:id", protectRoute, adminRoute, updateProduct);
router.patch("/:id/featured", protectRoute, adminRoute, toggleFeaturedProduct);
router.get("/:id", getProductById);

export default router;
