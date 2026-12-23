import { z } from "zod";

export const StockMovementSchema = z.object({
    id: z.int().positive({ message: "ID must be a positive integer" }),
    productId: z.int().positive({ message: "Product ID must be a positive integer" }),
    employeeId: z.int().positive({ message: "Employee ID must be a positive integer" }),
    type: z.enum(["IN", "OUT"], { message: "Type must be IN or OUT" }),
    quantity: z.int().positive({ message: "Quantity must be a positive integer" }),
    reason: z.string().max(255, { message: "Reason must be at most 255 characters long" }).nullish(),
    reversalOf: z.int().positive({ message: "Reversal ID must be a positive integer" }).nullish(),
    createdAt: z.date(),
});

export const StockMovementCreateSchema = StockMovementSchema.omit({ id: true, createdAt: true });

export type StockMovement = z.infer<typeof StockMovementSchema>;

export type StockMovementCreate = z.infer<typeof StockMovementCreateSchema>;
