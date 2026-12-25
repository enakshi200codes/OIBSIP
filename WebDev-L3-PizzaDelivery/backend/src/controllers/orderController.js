
import {
  createPendingOrder,
  confirmPaidOrder,
  confirmDemoPayment,
  getUserOrders,
  getAllOrders,
  updateOrderStatus,
  cancelUserOrder,
} from "../services/orderService.js";

import {
  createOrderSchema,
  verifyPaymentSchema,
  demoPaymentSchema,
} from "../validators/orderValidator.js";

// CREATE ORDER
export const createOrder = async (req, res, next) => {
  try {
    const validation = createOrderSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid order details.",
        errors: validation.error.issues,
      });
    }

    const result = await createPendingOrder(
      req.user._id,
      validation.data
    );

    const isCOD = result.order.paymentMethod === "cod";

    return res.status(201).json({
      success: true,
      message: isCOD
        ? "Your COD order has been placed successfully."
        : "Order created. Complete payment to confirm it.",
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// VERIFY REAL RAZORPAY PAYMENT
export const verifyOrderPayment = async (req, res, next) => {
  try {
    const validation = verifyPaymentSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment verification details.",
        errors: validation.error.issues,
      });
    }

    const result = await confirmPaidOrder({
      userId: req.user._id,
      ...validation.data,
    });

    const statusCode =
      result.outcome === "manual_review" ? 202 : 200;

    return res.status(statusCode).json({
      success: result.outcome !== "manual_review",
      outcome: result.outcome,
      message: result.message,
      order: result.order,
    });
  } catch (error) {
    next(error);
  }
};

// SIMULATE DEMO PAYMENT
export const verifyDemoPayment = async (req, res, next) => {
  try {
    const validation = demoPaymentSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid demo payment details.",
        errors: validation.error.issues,
      });
    }

    const result = await confirmDemoPayment({
      userId: req.user._id,
      ...validation.data,
    });

    return res.status(200).json({
      success: result.outcome === "confirmed",
      outcome: result.outcome,
      message: result.message,
      order: result.order,
    });
  } catch (error) {
    next(error);
  }
};

// GET CUSTOMER ORDERS
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await getUserOrders(req.user._id);

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

// GET ALL ORDERS
export const getOrders = async (req, res, next) => {
  try {
    const orders = await getAllOrders();

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE ORDER STATUS
export const changeOrderStatus = async (req, res, next) => {
  try {
    const order = await updateOrderStatus(
      req.params.id,
      req.body.status
    );

    return res.status(200).json({
      success: true,
      message: "Order status updated.",
      order,
    });
  } catch (error) {
    next(error);
  }
};

// CANCEL CUSTOMER ORDER
export const cancelMyOrder = async (req, res, next) => {
  try {
    const order = await cancelUserOrder(
      req.user._id,
      req.params.id
    );

    return res.status(200).json({
      success: true,
      message: "Your order has been cancelled successfully.",
      order,
    });
  } catch (error) {
    next(error);
  }
};
