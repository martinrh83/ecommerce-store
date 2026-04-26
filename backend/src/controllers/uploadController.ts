import type { Request, Response } from "express";
import cloudinary from "#/config/cloudinary";
import { ENV } from "#/config/env";

/**
 * Generates a signed upload signature for Cloudinary
 * This allows client-side direct uploads while maintaining security
 */
export const generateUploadSignature = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { folder } = req.body;

    // Generate timestamp for signature
    const timestamp = Math.round(Date.now() / 1000);

    // Parameters to sign
    const paramsToSign: Record<string, any> = {
      timestamp,
      folder: `products/${folder || "general"}`,
      // Optional: Add restrictions
      // allowed_formats: "jpg,png,webp,gif",
      // max_file_size: 5242880, // 5MB in bytes
    };

    // Generate signature using Cloudinary SDK
    const signature = cloudinary.utils.api_sign_request(
      paramsToSign,
      ENV.CLOUDINARY_API_SECRET as string,
    );

    // Return signature and required upload parameters
    res.status(200).json({
      signature,
      timestamp,
      cloudName: ENV.CLOUDINARY_CLOUD_NAME,
      apiKey: ENV.CLOUDINARY_API_KEY,
      folder: paramsToSign.folder,
    });
  } catch (error) {
    console.error("Error generating upload signature:", error);
    res.status(500).json({
      message: "Failed to generate upload signature",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};
