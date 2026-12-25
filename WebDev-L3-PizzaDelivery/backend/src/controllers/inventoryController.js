import {
  getInventory,
  createInventoryItem,
  updateInventoryItem,
  updateInventoryStock,
  getLowStockItems,
} from "../services/inventoryService.js";

import {
  createInventorySchema,
  updateInventorySchema,
} from "../validators/inventoryValidator.js";

// GET ALL INVENTORY ITEMS - ADMIN
export const getInventoryItems = async (req, res, next) => {
  try {
    const items = await getInventory();

    res.status(200).json({
      success: true,
      count: items.length,
      items,
    });
  } catch (error) {
    next(error);
  }
};

// GET AVAILABLE INVENTORY ITEMS - PUBLIC
export const getAvailableInventoryItems = async (req, res, next) => {
  try {
    const items = await getInventory();

    const availableItems = items.filter(
      (item) => item.isAvailable && item.stock > 0
    );

    res.status(200).json({
      success: true,
      count: availableItems.length,
      items: availableItems,
    });
  } catch (error) {
    next(error);
  }
};

// CREATE INVENTORY ITEM
export const createInventory = async (req, res, next) => {
  try {
    const validation = createInventorySchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid inventory details.",
        errors: validation.error.issues,
      });
    }

    const item = await createInventoryItem(validation.data);

    res.status(201).json({
      success: true,
      message: "Inventory item created successfully.",
      item,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE INVENTORY DETAILS
export const updateInventory = async (req, res, next) => {
  try {
    const validation = updateInventorySchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid inventory update.",
        errors: validation.error.issues,
      });
    }

    const item = await updateInventoryItem(
      req.params.id,
      validation.data
    );

    res.status(200).json({
      success: true,
      message: "Inventory item updated successfully.",
      item,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE STOCK
export const updateStock = async (req, res, next) => {
  try {
    const stock = req.body.stock;

    if (!Number.isInteger(stock) || stock < 0) {
      return res.status(400).json({
        success: false,
        message: "Stock must be a non-negative whole number.",
      });
    }

    const item = await updateInventoryStock(req.params.id, stock);

    res.status(200).json({
      success: true,
      message: "Inventory stock updated successfully.",
      item,
    });
  } catch (error) {
    next(error);
  }
};

// GET LOW STOCK
export const getLowStock = async (req, res, next) => {
  try {
    const items = await getLowStockItems();

    res.status(200).json({
      success: true,
      count: items.length,
      items,
    });
  } catch (error) {
    next(error);
  }
};