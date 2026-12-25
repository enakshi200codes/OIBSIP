
import Razorpay from "razorpay";
import crypto from "crypto";

const getRazorpay = () => {
  if (
    !process.env.RAZORPAY_KEY_ID ||
    !process.env.RAZORPAY_KEY_SECRET
  ) {
    throw new Error("Razorpay credentials are not configured.");
  }

  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

// CREATE RAZORPAY ORDER
export const createPaymentOrder = async (amount, receipt) => {
  if (!Number.isInteger(amount) || amount <= 0) {
    throw new Error("Invalid payment amount.");
  }

  const razorpay = getRazorpay();

  return razorpay.orders.create({
    amount,
    currency: "INR",
    receipt,
  });
};

// VERIFY PAYMENT SIGNATURE
export const verifyPaymentSignature = (
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature
) => {
  const secret = process.env.RAZORPAY_KEY_SECRET;

  if (!secret || !razorpaySignature) return false;

  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");

  const expected = Buffer.from(expectedSignature);
  const received = Buffer.from(razorpaySignature);

  return (
    expected.length === received.length &&
    crypto.timingSafeEqual(expected, received)
  );
};

// FETCH PAYMENT DIRECTLY FROM RAZORPAY
export const fetchPaymentDetails = async (paymentId) => {
  const razorpay = getRazorpay();
  return razorpay.payments.fetch(paymentId);
};

// REFUND A CAPTURED PAYMENT
export const refundPayment = async (paymentId, amount, receipt) => {
  if (!paymentId) {
    throw new Error("Payment ID is required for a refund.");
  }

  if (!Number.isInteger(amount) || amount <= 0) {
    throw new Error("Invalid refund amount.");
  }

  const razorpay = getRazorpay();

  return razorpay.payments.refund(paymentId, {
    amount,
    speed: "normal",
    notes: {
      receipt,
      reason: "Order could not be fulfilled due to inventory availability.",
    },
  });
};
