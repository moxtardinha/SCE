import { AuthByEmailService } from "../services/AuthService.js";
import type { Request, Response } from "express";
import { EmployeeLoginSchema } from "../schemas/EmployeeSchema.js";
import { generateToken } from "../config/jwt.js";
import env from "../config/env.js";
export async function AuthByEmailController(req: Request, res: Response) {
  const { email, password } = EmployeeLoginSchema.parse(req.body);
  const result = await AuthByEmailService(email, password);
  if (!result.employee) {
    return res.status(result.status).json({ message: result.message });
  }
  const token = await generateToken(
    {
      id: result.employee?.id,
      email: result.employee?.email,
      role: result.employee?.role,
    },
    env.JWT_SECRET!,
    "3h",
  );
  res.cookie("auth_token", token, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    maxAge: 3 * 60 * 60 * 1000,
  });
  return res
    .status(result.status)
    .json({ message: result.message, employee: result.employee });
}

export async function LogoutController(req: Request, res: Response) {
  res.clearCookie("auth_token");
  return res.status(200).json({ message: "Logout successful" });
}

import { GetEmployeeByIdService } from "../services/EmployeeService.js";

export async function MeController(req: Request, res: Response) {
  const result = await GetEmployeeByIdService(res.locals.user.id);
  if (!result.employee?.active) {
    return res.status(401).json({ message: "Not Authenticated, Log-in Please!" });
  }
  return res.status(200).json({ message: result.message, employee: result.employee });
}