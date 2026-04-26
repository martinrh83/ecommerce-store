import express from "express";
import authRoutes from "#/routes/authRoutes";
import productRoutes from "#/routes/productRoutes";
import cartRoutes from "#/routes/cartRoutes";
import uploadRoutes from "#/routes/uploadRoutes";
import paymentRoutes from "#/routes/paymentRoutes";
import cookieParser from "cookie-parser";
import cors from "cors";

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/uploads", uploadRoutes);
app.use("/api/v1/cart", cartRoutes);
app.use("/api/v1/payments", paymentRoutes);
app.get("/", (req, res) => {
  res.send("Hello, World!");
});

export default app;
