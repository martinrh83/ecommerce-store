import { JwtPayload } from "jsonwebtoken";
import { IUser } from "#/models/User";
import { Leandocument } from "mongoose";

declare global {
  namespace Express {
    interface Request {
      user?: LeanDocument<Omit<IUser, "password" | "comparePassword">>;
    }
  }
}

export interface JwtPayloadWithUserId extends JwtPayload {
  userId: string;
}
