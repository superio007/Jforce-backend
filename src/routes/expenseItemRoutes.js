import express from "express";
import { authenticateToken } from "../middleware/auth.js";
import {
  addExpenseItem,
  updateExpenseItem,
  deleteExpenseItem,
} from "../controllers/expenseItemController.js";

const router = express.Router();

// All expense item routes are protected
router.post("/expenses/:id/items", authenticateToken, addExpenseItem);
router.put("/expense-items/:id", authenticateToken, updateExpenseItem);
router.delete("/expense-items/:id", authenticateToken, deleteExpenseItem);

export default router;
