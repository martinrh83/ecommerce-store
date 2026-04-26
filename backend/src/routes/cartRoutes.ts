import { addToCart } from "#/controllers/cartController";
import { protectRoute } from "#/middlewares/authMiddleware";
import { Router } from "express";

const router = Router();

router.post("/", protectRoute, addToCart);

export default router;
