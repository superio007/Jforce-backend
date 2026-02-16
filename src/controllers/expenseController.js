import pool from "../config/postgresDb.js";
import {
  createExpense as createExpenseModel,
  getExpensesByUser,
  getExpenseById,
  updateExpense as updateExpenseModel,
  deleteExpense as deleteExpenseModel,
  getExpenseStatistics as getExpenseStatisticsModel,
} from "../models/expenseModel.js";
import { getCategoryById } from "../models/categoryModel.js";
import { getPaymentMethodById } from "../models/paymentMethodModel.js";
import {
  createExpenseItem,
  getExpenseItemsByExpense,
  deleteExpenseItemsByExpense,
} from "../models/expenseItemModel.js";
import {
  successResponse,
  errorResponse,
} from "../middleware/handleResponse.js";

/**
 * Create a new expense
 * Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7
 */
export const createExpense = async (req, res, next) => {
  const client = await pool.connect();

  try {
    const {
      user_id,
      category_id,
      payment_method_id,
      amount,
      expense_date,
      description,
      notes,
      receipt_url,
      is_recurring,
      items,
    } = req.body;

    // Validate required fields
    if (!user_id || !amount || !expense_date) {
      return errorResponse(
        res,
        "VALIDATION_ERROR",
        "Missing required fields: user_id, amount, and expense_date are required",
        400,
      );
    }

    // Begin database transaction
    await client.query("BEGIN");

    // Calculate total from items if provided
    let finalAmount = amount;
    if (items && Array.isArray(items) && items.length > 0) {
      finalAmount = items.reduce((sum, item) => {
        const itemTotal = item.quantity * item.unit_price;
        return sum + itemTotal;
      }, 0);
    }

    // Create expense record with timestamps
    const expenseQuery = `
      INSERT INTO expenses (
        user_id, category_id, payment_method_id, amount, expense_date,
        description, notes, receipt_url, is_recurring, created_at, updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())
      RETURNING expense_id, user_id, category_id, payment_method_id, amount,
                expense_date, description, notes, receipt_url, is_recurring,
                created_at, updated_at
    `;

    const expenseResult = await client.query(expenseQuery, [
      user_id,
      category_id || null,
      payment_method_id || null,
      finalAmount,
      expense_date,
      description || null,
      notes || null,
      receipt_url || null,
      is_recurring || false,
    ]);

    const expense = expenseResult.rows[0];

    // If items provided, create all expense_items
    let expenseItems = [];
    if (items && Array.isArray(items) && items.length > 0) {
      for (const item of items) {
        const totalPrice = item.quantity * item.unit_price;
        const itemQuery = `
          INSERT INTO expense_items (expense_id, item_name, quantity, unit_price, total_price, created_at)
          VALUES ($1, $2, $3, $4, $5, NOW())
          RETURNING item_id, expense_id, item_name, quantity, unit_price, total_price, created_at
        `;

        const itemResult = await client.query(itemQuery, [
          expense.expense_id,
          item.item_name,
          item.quantity,
          item.unit_price,
          totalPrice,
        ]);

        expenseItems.push(itemResult.rows[0]);
      }
    }

    // Commit transaction
    await client.query("COMMIT");

    // Return expense with items
    return successResponse(
      res,
      {
        ...expense,
        items: expenseItems,
      },
      201,
    );
  } catch (error) {
    // Rollback transaction on error
    await client.query("ROLLBACK");
    next(error);
  } finally {
    client.release();
  }
};

/**
 * Get all expenses for a user with optional filters
 * Requirements: 8.1, 8.2, 8.3, 8.4
 */
