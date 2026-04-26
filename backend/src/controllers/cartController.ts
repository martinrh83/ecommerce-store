import User from "#/models/User";
import type { Request, Response } from "express";

export const addToCart = async (req: Request, res: Response) => {
  const { productId, quantity } = req.body;
  const user = req.user;
  if (!user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const existingItem = user.cartItems.find(
    (el) => el.productId.toString() === productId,
  );
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    user.cartItems.push({
      productId,
      quantity,
    });
  }
  await user.save();
  res
    .status(200)
    .json({ message: "Product added to cart", cart: user.cartItems });
};

export const removeFromCart = async (
  req: Request<{ productId: string }>,
  res: Response,
) => {
  const { productId } = req.params;
  const user = req.user;
  if (!user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  user.cartItems = user.cartItems.filter(
    (item) => item.productId.toString() !== productId,
  );
  await user.save();
  res
    .status(200)
    .json({ message: "Product removed from cart", cart: user.cartItems });
};

export const getCart = async (req: Request, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const user = await User.findById(req.user._id)
    .populate("cartItems.productId")
    .exec();

  res.status(200).json({ cart: user?.cartItems });
};
