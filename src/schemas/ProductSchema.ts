import { z } from "zod";

export const ProductSchema = z.object({
    id: z.number().positive({ message: "ID must be a positive number" }),
    name: z.string().min(1, { message: "Name is required" }),
    description: z.string().optional(),
    price: z.number().nonnegative({ message: "Price must be a non-negative number" }),
    createdAt: z.date(),
    updatedAt: z.date(),
});

export const ProductCreateSchema = ProductSchema.omit({ id: true, createdAt: true, updatedAt: true });

export type Product = z.infer<typeof ProductSchema>;

export type ProductCreate = z.infer<typeof ProductCreateSchema>;