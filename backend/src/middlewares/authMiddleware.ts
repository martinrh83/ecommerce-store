import type { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../../utils/jwt";
import User from "#/models/User";

export const protectRoute = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const token = authHeader.split(" ")[1];
  const decoded = verifyAccessToken(token as string);
  if (!decoded) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const user = await User.findById(decoded.userId)
    .select("-password")
    .lean()
    .exec();
  console.log(user);
  if (!user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  req.user = user;
  next();
};

export const adminRoute = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user || req.user.role !== "admin") {
    return res
      .status(403)
      .json({ message: "Forbidden - only admin can access this route" });
  }
  next();
};
