import { z } from "zod";

export const ProductSchema = z.object({
    id: z.int().positive({ message: "ID must be a positive integer" }),
    sku: z.string().min(1, { message: "SKU is required" }).max(60, { message: "SKU must be at most 60 characters long" }),
    name: z.string().min(1, { message: "Name is required" }).max(160, { message: "Name must be at most 160 characters long" }),
    description: z.string().min(1, { message: "Description is required" }).max(255, { message: "Description must be at most 255 characters long" }),
    quantity: z.int().nonnegative({ message: "Quantity must be a non-negative integer" }).default(0),
    minStock: z.int().nonnegative({ message: "Minimum stock must be a non-negative integer" }).default(0),
    active: z.boolean({ message: "Active must be a boolean value" }).default(true),
    createdAt: z.date(),
    updatedAt: z.date(),
});

export const ProductCreateSchema = ProductSchema.omit({ id: true, createdAt: true, updatedAt: true });

// O saldo só muda por movimentação de estoque.
export const ProductUpdateSchema = ProductCreateSchema.omit({ quantity: true });

export type Product = z.infer<typeof ProductSchema>;

export type ProductCreate = z.infer<typeof ProductCreateSchema>;
