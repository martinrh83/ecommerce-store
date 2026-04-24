import jwt from "jsonwebtoken";
import { ENV } from "#/config/env";
import type { JwtPayloadWithUserId } from "#/types/express";

export const generateAccessToken = (userId: string) => {
  return jwt.sign({ userId }, ENV.ACCESS_TOKEN_SECRET!, {
    expiresIn: "15m",
  });
};

export const generateRefreshToken = (userId: string) => {
  return jwt.sign({ userId }, ENV.REFRESH_TOKEN_SECRET!, { expiresIn: "7d" });
};

export const verifyAccessToken = (
  token: string,
): JwtPayloadWithUserId | null => {
  try {
    return jwt.verify(token, ENV.ACCESS_TOKEN_SECRET!) as JwtPayloadWithUserId;
  } catch (error) {
    return null;
  }
};

export const verifyRefreshToken = (token: string) => {
  try {
    return jwt.verify(token, ENV.REFRESH_TOKEN_SECRET!) as JwtPayloadWithUserId;
  } catch (error) {
    return null;
  }
};
