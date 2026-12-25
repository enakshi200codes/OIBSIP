
import express from "express";

import {
  register,
  verify,
  login,
  adminLogin,
  logout,
  getMe,
  forgotPassword,
  resetPasswordHandler,
} from "../controllers/authController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", register);
router.get("/verify-email", verify);

router.post("/login", login);
router.post("/admin/login", adminLogin);

router.post("/logout", logout);
router.get("/me", protect, getMe);

router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPasswordHandler);

export default router;
