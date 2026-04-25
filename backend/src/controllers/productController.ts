import type { Request, Response } from "express";
import Product from "#/models/Product";

export const getAllProducts = async (req: Request, res: Response) => {
  try {
    const products = await Product.find().lean().exec();
    res.status(200).json({ data: products });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getFeaturedProducts = async (req: Request, res: Response) => {
  res.send("Get featured products - To be implemented");
};

export const createProduct = async (req: Request, res: Response) => {
  res.send("Create product - To be implemented");
};
