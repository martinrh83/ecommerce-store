import {
  addToCart,
  getCart,
  removeFromCart,
} from "#/controllers/cartController";
import { protectRoute } from "#/middlewares/authMiddleware";
import { Router } from "express";

const router = Router();

router.post("/", protectRoute, addToCart);
router.get("/", protectRoute, getCart);
router.delete("/:productId", protectRoute, removeFromCart);
export default router;
