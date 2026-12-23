import express from "express";

import {
  createOrder,
  verifyOrderPayment,
  verifyDemoPayment,
  getMyOrders,
  getOrders,
  changeOrderStatus,
  cancelMyOrder,
} from "../controllers/orderController.js";

import protect, {
  restrictTo,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/", createOrder);
router.post("/verify-payment", verifyOrderPayment);
router.post("/demo-payment", verifyDemoPayment);

router.get("/my-orders", getMyOrders);

// Customer cancellation
router.patch("/:id/cancel", cancelMyOrder);

// Admin routes
router.get("/", restrictTo("admin"), getOrders);
router.patch("/:id/status", restrictTo("admin"), changeOrderStatus);

export default router;