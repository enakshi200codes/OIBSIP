import InventoryItem from "../models/InventoryItem.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// GET ALL INVENTORY
export const getInventory = async () => {
  return InventoryItem.find().sort({ category: 1, name: 1 });
};

// CREATE INVENTORY ITEM
export const createInventoryItem = async (data) => {
  const existingItem = await InventoryItem.findOne({
    name: { $regex: `^${data.name}$`, $options: "i" },
    category: data.category,
  });

  if (existingItem) {
    throw createError("This inventory item already exists in that category.", 409);
  }

  return InventoryItem.create({
    ...data,
    isAvailable: data.stock > 0,
  });
};

// UPDATE INVENTORY ITEM
export const updateInventoryItem = async (itemId, updates) => {
  const item = await InventoryItem.findById(itemId);

  if (!item) {
    throw createError("Inventory item not found.", 404);
  }

  if (updates.name || updates.category) {
    const name = updates.name ?? item.name;
    const category = updates.category ?? item.category;

    const duplicate = await InventoryItem.findOne({
      _id: { $ne: itemId },
      name: { $regex: `^${name}$`, $options: "i" },
      category,
    });

    if (duplicate) {
      throw createError("Another inventory item already has that name in this category.", 409);
    }
  }

  Object.assign(item, updates);

  if (updates.stock !== undefined) {
    item.isAvailable = updates.stock > 0;
  }

  await item.save();
  return item;
};

// UPDATE STOCK ONLY
export const updateInventoryStock = async (itemId, stock) => {
  if (!Number.isInteger(stock) || stock < 0) {
    throw createError("Stock must be a non-negative whole number.", 400);
  }

  const item = await InventoryItem.findByIdAndUpdate(
    itemId,
    { stock, isAvailable: stock > 0 },
    { new: true, runValidators: true }
  );

  if (!item) {
    throw createError("Inventory item not found.", 404);
  }

  return item;
};

// GET LOW-STOCK ITEMS
export const getLowStockItems = async () => {
  return InventoryItem.find({
    $expr: { $lte: ["$stock", "$lowStockThreshold"] },
  }).sort({ category: 1, name: 1 });
};