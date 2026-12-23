import { z } from "zod";

const productFields = {
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().min(10).max(500),
  category: z.enum([
    "classic",
    "vegetarian",
    "cheese-lovers",
    "signature",
  ]),
  price: z.number().positive(),
  image: z.string().trim().min(1).max(2048),
  ingredients: z.array(z.string().trim().min(1).max(60)).max(30).optional(),
  stock: z.number().int().min(0).optional(),
  lowStockThreshold: z.number().int().min(0).optional(),
  isAvailable: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
};

export const createProductSchema = z.object({
  ...productFields,
  ingredients: productFields.ingredients.default([]),
  stock: productFields.stock.default(0),
  lowStockThreshold: productFields.lowStockThreshold.default(5),
  isAvailable: productFields.isAvailable.default(true),
  isFeatured: productFields.isFeatured.default(false),
});

export const updateProductSchema = z
  .object(productFields)
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update.",
  });