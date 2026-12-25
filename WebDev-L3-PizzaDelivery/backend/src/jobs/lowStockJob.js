import cron from "node-cron";

import InventoryItem from "../models/InventoryItem.js";
import { sendLowStockAlert } from "../services/emailService.js";

const ALERT_COOLDOWN_HOURS = 24;

export const checkLowStockAndNotify = async () => {
  try {
    const cutoff = new Date(
      Date.now() - ALERT_COOLDOWN_HOURS * 60 * 60 * 1000
    );

    const lowStockItems = await InventoryItem.find({
      $expr: {
        $lte: ["$stock", "$lowStockThreshold"],
      },
      $or: [
        { lastLowStockAlertAt: null },
        { lastLowStockAlertAt: { $lte: cutoff } },
      ],
    });

    if (lowStockItems.length === 0) {
      console.log("Low-stock check complete. No alerts needed.");
      return;
    }

    if (!process.env.ADMIN_EMAIL || !process.env.SMTP_HOST) {
      console.warn("Low-stock email skipped: SMTP or admin email is not configured.");
      return;
    }

    await sendLowStockAlert(lowStockItems);

    const itemIds = lowStockItems.map((item) => item._id);

    await InventoryItem.updateMany(
      { _id: { $in: itemIds } },
      { $set: { lastLowStockAlertAt: new Date() } }
    );

    console.log(
      `Low-stock alert sent for ${lowStockItems.length} inventory item(s).`
    );
  } catch (error) {
    console.error("Low-stock notification failed:", error.message);
  }
};

export const startLowStockJob = () => {
  // Run once when the backend starts.
  checkLowStockAndNotify();

  // Then check every hour.
  cron.schedule("0 * * * *", checkLowStockAndNotify);

  console.log("Low-stock monitoring job scheduled.");
};