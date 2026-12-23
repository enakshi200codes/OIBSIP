import mongoose from "mongoose";

import Order from "../models/Order.js";
import Product from "../models/Product.js";
import InventoryItem from "../models/InventoryItem.js";

import {
  createPaymentOrder,
  verifyPaymentSignature,
  fetchPaymentDetails,
  refundPayment,
} from "./paymentService.js";

const createError = (message, statusCode, code = null) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  if (code) error.code = code;
  return error;
};

const DELIVERY_FEE = Number(process.env.DELIVERY_FEE ?? 40);

// CREATE PENDING ORDER

export const createPendingOrder = async (userId, orderData) => {
  const preparedItems = [];
  let subtotal = 0;

  for (const item of orderData.items) {
    if (item.itemType === "menu") {
      const product = await Product.findOne({
        _id: item.productId,
        isAvailable: true,
        stock: { $gte: item.quantity },
      });

      if (!product) {
        throw createError("Selected pizza is unavailable.", 400);
      }

      subtotal += product.price * item.quantity;

      preparedItems.push({
        itemType: "menu",
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
      });

      continue;
    }

    const vegetableIds = item.vegetableIds;

    if (new Set(vegetableIds).size !== vegetableIds.length) {
      throw createError("Duplicate vegetables are not allowed.", 400);
    }

    const selections = [
      { id: item.baseId, category: "base" },
      { id: item.sauceId, category: "sauce" },
      { id: item.cheeseId, category: "cheese" },
      ...vegetableIds.map((id) => ({
        id,
        category: "vegetable",
      })),
    ];

    const ingredients = await InventoryItem.find({
      _id: { $in: selections.map((selection) => selection.id) },
      isAvailable: true,
    });

    if (ingredients.length !== selections.length) {
      throw createError("One or more ingredients are unavailable.", 400);
    }

    const ingredientMap = new Map(
      ingredients.map((ingredient) => [
        ingredient._id.toString(),
        ingredient,
      ])
    );

    for (const selection of selections) {
      const ingredient = ingredientMap.get(selection.id);

      if (!ingredient || ingredient.category !== selection.category) {
        throw createError("Invalid ingredient selection.", 400);
      }

      if (ingredient.stock < item.quantity) {
        throw createError(
          `${ingredient.name} has insufficient stock.`,
          400
        );
      }
    }

    const base = ingredientMap.get(item.baseId);
    const sauce = ingredientMap.get(item.sauceId);
    const cheese = ingredientMap.get(item.cheeseId);
    const vegetables = vegetableIds.map((id) => ingredientMap.get(id));

    const unitPrice =
      base.unitPrice +
      sauce.unitPrice +
      cheese.unitPrice +
      vegetables.reduce(
        (total, vegetable) => total + vegetable.unitPrice,
        0
      );

    const itemPrice = Number(unitPrice.toFixed(2));

    subtotal += itemPrice * item.quantity;

    preparedItems.push({
      itemType: "custom",
      name: "Custom Pizza",
      price: itemPrice,
      quantity: item.quantity,
      customPizza: {
        base: { inventoryItem: base._id, name: base.name },
        sauce: { inventoryItem: sauce._id, name: sauce.name },
        cheese: { inventoryItem: cheese._id, name: cheese.name },
        vegetables: vegetables.map((vegetable) => ({
          inventoryItem: vegetable._id,
          name: vegetable.name,
        })),
      },
    });
  }

  if (!Number.isFinite(DELIVERY_FEE) || DELIVERY_FEE < 0) {
    throw createError("Delivery fee configuration is invalid.", 500);
  }

  subtotal = Number(subtotal.toFixed(2));

  const total = Number((subtotal + DELIVERY_FEE).toFixed(2));
  const paymentMethod = orderData.paymentMethod || "razorpay";
  const paymentMode = orderData.paymentMode || "live";

  // CASH ON DELIVERY
  if (paymentMethod === "cod") {
    const session = await mongoose.startSession();
    let codOrder;

    try {
      await session.withTransaction(async () => {
        const [order] = await Order.create(
          [{
            user: userId,
            items: preparedItems,
            deliveryDetails: orderData.deliveryDetails,
            subtotal,
            deliveryFee: DELIVERY_FEE,
            total,
            paymentStatus: "pending",
            paymentMethod: "cod",
            orderStatus: "placed",
          }],
          { session }
        );

        await deductOrderStock(order, session);

        codOrder = order;
      });
    } finally {
      await session.endSession();
    }

    return {
      order: codOrder,
      payment: null,
    };
  }

    // RAZORPAY DEMO MODE
  if (paymentMethod === "razorpay" && paymentMode === "demo") {
    const order = await Order.create({
      user: userId,
      items: preparedItems,
      deliveryDetails: orderData.deliveryDetails,
      subtotal,
      deliveryFee: DELIVERY_FEE,
      total,
      paymentStatus: "pending",
      paymentMethod: "razorpay",
      paymentMode: "demo",
      orderStatus: "placed",
    });

    return {
      order,
      payment: {
        mode: "demo",
        amount: Math.round(total * 100),
        currency: "INR",
      },
    };
  }

  // RAZORPAY
  const amountInPaise = Math.round(total * 100);

  const paymentOrder = await createPaymentOrder(
    amountInPaise,
    `cc-${Date.now()}`
  );

  if (
    paymentOrder.amount !== amountInPaise ||
    paymentOrder.currency !== "INR"
  ) {
    throw createError("Payment order details are invalid.", 502);
  }

  const order = await Order.create({
    user: userId,
    items: preparedItems,
    deliveryDetails: orderData.deliveryDetails,
    subtotal,
    deliveryFee: DELIVERY_FEE,
    total,
    paymentStatus: "pending",
    paymentMethod: "razorpay",
    razorpayOrderId: paymentOrder.id,
    orderStatus: "placed",
  });

  return {
    order,
    payment: {
      id: paymentOrder.id,
      amount: paymentOrder.amount,
      currency: paymentOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    },
  };
};


