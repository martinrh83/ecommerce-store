import {
  checkoutSuccess,
  createCheckoutSession,
  handleWebhook,
} from "#/controllers/paymentController";
import { protectRoute } from "#/middlewares/authMiddleware";
import { Router } from "express";

const router = Router();

router.post("/create-checkout-session", protectRoute, createCheckoutSession);
router.get("/checkout-success", checkoutSuccess); // No auth needed - uses session_id
router.post("/webhook", handleWebhook); // No auth - Stripe signature verification

export default router;
