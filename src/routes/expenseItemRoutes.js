import express from "express";
import {
  addExpenseItem,
  updateExpenseItem,
  deleteExpenseItem,
} from "../controllers/expenseItemController.js";

const router = express.Router();

// Expense item routes (authentication removed)
router.post("/expenses/:id/items", addExpenseItem);
router.put("/expense-items/:id", updateExpenseItem);
router.delete("/expense-items/:id", deleteExpenseItem);

export default router;