// DEDUCT STOCK INSIDE A TRANSACTION
const deductOrderStock = async (order, session) => {
  for (const item of order.items) {
    if (item.itemType !== "menu") continue;

    const product = await Product.findOneAndUpdate(
      {
        _id: item.product,
        isAvailable: true,
        stock: { $gte: item.quantity },
      },
      { $inc: { stock: -item.quantity } },
      { new: true, session }
    );

    if (!product) {
      throw createError(
        "Menu stock became unavailable.",
        409,
        "INVENTORY_UNAVAILABLE"
      );
    }

    if (product.stock === 0) {
      product.isAvailable = false;
      await product.save({ session });
    }
  }

  const ingredientUsage = new Map();

  for (const item of order.items) {
    if (item.itemType !== "custom") continue;

    const ingredients = [
      item.customPizza.base,
      item.customPizza.sauce,
      item.customPizza.cheese,
      ...item.customPizza.vegetables,
    ];

    for (const ingredient of ingredients) {
      const id = ingredient.inventoryItem.toString();

      ingredientUsage.set(
        id,
        (ingredientUsage.get(id) || 0) + item.quantity
      );
    }
  }

  for (const [ingredientId, quantity] of ingredientUsage) {
    const ingredient = await InventoryItem.findOneAndUpdate(
      {
        _id: ingredientId,
        isAvailable: true,
        stock: { $gte: quantity },
      },
      { $inc: { stock: -quantity } },
      { new: true, session }
    );

    if (!ingredient) {
      throw createError(
        "Ingredient stock became unavailable.",
        409,
        "INVENTORY_UNAVAILABLE"
      );
    }

    if (ingredient.stock === 0) {
      ingredient.isAvailable = false;
      await ingredient.save({ session });
    }
  }
};

// RETURN A CONSISTENT REFUND RESULT
const getRefundOutcome = (order) => {
  if (!order) {
    throw createError(
      "Order could not be retrieved after refund processing.",
      500
    );
  }

  if (order.refundStatus === "processed") {
    return {
      outcome: "refunded",
      order,
      message:
        "Payment was refunded because the required stock was unavailable.",
    };
  }

  return {
    outcome: "manual_review",
    order,
    message:
      "Payment was captured, but the refund requires manual review. Please contact support.",
  };
};

