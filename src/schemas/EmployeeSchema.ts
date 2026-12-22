import { z } from "zod";

export const EmployeeSchema = z.object({
    id: z.number().positive({ message: "ID must be a positive number" }),
    name: z.string().min(1, { message: "Name is required" }),
    email: z.string().email({ message: "Invalid email address" }),
    position: z.string().min(1, { message: "Position is required" }),
    salary: z.number().nonnegative({ message: "Salary must be a non-negative number" }),
    createdAt: z.date(),
    updatedAt: z.date(),
});

export const EmployeeCreateSchema = EmployeeSchema.omit({ id: true, createdAt: true, updatedAt: true });

export type Employee = z.infer<typeof EmployeeSchema>;

export type EmployeeCreate = z.infer<typeof EmployeeCreateSchema>;