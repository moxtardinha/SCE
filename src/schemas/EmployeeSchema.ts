import { z } from "zod";

export const EmployeeSchema = z.object({
    id: z.int().positive({ message: "ID must be a positive integer" }),
    name: z.string().min(1, { message: "Name is required" }).max(120, { message: "Name must be at most 120 characters long" }),
    email: z.email({ message: "Invalid email address" }).max(160, { message: "Email must be at most 160 characters long" }),
    role: z.enum(["ADMIN", "OPERATOR"], { message: "Role must be ADMIN or OPERATOR" }).default("OPERATOR"),
    active: z.boolean({ message: "Active must be a boolean value" }).default(true),
    createdAt: z.date(),
    updatedAt: z.date(),
});

export const EmployeeCreateSchema = EmployeeSchema
    .omit({ id: true, createdAt: true, updatedAt: true })
    .extend({
        password: z.string().min(6, { message: "Password must be at least 6 characters long" }),
    });

export const EmployeeLoginSchema = EmployeeSchema
    .pick({ email: true })
    .extend({
        password: z.string().min(1, { message: "Password is required" }),
    });

export type Employee = z.infer<typeof EmployeeSchema>;

export type EmployeeCreate = z.infer<typeof EmployeeCreateSchema>;
