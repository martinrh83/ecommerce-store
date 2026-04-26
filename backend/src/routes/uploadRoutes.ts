import { Router } from "express";
import { generateUploadSignature } from "#/controllers/uploadController";
import { adminRoute, protectRoute } from "#/middlewares/authMiddleware";

const router = Router();

// POST /api/v1/uploads/signature - Generate signed upload parameters
// Protected: Admin only
router.post("/signature", protectRoute, adminRoute, generateUploadSignature);

export default router;
