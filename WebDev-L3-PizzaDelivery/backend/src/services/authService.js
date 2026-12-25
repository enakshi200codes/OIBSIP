
import bcrypt from "bcryptjs";
import crypto from "crypto";

import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";

import {
  sendVerificationEmail,
  sendPasswordResetEmail,
} from "./emailService.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// REGISTER USER
export const registerUser = async ({ name, email, password }) => {
  const normalizedEmail = email.toLowerCase().trim();

  const existingUser = await User.findOne({ email: normalizedEmail });

if (existingUser) {
  if (existingUser.isEmailVerified) {
    throw createError("An account with this email already exists.", 409);
  }

  const verificationToken = crypto.randomBytes(32).toString("hex");

  const hashedVerificationToken = crypto
    .createHash("sha256")
    .update(verificationToken)
    .digest("hex");

  existingUser.emailVerificationToken = hashedVerificationToken;
  existingUser.emailVerificationExpires =
    Date.now() + 24 * 60 * 60 * 1000;

  await existingUser.save();

  try {
    await sendVerificationEmail(existingUser.email, verificationToken);
  } catch (error) {
    console.error("RESEND VERIFICATION ERROR:", error.message);

    throw createError(
      "Unable to send verification email. Please try again.",
      503
    );
  }

  return {
    message: "Verification email sent again. Please check your inbox.",
  };
}

  const hashedPassword = await bcrypt.hash(password, 12);

  const verificationToken = crypto.randomBytes(32).toString("hex");

  const hashedVerificationToken = crypto
    .createHash("sha256")
    .update(verificationToken)
    .digest("hex");

  const user = await User.create({
    name,
    email: normalizedEmail,
    password: hashedPassword,
    emailVerificationToken: hashedVerificationToken,
    emailVerificationExpires: Date.now() + 24 * 60 * 60 * 1000,
  });

  try {
    await sendVerificationEmail(user.email, verificationToken);
  } catch (error) {
    console.error("VERIFICATION EMAIL ERROR:", {
      message: error.message,
      code: error.code,
      command: error.command,
      response: error.response,
    });

    await User.findByIdAndDelete(user._id);

    throw createError(
      "Unable to send verification email. Please try again.",
      503
    );
  }

  return {
    message: "Registration successful. Please verify your email.",
  };
};

// VERIFY EMAIL
export const verifyEmail = async (token) => {
  const hashedToken = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const user = await User.findOne({
    emailVerificationToken: hashedToken,
    emailVerificationExpires: { $gt: Date.now() },
  }).select("+emailVerificationToken +emailVerificationExpires");

  if (!user) {
    throw createError("Verification link is invalid or expired.", 400);
  }

  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;

  await user.save();

  return {
    message: "Email verified successfully. You can now log in.",
  };
};

// LOGIN USER
export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({
    email: email.toLowerCase().trim(),
  }).select("+password");

  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw createError("Invalid email or password.", 401);
  }

  if (!user.isEmailVerified) {
    throw createError("Please verify your email before logging in.", 403);
  }

  const token = generateToken(user._id);

  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

// REQUEST PASSWORD RESET
export const requestPasswordReset = async (email) => {
  const normalizedEmail = email.toLowerCase().trim();

  const user = await User.findOne({ email: normalizedEmail });

  // Use the same response whether the account exists or not.
  const response = {
    message: "If an account exists with that email, a reset link will be sent.",
  };

  if (!user) {
    return response;
  }

  const resetToken = crypto.randomBytes(32).toString("hex");

  const hashedResetToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  user.passwordResetToken = hashedResetToken;
  user.passwordResetExpires = Date.now() + 15 * 60 * 1000;

  await user.save();

  try {
    await sendPasswordResetEmail(user.email, resetToken);
  } catch (error) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    throw createError("Unable to send the reset email. Please try again.", 503);
  }

  return response;
};

// RESET PASSWORD
export const resetPassword = async (token, newPassword) => {
  const hashedToken = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  }).select("+passwordResetToken +passwordResetExpires");

  if (!user) {
    throw createError("Password reset link is invalid or expired.", 400);
  }

  user.password = await bcrypt.hash(newPassword, 12);
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;

  await user.save();

  return {
    message: "Password reset successfully. You can now log in.",
  };
};