export const getExpenses = async (req, res, next) => {
  try {
    const userId = req.query.user_id;

    if (!userId) {
      return errorResponse(
        res,
        "VALIDATION_ERROR",
        "user_id query parameter is required",
        400,
      );
    }

    // Extract filters from query parameters
    const filters = {};

    if (req.query.start_date) {
      filters.start_date = req.query.start_date;
    }

    if (req.query.end_date) {
      filters.end_date = req.query.end_date;
    }

    if (req.query.category_id) {
      filters.category_id = parseInt(req.query.category_id);
    }

    if (req.query.payment_method_id) {
      filters.payment_method_id = parseInt(req.query.payment_method_id);
    }

    // Fetch expenses with user_id filter and additional filters
    const expenses = await getExpensesByUser(userId, filters);

    return successResponse(res, expenses, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Get all expenses for a specific user by userId parameter
 * Cleaner route: GET /api/expenses/user/:userId
 */
export const getExpensesByUserId = async (req, res, next) => {
  try {
    const userId = req.params.userId;

    // Extract filters from query parameters
    const filters = {};

    if (req.query.start_date) {
      filters.start_date = req.query.start_date;
    }

    if (req.query.end_date) {
      filters.end_date = req.query.end_date;
    }

    if (req.query.category_id) {
      filters.category_id = parseInt(req.query.category_id);
    }

    if (req.query.payment_method_id) {
      filters.payment_method_id = parseInt(req.query.payment_method_id);
    }

    // Fetch expenses with user_id filter and additional filters
    const expenses = await getExpensesByUser(userId, filters);

    return successResponse(res, expenses, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Get a single expense by ID
 * Requirements: 8.5, 8.6, 8.7
 */
export const getExpenseByIdController = async (req, res, next) => {
  try {
    const expenseId = req.params.id;

    // Fetch expense by ID
    const expense = await getExpenseById(expenseId);

    if (!expense) {
      return errorResponse(res, "NOT_FOUND", "Expense not found", 404);
    }

    // Include expense_items in single expense response
    const items = await getExpenseItemsByExpense(expenseId);

    return successResponse(
      res,
      {
        ...expense,
        items,
      },
      200,
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Update an expense
 * Requirements: 9.1, 9.2, 9.3, 9.4, 9.5
 */
export const updateExpenseController = async (req, res, next) => {
  try {
    const expenseId = req.params.id;

    // Verify expense exists
    const expense = await getExpenseById(expenseId);

    if (!expense) {
      return errorResponse(res, "NOT_FOUND", "Expense not found", 404);
    }

    const {
      category_id,
      payment_method_id,
      amount,
      expense_date,
      description,
      notes,
      receipt_url,
      is_recurring,
    } = req.body;

    // Build updates object
    const updates = {};
    if (category_id !== undefined) updates.category_id = category_id;
    if (payment_method_id !== undefined)
      updates.payment_method_id = payment_method_id;
    if (amount !== undefined) updates.amount = amount;
    if (expense_date !== undefined) updates.expense_date = expense_date;
    if (description !== undefined) updates.description = description;
    if (notes !== undefined) updates.notes = notes;
    if (receipt_url !== undefined) updates.receipt_url = receipt_url;
    if (is_recurring !== undefined) updates.is_recurring = is_recurring;

    // Update expense with updated_at timestamp (handled in model)
    const updatedExpense = await updateExpenseModel(expenseId, updates);

    return successResponse(res, updatedExpense, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete an expense
 * Requirements: 10.1, 10.2, 10.3, 10.4
 */
export const deleteExpenseController = async (req, res, next) => {
  const client = await pool.connect();

  try {
    const expenseId = req.params.id;

    // Verify expense exists
    const expense = await getExpenseById(expenseId);

    if (!expense) {
      return errorResponse(res, "NOT_FOUND", "Expense not found", 404);
    }

    // Begin database transaction
    await client.query("BEGIN");

    // Delete all expense_items
    await client.query("DELETE FROM expense_items WHERE expense_id = $1", [
      expenseId,
    ]);

    // Delete expense
    await client.query("DELETE FROM expenses WHERE expense_id = $1", [
      expenseId,
    ]);

    // Commit transaction
    await client.query("COMMIT");

    // Return success confirmation
    return successResponse(
      res,
      {
        message: "Expense deleted successfully",
      },
      200,
    );
  } catch (error) {
    // Rollback transaction on error
    await client.query("ROLLBACK");
    next(error);
  } finally {
    client.release();
  }
};

/**
 * Get expense statistics for a user
 * Requirements: 12.1, 12.2, 12.3, 12.4, 12.5
 */
export const getExpenseStatistics = async (req, res, next) => {
  try {
    const userId = req.query.user_id;

    if (!userId) {
      return errorResponse(
        res,
        "VALIDATION_ERROR",
        "user_id query parameter is required",
        400,
      );
    }

    // Extract date range filters from query parameters
    const startDate = req.query.start_date || null;
    const endDate = req.query.end_date || null;

    // Get statistics
    const statistics = await getExpenseStatisticsModel(
      userId,
      startDate,
      endDate,
    );

    return successResponse(res, statistics, 200);
  } catch (error) {
    next(error);
  }
};
