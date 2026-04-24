import express from "express";
import authRoutes from "#/routes/authRoute";
import cookieParser from "cookie-parser";
import cors from "cors";

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use("/api/v1/auth", authRoutes);
app.get("/", (req, res) => {
  res.send("Hello, World!");
});

export default app;
