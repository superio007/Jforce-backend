import pool from "../config/postgresDb.js";
import {
  createExpenseItem as createExpenseItemModel,
  getExpenseItemById,
  updateExpenseItem as updateExpenseItemModel,
  deleteExpenseItem as deleteExpenseItemModel,
} from "../models/expenseItemModel.js";
import { getExpenseById, updateExpense } from "../models/expenseModel.js";
import {
  successResponse,
  errorResponse,
} from "../middleware/handleResponse.js";

/**
 * Add an expense item to an expense
 * Requirements: 11.1, 11.2, 11.6
 */
export const addExpenseItem = async (req, res, next) => {
  try {
    // Get user_id from req.user (set by authentication middleware)
    const userId = req.user.id;

    const expenseId = req.params.id;

    const { item_name, quantity, unit_price } = req.body;

    // Validate required fields
    if (!item_name || quantity === undefined || unit_price === undefined) {
      return errorResponse(
        res,
        "VALIDATION_ERROR",
        "Missing required fields: item_name, quantity, and unit_price are required",
        400,
      );
    }

    // Verify expense exists and belongs to user (expense ownership verification)
    const expense = await getExpenseById(expenseId);

    if (!expense) {
      return errorResponse(res, "NOT_FOUND", "Expense not found", 404);
    }

    if (expense.user_id !== userId) {
      return errorResponse(
        res,
        "FORBIDDEN",
        "You do not have permission to add items to this expense",
        403,
      );
    }

    // Calculate total_price = quantity × unit_price
    const totalPrice = quantity * unit_price;

    // Create expense_item
    const expenseItem = await createExpenseItemModel(
      expenseId,
      item_name,
      quantity,
      unit_price,
      totalPrice,
    );

    // Update parent expense updated_at timestamp
    await updateExpense(expenseId, {});

    return successResponse(res, expenseItem, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Update an expense item
 * Requirements: 11.3, 11.4, 11.6
 */
export const updateExpenseItem = async (req, res, next) => {
  try {
    // Get user_id from req.user (set by authentication middleware)
    const userId = req.user.id;

    const itemId = req.params.id;

    const { item_name, quantity, unit_price } = req.body;

    // Fetch expense_item with parent expense
    const expenseItem = await getExpenseItemById(itemId);

    if (!expenseItem) {
      return errorResponse(res, "NOT_FOUND", "Expense item not found", 404);
    }

    // Verify parent expense belongs to user (expense ownership verification)
    const expense = await getExpenseById(expenseItem.expense_id);

    if (!expense) {
      return errorResponse(res, "NOT_FOUND", "Parent expense not found", 404);
    }

    if (expense.user_id !== userId) {
      return errorResponse(
        res,
        "FORBIDDEN",
        "You do not have permission to update this expense item",
        403,
      );
    }

    // Build updates object
    const updates = {};
    if (item_name !== undefined) updates.item_name = item_name;
    if (quantity !== undefined) updates.quantity = quantity;
    if (unit_price !== undefined) updates.unit_price = unit_price;

    // Recalculate total_price if quantity or unit_price changed
    if (quantity !== undefined || unit_price !== undefined) {
      const finalQuantity =
        quantity !== undefined ? quantity : expenseItem.quantity;
      const finalUnitPrice =
        unit_price !== undefined ? unit_price : expenseItem.unit_price;
      updates.total_price = finalQuantity * finalUnitPrice;
    }

    // Update item
    const updatedItem = await updateExpenseItemModel(itemId, updates);

    // Update parent expense updated_at timestamp
    await updateExpense(expenseItem.expense_id, {});

    return successResponse(res, updatedItem, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete an expense item
 * Requirements: 11.5, 11.6
 */
export const deleteExpenseItem = async (req, res, next) => {
  try {
    // Get user_id from req.user (set by authentication middleware)
    const userId = req.user.id;

    const itemId = req.params.id;

    // Fetch expense_item with parent expense
    const expenseItem = await getExpenseItemById(itemId);

    if (!expenseItem) {
      return errorResponse(res, "NOT_FOUND", "Expense item not found", 404);
    }

    // Verify parent expense belongs to user (expense ownership verification)
    const expense = await getExpenseById(expenseItem.expense_id);

    if (!expense) {
      return errorResponse(res, "NOT_FOUND", "Parent expense not found", 404);
    }

    if (expense.user_id !== userId) {
      return errorResponse(
        res,
        "FORBIDDEN",
        "You do not have permission to delete this expense item",
        403,
      );
    }

    // Delete expense_item
    await deleteExpenseItemModel(itemId);

    // Update parent expense updated_at timestamp
    await updateExpense(expenseItem.expense_id, {});

    return successResponse(
      res,
      {
        message: "Expense item deleted successfully",
      },
      200,
    );
  } catch (error) {
    next(error);
  }
};
