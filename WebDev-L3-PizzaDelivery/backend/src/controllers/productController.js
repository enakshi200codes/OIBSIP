import Product from "../models/Product.js";

import {
  createProductSchema,
  updateProductSchema,
} from "../validators/productValidator.js";

// GET ALL AVAILABLE PRODUCTS
export const getProducts = async (req, res, next) => {
  try {
    const products = await Product.find({
      isAvailable: true,
      stock: { $gt: 0 },
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    next(error);
  }
};

// GET ONE PRODUCT
export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      isAvailable: true,
      stock: { $gt: 0 },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found or unavailable.",
      });
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    next(error);
  }
};

// CREATE PRODUCT (ADMIN)
export const createProduct = async (req, res, next) => {
  try {
    const validation = createProductSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid product details.",
        errors: validation.error.issues,
      });
    }

    const existingProduct = await Product.findOne({
      slug: validation.data.slug,
    });

    if (existingProduct) {
      return res.status(409).json({
        success: false,
        message: "A product with this slug already exists.",
      });
    }

    const product = await Product.create(validation.data);

    res.status(201).json({
      success: true,
      message: "Product created successfully.",
      product,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE PRODUCT (ADMIN)
export const updateProduct = async (req, res, next) => {
  try {
    const validation = updateProductSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid product update.",
        errors: validation.error.issues,
      });
    }

    const updates = validation.data;

    if (updates.slug) {
      const existingProduct = await Product.findOne({
        slug: updates.slug,
        _id: { $ne: req.params.id },
      });

      if (existingProduct) {
        return res.status(409).json({
          success: false,
          message: "That product slug is already in use.",
        });
      }
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      product,
    });
  } catch (error) {
    next(error);
  }
};

// ARCHIVE PRODUCT (ADMIN)
export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isAvailable: false },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product archived successfully.",
    });
  } catch (error) {
    next(error);
  }
};