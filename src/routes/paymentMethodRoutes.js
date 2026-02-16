import express from "express";
import {
  createPaymentMethod,
  getPaymentMethods,
  updatePaymentMethod,
  deletePaymentMethod,
} from "../controllers/paymentMethodController.js";

const router = express.Router();

// Payment method routes (authentication removed)
router.get("/payment-methods", getPaymentMethods);
router.post("/payment-methods", createPaymentMethod);
router.put("/payment-methods/:id", updatePaymentMethod);
router.delete("/payment-methods/:id", deletePaymentMethod);

export default router;
