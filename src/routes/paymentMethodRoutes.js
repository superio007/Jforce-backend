import express from "express";
import { authenticateToken } from "../middleware/auth.js";
import {
  createPaymentMethod,
  getPaymentMethods,
  updatePaymentMethod,
  deletePaymentMethod,
} from "../controllers/paymentMethodController.js";

const router = express.Router();

// All payment method routes are protected
router.get("/payment-methods", authenticateToken, getPaymentMethods);
router.post("/payment-methods", authenticateToken, createPaymentMethod);
router.put("/payment-methods/:id", authenticateToken, updatePaymentMethod);
router.delete("/payment-methods/:id", authenticateToken, deletePaymentMethod);

export default router;
