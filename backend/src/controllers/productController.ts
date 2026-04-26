import type { Request, Response } from "express";
import Product from "#/models/Product";
import { validateCloudinaryUrl } from "#/utils/cloudinaryHelper";
import {
  addToFeaturedSet,
  deleteProductCache,
  getFeaturedProductIds,
  getProductCache,
  removeFromFeaturedSet,
  setProductCache,
} from "#/services/cacheService";
import { get } from "mongoose";

export const getAllProducts = async (req: Request, res: Response) => {
  try {
    const products = await Product.find().lean().exec();
    res.status(200).json({ data: products });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

export const createProduct = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { name, description, price, image, category, stock, isFeatured } =
      req.body;

    if (!name || !description || !price || !image || !category || !stock) {
      res.status(400).json({
        message: "Missing required fields",
        required: [
          "name",
          "description",
          "price",
          "image",
          "category",
          "stock",
        ],
      });
      return;
    }

    if (typeof price !== "number" || price < 0) {
      res.status(400).json({ message: "Price must be a positive number" });
      return;
    }

    if (typeof stock !== "number" || stock < 0) {
      res.status(400).json({ message: "Stock must be a positive number" });
      return;
    }

    if (!validateCloudinaryUrl(image)) {
      res.status(400).json({
        message:
          "Invalid image URL. Image must be uploaded to Cloudinary first.",
      });
      return;
    }

    const product = await Product.create({
      name,
      description,
      price,
      image,
      category,
      stock,
      isFeatured: isFeatured || false,
    });

    if (product.isFeatured) {
      await addToFeaturedSet(product._id.toString());
      await setProductCache(product._id.toString(), product);
    }

    res.status(201).json({ success: true, data: product });
  } catch (error) {
    console.error("Error creating product:", error);

    if (error instanceof Error && error.name === "ValidationError") {
      res
        .status(400)
        .json({ message: "Validation error", error: error.message });
      return;
    }

    if (error instanceof Error && "code" in error && error.code === 11000) {
      res.status(409).json({ message: "Product already exists" });
      return;
    }

    res.status(500).json({
      message: "Internal server error",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const getProductById = async (req: Request, res: Response) => {
  const { id } = req.params as { id: string };
  try {
    const product = await Product.findById(id).lean().exec();
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.status(200).json({ data: product });
  } catch {
    res.status(500).json({ message: "Internal server error" });
  }
};

export const deleteProduct = async (req: Request, res: Response) => {
  const { id } = req.params as { id: string };
  try {
    const product = await Product.findByIdAndDelete(id).exec();
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (product.isFeatured) {
      await removeFromFeaturedSet(id);
    }
    await deleteProductCache(id);

    res.status(200).json({ message: "Product deleted successfully" });
  } catch {
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getRecommendedProducts = async (req: Request, res: Response) => {
  try {
    const products = await Product.aggregate([
      { $sample: { size: 5 } },
      { $project: { _id: 1, name: 1, price: 1, image: 1, description: 1 } },
    ]).exec();
    res.status(200).json({ data: products });
  } catch {
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getProductsByCategory = async (req: Request, res: Response) => {
  const { category } = req.params;
  try {
    const products = await Product.find({ category }).lean().exec();
    res.status(200).json({ data: products });
  } catch {
    res.status(500).json({ message: "Internal server error" });
  }
};

export const toggleFeaturedProduct = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  const { id } = req.params;
  try {
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    product.isFeatured = !product.isFeatured;
    const updatedProduct = await product.save();

    if (updatedProduct.isFeatured) {
      await addToFeaturedSet(updatedProduct._id.toString());
      await setProductCache(updatedProduct._id.toString(), updatedProduct);
    } else {
      await removeFromFeaturedSet(updatedProduct._id.toString());
      await deleteProductCache(updatedProduct._id.toString());
    }

    res.status(200).json({ data: updatedProduct });
  } catch {
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getFeaturedProducts = async (req: Request, res: Response) => {
  try {
    const featuredIds = await getFeaturedProductIds();
    if (featuredIds.length > 0) {
      const featuredProducts = await Promise.all(
        featuredIds.map((id) => getProductCache(id)),
      );
      return res
        .status(200)
        .json({ source: "cache", data: featuredProducts.filter(Boolean) });
    }
    const products = await Product.find({ isFeatured: true }).lean().exec();
    return res.status(200).json({ source: "database", data: products });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

export const updateProduct = async (req: Request, res: Response) => {
  const { id } = req.params as { id: string };
  const { name, description, price, image, category, stock } = req.body;

  try {
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (price !== undefined) {
      if (typeof price !== "number" || price < 0) {
        return res
          .status(400)
          .json({ message: "Price must be a positive number" });
      }
      product.price = price;
    }
    if (image !== undefined) {
      if (!validateCloudinaryUrl(image)) {
        return res.status(400).json({
          message:
            "Invalid image URL. Image must be uploaded to Cloudinary first.",
        });
      }
      product.image = image;
    }
    if (category !== undefined) product.category = category;
    if (stock !== undefined) {
      if (typeof stock !== "number" || stock < 0) {
        return res
          .status(400)
          .json({ message: "Stock must be a positive number" });
      }
      product.stock = stock;
    }

    const updatedProduct = await product.save();

    if (updatedProduct.isFeatured) {
      await addToFeaturedSet(updatedProduct._id.toString());
      await setProductCache(updatedProduct._id.toString(), updatedProduct);
    } else {
      await deleteProductCache(updatedProduct._id.toString());
      await removeFromFeaturedSet(updatedProduct._id.toString());
    }

    return res.status(200).json({ data: updatedProduct });
  } catch {
    return res.status(500).json({ message: "Internal server error" });
  }
};
