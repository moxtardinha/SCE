import { verifyToken } from "../config/jwt.js";
import type { Request, Response, NextFunction } from "express";
import env from "../config/env.js";
export async function AuthMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const auth_cookie = req.cookies.auth_token;
  if (!auth_cookie) {
    return res
      .status(403)
      .json({ message: "Not Authenticated, Log-in Please!" });
  }
  const verify = await verifyToken(auth_cookie, env.JWT_SECRET!);
  if (!verify) {
    return res.status(401).json({ message: "Invalid Token!" });
  }
  res.locals.user = verify;
  next();
}
