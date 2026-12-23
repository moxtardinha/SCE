import { AuthByEmailRepository } from "../repositories/AuthRepository.js";
import argon2 from "argon2";
export async function AuthByEmailService(email: string, password: string) {
  const [employee] = await AuthByEmailRepository(email);
  if (!employee) {
    return { message: "Invalid email or password", status: 401 };
  }
  if (!employee.active) {
    return { message: "Invalid email or password", status: 401 };
  }
  if (employee.email != email) {
    return { message: "Invalid email or password", status: 401 };
  }
  const validatePassword = await argon2.verify(
    employee.password_hash,
    password,
  );
  if (!validatePassword) {
    return { message: "Invalid email or password", status: 401 };
  }
  return {
    message: "Authentication successful",
    status: 200,
    employee: {
      id: employee.id,
      name: employee.name,
      email: employee.email,
      role: employee.role,
    },
  };
}
