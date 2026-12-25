
import { z } from "zod";

const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, {
  message: "Invalid ID.",
});

const menuItemSchema = z.object({
  itemType: z.literal("menu"),
  productId: objectIdSchema,
  quantity: z.number().int().min(1).max(20),
});

const customPizzaItemSchema = z.object({
  itemType: z.literal("custom"),
  baseId: objectIdSchema,
  sauceId: objectIdSchema,
  cheeseId: objectIdSchema,
  vegetableIds: z.array(objectIdSchema).max(8),
  quantity: z.number().int().min(1).max(20),
});

const deliveryDetailsSchema = z.object({
  name: z.string().trim().min(2).max(60),
  phone: z.string().regex(/^[6-9]\d{9}$/),
  email: z.string().trim().email().max(254),
  address: z.string().trim().min(10).max(300),
  pinCode: z.string().regex(/^[1-9]\d{5}$/),
  instructions: z.string().trim().max(300).optional().default(""),
});

export const createOrderSchema = z.object({
  items: z.array(
    z.discriminatedUnion("itemType", [
      menuItemSchema,
      customPizzaItemSchema,
    ])
  ).min(1).max(20),

  deliveryDetails: deliveryDetailsSchema,

  paymentMethod: z.enum(["razorpay", "cod"]).default("razorpay"),

  paymentMode: z.enum(["live", "demo"]).default("live"),
});

export const verifyPaymentSchema = z.object({
  orderId: objectIdSchema,
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().length(64).regex(/^[a-f\d]+$/i),
});

export const demoPaymentSchema = z.object({
  orderId: objectIdSchema,
  outcome: z.enum(["success", "failure"]),
});
