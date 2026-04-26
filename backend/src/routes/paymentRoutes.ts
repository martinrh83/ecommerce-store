import {
  checkoutSuccess,
  createCheckoutSession,
} from "#/controllers/paymentController";
import { protectRoute } from "#/middlewares/authMiddleware";
import { Router } from "express";

const router = Router();

router.post("/create-checkout-session", protectRoute, createCheckoutSession);
router.get("/checkout-success", protectRoute, checkoutSuccess);
//router.post("/webhook");

export default router;
