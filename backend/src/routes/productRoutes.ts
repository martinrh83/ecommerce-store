import { Router } from "express";

import {
  createProduct,
  getAllProducts,
  getFeaturedProducts,
} from "#/controllers/productController";
import { adminRoute, protectRoute } from "#/middlewares/authMiddleware";

const router = Router();

router.get("/", protectRoute, adminRoute, getAllProducts);
router.get("/featured", getFeaturedProducts);
router.post("/", protectRoute, adminRoute, createProduct);

export default router;
