import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import cookieParser from "cookie-parser";
import { startLowStockJob } from "./jobs/lowStockJob.js";

import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import inventoryRoutes from "./routes/inventoryRoutes.js";

import errorMiddleware from "./middleware/errorMiddleware.js";

const app = express();
const PORT = process.env.PORT || 5000;

// SECURITY HEADERS
app.use(helmet());

// FRONTEND COMMUNICATION
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);

// REQUEST BODY PARSING
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

// API RATE LIMITING
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: process.env.NODE_ENV === "production" ? 100 : 500,

  standardHeaders: "draft-8",
  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

app.use("/api", apiLimiter);

// HEALTH CHECK
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Crust & Co. API!",
    status: "Backend is running.",
  });
});

// API ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/inventory", inventoryRoutes);

// UNKNOWN ROUTES
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found.",
  });
});

// CENTRAL ERROR HANDLER
app.use(errorMiddleware);

// START SERVER
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Crust & Co. backend running on port ${PORT}`);
    });

    startLowStockJob();
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
