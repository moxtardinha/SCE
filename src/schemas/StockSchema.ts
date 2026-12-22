import { z } from "zod"

const StockSchema = z.object({
    id: z.number().positive({ message: "ID must be a positive number" }),
    productId: z.number().positive({ message: "Product ID must be a positive number" }),
    quantity: z.number().nonnegative({ message: "Quantity must be a non-negative number" }),
    createdAt: z.date(),
    updatedAt: z.date(),
})

const StockCreateSchema = StockSchema.omit({ id: true, createdAt: true, updatedAt: true })

export type Stock = z.infer<typeof StockSchema>
export type StockCreate = z.infer<typeof StockCreateSchema>


