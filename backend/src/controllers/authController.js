
import {
  registerUser,
  verifyEmail,
  loginUser,
  requestPasswordReset,
  resetPassword,
} from "../services/authService.js";

import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../validators/authValidator.js";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/",
};

// REGISTER CUSTOMER
export const register = async (req, res, next) => {
  try {
    const validation = registerSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid registration details.",
        errors: validation.error.issues,
      });
    }

    const result = await registerUser(validation.data);

    res.status(201).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

// VERIFY EMAIL
export const verify = async (req, res, next) => {
  try {
    const { token } = req.query;

    if (!token || typeof token !== "string") {
      return res.status(400).json({
        success: false,
        message: "Verification token is required.",
      });
    }

    const result = await verifyEmail(token);

    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

// CUSTOMER LOGIN
export const login = async (req, res, next) => {
  try {
    const validation = loginSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid login details.",
        errors: validation.error.issues,
      });
    }

    const result = await loginUser(validation.data);

    if (result.user.role !== "customer") {
      return res.status(403).json({
        success: false,
        message: "Please use the admin login portal.",
      });
    }

    res.cookie("token", result.token, cookieOptions);

    res.status(200).json({
      success: true,
      message: "Login successful.",
      user: result.user,
    });
  } catch (error) {
    next(error);
  }
};

// SEPARATE ADMIN LOGIN
export const adminLogin = async (req, res, next) => {
  try {
    const validation = loginSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid login details.",
      });
    }

    const result = await loginUser(validation.data);

    if (result.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Admin credentials required.",
      });
    }

    res.cookie("token", result.token, cookieOptions);

    res.status(200).json({
      success: true,
      message: "Admin login successful.",
      user: result.user,
    });
  } catch (error) {
    next(error);
  }
};

// LOGOUT
export const logout = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
  });

  res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
};

// CURRENT USER
export const getMe = (req, res) => {
  res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    },
  });
};

// FORGOT PASSWORD
export const forgotPassword = async (req, res, next) => {
  try {
    const validation = forgotPasswordSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    const result = await requestPasswordReset(validation.data.email);

    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

// RESET PASSWORD
export const resetPasswordHandler = async (req, res, next) => {
  try {
    const validation = resetPasswordSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid password reset details.",
        errors: validation.error.issues,
      });
    }

    const result = await resetPassword(
      validation.data.token,
      validation.data.password
    );

    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};
