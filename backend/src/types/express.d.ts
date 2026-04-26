import { JwtPayload } from "jsonwebtoken";
import { IUser } from "#/models/User";

declare global {
  namespace Express {
    interface Request {
      user?: Omit<IUser, "password" | "comparePassword">;
    }
  }
}

export interface JwtPayloadWithUserId extends JwtPayload {
  userId: string;
}
