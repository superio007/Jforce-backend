import express from "express";
import { authenticateToken } from "../middleware/auth.js";
import {
  createExpense,
  getExpenses,
  getExpenseByIdController,
  updateExpenseController,
  deleteExpenseController,
  getExpenseStatistics,
} from "../controllers/expenseController.js";

const router = express.Router();

// All expense routes are protected
// Note: Statistics route must come before /:id to avoid route conflict
router.get("/expenses/statistics", authenticateToken, getExpenseStatistics);
router.get("/expenses", authenticateToken, getExpenses);
router.post("/expenses", authenticateToken, createExpense);
router.get("/expenses/:id", authenticateToken, getExpenseByIdController);
router.put("/expenses/:id", authenticateToken, updateExpenseController);
router.delete("/expenses/:id", authenticateToken, deleteExpenseController);

export default router;