// REFUND AFTER A CONFIRMED INVENTORY FAILURE
const refundUnfulfillableOrder = async (order, paymentId) => {
  // Only one request can claim this refund.
  // Failed or uncertain refunds are NEVER automatically retried.
  const claimedOrder = await Order.findOneAndUpdate(
    {
      _id: order._id,
      paymentStatus: "pending",
      refundStatus: "not-required",
    },
    {
      $set: {
        paymentStatus: "paid",
        razorpayPaymentId: paymentId,
        refundStatus: "pending",
        requiresManualReview: true,
        orderStatus: "cancelled",
      },
    },
    { new: true }
  );

  if (!claimedOrder) {
    const latestOrder = await Order.findById(order._id);

    if (latestOrder) {
      return getRefundOutcome(latestOrder);
    }

    throw createError("Order could not be found during refund processing.", 404);
  }

  try {
    const refund = await refundPayment(
      paymentId,
      Math.round(claimedOrder.total * 100),
      `cc-refund-${claimedOrder._id}`
    );

    const updatedOrder = await Order.findOneAndUpdate(
      {
        _id: claimedOrder._id,
        refundStatus: "pending",
        razorpayPaymentId: paymentId,
      },
      {
        $set: {
          paymentStatus: "refunded",
          refundStatus: "processed",
          razorpayRefundId: refund.id,
          refundFailureReason: null,
          requiresManualReview: false,
        },
      },
      { new: true }
    );

    if (!updatedOrder) {
      const latestOrder = await Order.findById(claimedOrder._id);
      return getRefundOutcome(latestOrder);
    }

    return getRefundOutcome(updatedOrder);
  } catch (error) {
    // An API/network error does not prove that Razorpay did not process
    // the refund. Do not automatically retry and risk a duplicate refund.
    const updatedOrder = await Order.findOneAndUpdate(
      {
        _id: claimedOrder._id,
        refundStatus: "pending",
      },
      {
        $set: {
          refundStatus: "failed",
          refundFailureReason: String(error.message).slice(0, 500),
          requiresManualReview: true,
        },
      },
      { new: true }
    );

    const latestOrder =
      updatedOrder || (await Order.findById(claimedOrder._id));

    return getRefundOutcome(latestOrder);
  }
};

// SIMULATE RAZORPAY DEMO PAYMENT
export const confirmDemoPayment = async ({
  userId,
  orderId,
  outcome,
}) => {
  if (!["success", "failure"].includes(outcome)) {
    throw createError("Invalid demo payment outcome.", 400);
  }

  const order = await Order.findOne({
    _id: orderId,
    user: userId,
    paymentMethod: "razorpay",
    paymentMode: "demo",
  });

  if (!order) {
    throw createError("Demo order not found.", 404);
  }

  if (order.paymentStatus !== "pending") {
    throw createError("This demo payment has already been processed.", 409);
  }

  // SIMULATED FAILURE
  if (outcome === "failure") {
    const failedOrder = await Order.findOneAndUpdate(
      {
        _id: orderId,
        user: userId,
        paymentStatus: "pending",
        paymentMode: "demo",
      },
      {
        $set: {
          paymentStatus: "failed",
          orderStatus: "cancelled",
        },
      },
      { new: true }
    );

    if (!failedOrder) {
      throw createError("Payment was already processed.", 409);
    }

    return {
      outcome: "failed",
      order: failedOrder,
      message: "Demo payment failed. No money was charged.",
    };
  }

  // SIMULATED SUCCESS
  const session = await mongoose.startSession();
  let confirmedOrder;

  try {
    await session.withTransaction(async () => {
      const pendingOrder = await Order.findOne({
        _id: orderId,
        user: userId,
        paymentStatus: "pending",
        paymentMode: "demo",
      }).session(session);

      if (!pendingOrder) {
        throw createError("Demo order is no longer pending.", 409);
      }

      await deductOrderStock(pendingOrder, session);

      pendingOrder.paymentStatus = "paid";
      pendingOrder.orderStatus = "confirmed";

      await pendingOrder.save({ session });

      confirmedOrder = pendingOrder;
    });
  } catch (error) {
    if (error.code === "INVENTORY_UNAVAILABLE") {
      await Order.findOneAndUpdate(
        {
          _id: orderId,
          paymentStatus: "pending",
          paymentMode: "demo",
        },
        {
          $set: {
            paymentStatus: "failed",
            orderStatus: "cancelled",
          },
        }
      );
    }

    throw error;
  } finally {
    await session.endSession();
  }

  return {
    outcome: "confirmed",
    order: confirmedOrder,
    message: "Demo payment successful. No real money was charged.",
  };
};

