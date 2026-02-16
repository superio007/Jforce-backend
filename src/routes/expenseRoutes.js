import express from "express";
import {
  createExpense,
  getExpenses,
  getExpensesByUserId,
  getExpenseByIdController,
  updateExpenseController,
  deleteExpenseController,
  getExpenseStatistics,
} from "../controllers/expenseController.js";

const router = express.Router();

/**
 * Expense API Routes
 *
 * GET    /api/expenses/user/:userId          - Get all expenses for a specific user
 *                                              Optional query params: start_date, end_date, category_id, payment_method_id
 * GET    /api/expenses?user_id=1             - Get expenses with query parameter (alternative)
 * GET    /api/expenses/statistics?user_id=1  - Get expense statistics for a user
 * POST   /api/expenses                       - Create new expense (requires user_id in body)
 * GET    /api/expenses/:id                   - Get single expense by ID
 * PUT    /api/expenses/:id                   - Update expense
 * DELETE /api/expenses/:id                   - Delete expense
 */

// Expense routes (authentication removed)
// Note: Statistics and user routes must come before /:id to avoid route conflict
router.get("/expenses/statistics", getExpenseStatistics);
router.get("/expenses/user/:userId", getExpensesByUserId);
router.get("/expenses", getExpenses);
router.post("/expenses", createExpense);
router.get("/expenses/:id", getExpenseByIdController);
router.put("/expenses/:id", updateExpenseController);
router.delete("/expenses/:id", deleteExpenseController);

export default router;
