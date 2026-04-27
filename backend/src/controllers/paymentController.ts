import type { Request, Response } from "express";
import { stripe } from "#/config/stripe";
import { ENV } from "#/config/env";
import type { ICartItem } from "#/models/User";
import type { IProduct } from "#/models/Product";
import Order from "#/models/Order";
import User from "#/models/User";
import type Stripe from "stripe";
import Product from "#/models/Product";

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
  try {
    const { session_id } = req.query;
    console.log(session_id);
    if (!session_id || typeof session_id !== "string") {
      return res.status(400).json({ message: "Missing session_id" });
    }

    // Verify the session with Stripe
    const session = await stripe.checkout.sessions.retrieve(session_id);

    if (!session || session.payment_status !== "paid") {
      return res.status(400).json({ message: "Payment not successful" });
    }

    // Check if order exists (created by webhook)
    const order = await Order.findOne({ stripeSessionId: session.id }).populate(
      "products.product",
    );

    if (!order) {
      // Order might not be created yet by webhook (race condition)
      // Frontend should poll or retry
      return res.status(202).json({
        message: "Payment successful, order is being processed",
        sessionId: session.id,
      });
    }

    // Order exists, return details
    res.status(200).json({
      message: "Payment successful",
      orderId: order._id,
      order,
    });
  } catch (error: any) {
    console.error("Error in checkoutSuccess:", error);
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

export const handleWebhook = async (req: Request, res: Response) => {
  const sig = req.headers["stripe-signature"];

  if (!sig) {
    return res.status(400).json({ message: "Missing stripe signature" });
  }

  let event: Stripe.Event;

  try {
    // Verify webhook signature
    event = stripe.webhooks.constructEvent(
      req.body, // This is the raw body from express.raw()
      sig,
      ENV.STRIPE_WEBHOOK_SECRET,
    );
  } catch (err: any) {
    console.error("Webhook signature verification failed:", err.message);
    return res.status(400).json({ message: `Webhook Error: ${err.message}` });
  }

  // Handle the checkout.session.completed event
  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;

    try {
      // Check if order already exists (idempotency)
      const existingOrder = await Order.findOne({
        stripeSessionId: session.id,
      });

      if (existingOrder) {
        console.log(`Order already exists for session: ${session.id}`);
        return res.status(200).json({ received: true });
      }

      // Retrieve the user
      const userId = session.metadata?.userId;
      if (!userId) {
        console.error("No userId in session metadata");
        return res.status(400).json({ message: "Missing userId in metadata" });
      }

      const user = await User.findById(userId).populate("cartItems.productId");
      if (!user) {
        console.error(`User not found: ${userId}`);
        return res.status(404).json({ message: "User not found" });
      }

      // Create order with product snapshots
      const products = user.cartItems.map((item: ICartItem) => {
        const product = item.productId as IProduct;
        return {
          product: product._id,
          quantity: item.quantity,
          price: product.price,
          name: product.name,
          image: product.image,
        };
      });

      const newOrder = new Order({
        user: userId,
        products,
        totalAmount: (session.amount_total as number) / 100, // Convert from cents
        stripeSessionId: session.id,
        paymentStatus: "paid",
      });

      await newOrder.save();
      await Promise.all(
        newOrder.products.map(async (item) => {
          await Product.findByIdAndUpdate(item.product, {
            $inc: { stock: -item.quantity },
          });
        }),
      );
      // Clear user's cart
      user.cartItems = [];
      await user.save();

      console.log(`Order created successfully: ${newOrder._id}`);
    } catch (error: any) {
      console.error("Error creating order from webhook:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  // Return a 200 response to acknowledge receipt of the event
  res.status(200).json({ received: true });
};
