/**
 * Validates that a URL is from your Cloudinary account
 * Prevents users from submitting arbitrary URLs
 */
export const validateCloudinaryUrl = (url: string): boolean => {
  if (!url || typeof url !== "string") {
    return false;
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  if (!cloudName) {
    throw new Error("CLOUDINARY_CLOUD_NAME is not configured");
  }

  // Check if URL is from Cloudinary and matches our cloud name
  const cloudinaryPattern = new RegExp(
    `^https://res\\.cloudinary\\.com/${cloudName}/`,
  );

  return cloudinaryPattern.test(url);
};

/**
 * Extracts the public_id from a Cloudinary URL
 * Example: https://res.cloudinary.com/demo/image/upload/v123/products/laptop.jpg
 * Returns: products/laptop
 */
export const extractPublicIdFromUrl = (url: string): string | null => {
  try {
    if (!validateCloudinaryUrl(url)) {
      return null;
    }

    // Match pattern: /upload/v{version}/{public_id}.{format}
    // or: /upload/{public_id}.{format}
    const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.\w+$/);

    if (!match || !match[1]) {
      return null;
    }

    return match[1];
  } catch (error) {
    console.error("Error extracting public_id from URL:", error);
    return null;
  }
};