// VERIFY PAYMENT AND CONFIRM ORDER
export const confirmPaidOrder = async ({
  userId,
  orderId,
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}) => {
  const existingOrder = await Order.findOne({
    _id: orderId,
    user: userId,
  });

  if (!existingOrder) {
    throw createError("Order not found.", 404);
  }

  if (
    existingOrder.paymentMethod !== "razorpay" ||
    existingOrder.paymentMode !== "live"
  ) {
    throw createError("This order is not a live Razorpay payment.", 400);
  }

  if (existingOrder.razorpayOrderId !== razorpayOrderId) {
    throw createError("Payment order does not match.", 400);
  }

  if (
    !verifyPaymentSignature(
      existingOrder.razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature
    )
  ) {
    throw createError("Payment signature verification failed.", 400);
  }

  // Verify the actual payment with Razorpay.
  const payment = await fetchPaymentDetails(razorpayPaymentId);

  if (
    payment.order_id !== existingOrder.razorpayOrderId ||
    payment.status !== "captured" ||
    payment.amount !== Math.round(existingOrder.total * 100) ||
    payment.currency !== "INR"
  ) {
    throw createError("Payment details do not match the order.", 400);
  }

  // Idempotent handling of duplicate callbacks.
  if (existingOrder.paymentStatus === "paid") {
    if (existingOrder.razorpayPaymentId !== razorpayPaymentId) {
      throw createError("This order has already been paid.", 409);
    }

    return getRefundOutcome(existingOrder);
  }

  if (existingOrder.paymentStatus !== "pending") {
    throw createError("This order cannot be confirmed.", 409);
  }

  const session = await mongoose.startSession();
  let confirmedOrder;

  try {
    await session.withTransaction(async () => {
      const order = await Order.findOne({
        _id: orderId,
        user: userId,
        paymentStatus: "pending",
        refundStatus: "not-required",
      }).session(session);

      if (!order) {
        throw createError(
          "Order is no longer available for confirmation.",
          409,
          "ORDER_STATE_CONFLICT"
        );
      }

      await deductOrderStock(order, session);

      order.paymentStatus = "paid";
      order.razorpayPaymentId = razorpayPaymentId;
      order.orderStatus = "confirmed";

      await order.save({ session });

      confirmedOrder = order;
    });
  } catch (error) {
    // Refund ONLY when stock deduction itself failed.
    if (error.code === "INVENTORY_UNAVAILABLE") {
      return await refundUnfulfillableOrder(
        existingOrder,
        razorpayPaymentId
      );
    }

    throw error;
  } finally {
    await session.endSession();
  }

  return {
    outcome: "confirmed",
    order: confirmedOrder,
    message: "Payment verified and order confirmed.",
  };
};

// GET CUSTOMER ORDERS
export const getUserOrders = async (userId) => {
  return Order.find({ user: userId })
    .populate("items.product", "name image")
    .sort({ createdAt: -1 });
};

// GET ALL ORDERS
export const getAllOrders = async () => {
  return Order.find()
    .populate("user", "name email")
    .populate("items.product", "name image")
    .sort({ createdAt: -1 });
};


