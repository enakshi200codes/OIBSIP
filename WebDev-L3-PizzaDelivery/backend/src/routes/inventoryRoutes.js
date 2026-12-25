import express from "express";

import {
  getInventoryItems,
  getAvailableInventoryItems,
  createInventory,
  updateInventory,
  updateStock,
  getLowStock,
} from "../controllers/inventoryController.js";

import protect, {
  restrictTo,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Public read-only route for the custom pizza builder
router.get("/available", getAvailableInventoryItems);

// Admin-only routes
router.use(protect, restrictTo("admin"));

router.get("/", getInventoryItems);
router.get("/low-stock", getLowStock);
router.post("/", createInventory);
router.patch("/:id", updateInventory);
router.patch("/:id/stock", updateStock);

export default router;