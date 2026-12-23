
import mongoose from "mongoose";

const ingredientSnapshotSchema = new mongoose.Schema(
  {
    inventoryItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "InventoryItem",
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
  },
  { _id: false }
);

const customPizzaSchema = new mongoose.Schema(
  {
    base: {
      type: ingredientSnapshotSchema,
      required: true,
    },
    sauce: {
      type: ingredientSnapshotSchema,
      required: true,
    },
    cheese: {
      type: ingredientSnapshotSchema,
      required: true,
    },
    vegetables: {
      type: [ingredientSnapshotSchema],
      default: [],
    },
  },
  { _id: false }
);

const orderItemSchema = new mongoose.Schema(
  {
    itemType: {
      type: String,
      enum: ["menu", "custom"],
      required: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: function () {
        return this.itemType === "menu";
      },
    },
    customPizza: {
      type: customPizzaSchema,
      required: function () {
        return this.itemType === "custom";
      },
    },
    name: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: (items) => items.length > 0,
        message: "An order must contain at least one item.",
      },
    },
    deliveryDetails: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      email: { type: String, required: true },
      address: { type: String, required: true },
      pinCode: { type: String, required: true },
      instructions: { type: String, default: "" },
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
    deliveryFee: {
      type: Number,
      required: true,
      min: 0,
    },
    total: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },
    paymentMethod: {
      type: String,
      enum: ["razorpay", "cod"],
      default: "razorpay",
    },

    paymentMode: {
      type: String,
      enum: ["live", "demo"],
      default: "live",
    },
    razorpayOrderId: String,
    razorpayPaymentId: String,

    refundStatus: {
      type: String,
      enum: ["not-required", "pending", "processed", "failed"],
      default: "not-required",
    },
    razorpayRefundId: {
      type: String,
      default: null,
    },
    refundFailureReason: {
      type: String,
      default: null,
    },
    requiresManualReview: {
      type: Boolean,
      default: false,
    },

    orderStatus: {
      type: String,
      enum: [
        "placed",
        "confirmed",
        "preparing",
        "out-for-delivery",
        "delivered",
        "cancelled",
      ],
      default: "placed",
    },
  },
  { timestamps: true }
);

const Order = mongoose.model("Order", orderSchema);

export default Order;