export const cancelUserOrder = async (userId, orderId) => {
  const session = await mongoose.startSession();
  let cancelledOrder;

  try {
    await session.withTransaction(async () => {
      const order = await Order.findOne({
        _id: orderId,
        user: userId,
      }).session(session);

      if (!order) {
        throw createError("Order not found.", 404);
      }

      if (order.orderStatus === "cancelled") {
        throw createError("This order is already cancelled.", 409);
      }

      if (!["placed", "confirmed"].includes(order.orderStatus)) {
        throw createError(
          "This order can no longer be cancelled.",
          409
        );
      }

      const isCOD = order.paymentMethod === "cod";
      const isDemo = order.paymentMethod === "razorpay" &&
        order.paymentMode === "demo";

      if (!isCOD && !isDemo) {
        throw createError(
          "This payment type requires refund processing before cancellation.",
          409
        );
      }

      if (isDemo && order.paymentStatus === "failed") {
        throw createError("This payment has already failed.", 409);
      }

      if (
        isDemo &&
        !["pending", "paid"].includes(order.paymentStatus)
      ) {
        throw createError("This order cannot be cancelled.", 409);
      }

      // Pending demo orders have not deducted stock.
      // COD and successfully paid demo orders have deducted stock.
      const stockWasDeducted =
        isCOD || (isDemo && order.paymentStatus === "paid");

      if (stockWasDeducted) {
        for (const item of order.items) {
          if (item.itemType === "menu") {
            const product = await Product.findByIdAndUpdate(
              item.product,
              {
                $inc: { stock: item.quantity },
                $set: { isAvailable: true },
              },
              { new: true, session }
            );

            if (!product) {
              throw createError(
                "Could not restore menu item stock.",
                500
              );
            }

            continue;
          }

          const ingredients = [
            item.customPizza.base,
            item.customPizza.sauce,
            item.customPizza.cheese,
            ...item.customPizza.vegetables,
          ];

          for (const ingredient of ingredients) {
            const restored = await InventoryItem.findByIdAndUpdate(
              ingredient.inventoryItem,
              {
                $inc: { stock: item.quantity },
                $set: { isAvailable: true },
              },
              { new: true, session }
            );

            if (!restored) {
              throw createError(
                `Could not restore stock for ${ingredient.name}.`,
                500
              );
            }
          }
        }
      }

      order.orderStatus = "cancelled";

      if (isDemo && order.paymentStatus === "pending") {
        order.paymentStatus = "failed";
      }

      await order.save({ session });

      cancelledOrder = order;
    });
  } finally {
    await session.endSession();
  }

  return cancelledOrder;
};


// UPDATE ORDER STATUS

export const updateOrderStatus = async (orderId, status) => {
  const allowedStatuses = [
    "placed",
    "confirmed",
    "preparing",
    "out-for-delivery",
    "delivered",
    "cancelled",
  ];

  if (!allowedStatuses.includes(status)) {
    throw createError("Invalid order status.", 400);
  }

  const session = await mongoose.startSession();
  let updatedOrder;

  try {
    await session.withTransaction(async () => {
      const order = await Order.findById(orderId).session(session);

      if (!order) {
        throw createError("Order not found.", 404);
      }

      if (order.orderStatus === "cancelled") {
        throw createError("This order has already been cancelled.", 409);
      }

      const isCOD = order.paymentMethod === "cod";

      if (status !== "cancelled") {
        if (isCOD) {
          if (order.paymentStatus !== "pending") {
            throw createError(
              "This COD order cannot be progressed.",
              409
            );
          }
        } else if (
          order.paymentStatus !== "paid" ||
          order.refundStatus === "processed"
        ) {
          throw createError(
            "Only successfully paid, non-refunded orders can be progressed.",
            409
          );
        }
      }

      // Restore stock when a COD order is cancelled.
      if (status === "cancelled" && isCOD) {
        for (const item of order.items) {
          if (item.itemType === "menu") {
            const product = await Product.findByIdAndUpdate(
              item.product,
              {
                $inc: { stock: item.quantity },
                $set: { isAvailable: true },
              },
              { new: true, session }
            );

            if (!product) {
              throw createError(
                "Could not restore menu item stock.",
                500
              );
            }

            continue;
          }

          const ingredients = [
            item.customPizza.base,
            item.customPizza.sauce,
            item.customPizza.cheese,
            ...item.customPizza.vegetables,
          ];

          for (const ingredient of ingredients) {
            const restored = await InventoryItem.findByIdAndUpdate(
              ingredient.inventoryItem,
              {
                $inc: { stock: item.quantity },
                $set: { isAvailable: true },
              },
              { new: true, session }
            );

            if (!restored) {
              throw createError(
                `Could not restore stock for ${ingredient.name}.`,
                500
              );
            }
          }
        }
      }

      order.orderStatus = status;

      // Mark COD as paid only when delivery (and cash collection) is confirmed.
      if (isCOD && status === "delivered") {
        order.paymentStatus = "paid";
      }

      await order.save({ session });
      updatedOrder = order;
    });
  } finally {
    await session.endSession();
  }

  return updatedOrder;
};
