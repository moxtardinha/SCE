import { z } from "zod";

export const UserSchema = z.object({
    id: z.number().positive({ message: "ID must be a positive number" }),
    name: z.string().min(1, { message: "Name is required" }),
    email: z.string().email({ message: "Invalid email address" }),
    password: z.string().min(6, { message: "Password must be at least 6 characters long" }),
    createdAt: z.date(),
    updatedAt: z.date(),
});

export const UserCreateSchema = UserSchema.omit({ id: true, createdAt: true, updatedAt: true });

export type User = z.infer<typeof UserSchema>;

export type UserCreate = z.infer<typeof UserCreateSchema>;