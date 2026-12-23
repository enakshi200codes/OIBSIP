import { z } from "zod";

export const createInventorySchema = z.object({
  name: z.string().trim().min(2).max(100),
  category: z.enum(["base", "sauce", "cheese", "vegetable"]),
  stock: z.number().int().min(0),
  unitPrice: z.number().min(0),
  lowStockThreshold: z.number().int().min(0).default(20),
  unit: z.string().trim().min(1).max(30).default("units"),
});

export const updateInventorySchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    category: z.enum(["base", "sauce", "cheese", "vegetable"]),
    stock: z.number().int().min(0),
    unitPrice: z.number().min(0),
    lowStockThreshold: z.number().int().min(0),
    unit: z.string().trim().min(1).max(30),
    isAvailable: z.boolean(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update.",
  });