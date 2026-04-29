import User from "#/models/User";
import type { Request, Response } from "express";
import redisClient from "#/config/redis";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../../utils/jwt";
import { refreshTokenKey } from "../../utils/keys";
import { ENV } from "#/config/env";

export const signup = async (req: Request, res: Response) => {
  const { name, email, password } = req.body;
  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "Email already in use" });
    }
    const user = await User.create({ name, email, password });
    res.status(201).json({ message: "User created successfully", user });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }
    const accessToken = generateAccessToken(user._id.toString());
    const refreshToken = generateRefreshToken(user._id.toString());
    console.log(accessToken);
    // Store refresh token in Redis
    if (redisClient.isOpen) {
      await redisClient.setEx(
        refreshTokenKey(user._id.toString()),
        7 * 24 * 60 * 60, // 7 days
        refreshToken,
      );
    }

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true, // Cannot be accessed by JavaScript (XSS protection)
      secure: ENV.NODE_ENV === "production", // HTTPS only in production
      sameSite: "strict", // CSRF protection
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
    });

    res.status(200).json({
      message: "Login successful",
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

export const logout = async (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (refreshToken && redisClient.isOpen) {
      const decoded = verifyRefreshToken(refreshToken);
      if (decoded && decoded.userId) {
        await redisClient.del(refreshTokenKey(decoded.userId));
      }
    }
    res.clearCookie("refreshToken");

    res.status(200).json({ message: "Logout successful" });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

// New endpoint: Refresh access token
export const refreshToken = async (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({ message: "Refresh token required" });
    }

    // Verify refresh token
    const decoded = verifyRefreshToken(refreshToken);

    if (!decoded || !decoded.userId) {
      return res.status(403).json({ message: "Invalid refresh token" });
    }

    // Check if refresh token exists in Redis
    if (redisClient.isOpen) {
      const storedToken = await redisClient.get(
        refreshTokenKey(decoded.userId),
      );

      if (storedToken !== refreshToken) {
        return res.status(403).json({ message: "Invalid refresh token" });
      }
    }

    // Generate new access token
    const newAccessToken = generateAccessToken(decoded.userId);

    res.status(200).json({
      accessToken: newAccessToken,
    });
  } catch (error) {
    res.status(403).json({ message: "Invalid or expired refresh token" });
  }
};
