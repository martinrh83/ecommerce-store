import type { Request, Response } from "express";
import { stripe } from "#/config/stripe";
import { ENV } from "#/config/env";
import type { ICartItem } from "#/models/User";
import type { IProduct } from "#/models/Product";
import Order from "#/models/Order";

export const createCheckoutSession = async (req: Request, res: Response) => {
  const user = req.user;
  if (!user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const { cartItems } = user;
  if (!cartItems || cartItems.length === 0) {
    return res.status(400).json({ message: "Cart is empty" });
  }
  try {
    const cart = await user.populate("cartItems.productId");
    const lineItems = cart.cartItems.map((item: ICartItem) => ({
      price_data: {
        currency: "usd",
        product_data: {
          name: (item.productId as IProduct).name,
        },
        unit_amount: (item.productId as IProduct).price * 100, //stripe use cents
      },
      quantity: item.quantity,
    }));

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: lineItems,
      mode: "payment",
      success_url: `${ENV.FRONTEND_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${ENV.FRONTEND_URL}/cart`,
      metadata: {
        userId: user._id.toString(),
      },
    });

    res.status(200).json({ url: session.url, sessionId: session.id });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

export const checkoutSuccess = async (req: Request, res: Response) => {
  res.send("Payment successful! You can close this window.");
  /* const user = req.user;
  const { session_id } = req.query;
  if (!user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  if (!session_id || typeof session_id !== "string") {
    return res.status(400).json({ message: "Missing session_id" });
  }
  try {
    const session = await stripe.checkout.sessions.retrieve(session_id);
    if (!session || session.payment_status !== "paid") {
      return res.status(400).json({ message: "Payment not successful" });
    }
    const products = session.metadata!.products;
    const newOrder = new Order({
      user: session.metadata!.userId,
      products: products.map((product: any) => ({
        product: product.id,
        quantity: product.quantity,
        price: product.price / 100,
      })),
      totalAmount: (session.amount_total as number) / 100,
      stripeSessionId: session.id,
    });
    await newOrder.save();
    user.cartItems = [];
    await user.save();
    res
      .status(200)
      .json({ message: "Payment successful", orderId: newOrder._id });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  } */
};
