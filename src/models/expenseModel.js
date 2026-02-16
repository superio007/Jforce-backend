import pool from "../config/postgresDb.js";

/**
 * Create a new expense
 * @param {number} userId - User's ID
 * @param {number} categoryId - Category ID
 * @param {number} paymentMethodId - Payment method ID
 * @param {number} amount - Expense amount
 * @param {string} expenseDate - Expense date (YYYY-MM-DD)
 * @param {string} description - Expense description
 * @param {string} notes - Additional notes
 * @param {string} receiptUrl - Receipt URL
 * @param {boolean} isRecurring - Whether expense is recurring
 * @returns {Promise<Object>} Created expense object
 */
export const createExpense = async (
  userId,
  categoryId,
  paymentMethodId,
  amount,
  expenseDate,
  description = null,
  notes = null,
  receiptUrl = null,
  isRecurring = false,
) => {
  const query = `
    INSERT INTO expenses (
      user_id, category_id, payment_method_id, amount, expense_date,
      description, notes, receipt_url, is_recurring, created_at, updated_at
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())
    RETURNING expense_id, user_id, category_id, payment_method_id, amount,
              expense_date, description, notes, receipt_url, is_recurring,
              created_at, updated_at
  `;

  const result = await pool.query(query, [
    userId,
    categoryId,
    paymentMethodId,
    amount,
    expenseDate,
    description,
    notes,
    receiptUrl,
    isRecurring,
  ]);
  return result.rows[0];
};

/**
 * Get expenses for a user with optional filters
 * @param {number} userId - User's ID
 * @param {Object} filters - Optional filters (start_date, end_date, category_id, payment_method_id)
 * @returns {Promise<Array>} Array of expense objects with category and payment method details
 */
export const getExpensesByUser = async (userId, filters = {}) => {
  const values = [userId];
  let paramCount = 2;
  const conditions = ["e.user_id = $1"];

  // Add date range filter
  if (filters.start_date) {
    conditions.push(`e.expense_date >= $${paramCount}`);
    values.push(filters.start_date);
    paramCount++;
  }

  if (filters.end_date) {
    conditions.push(`e.expense_date <= $${paramCount}`);
    values.push(filters.end_date);
    paramCount++;
  }

  // Add category filter
  if (filters.category_id) {
    conditions.push(`e.category_id = $${paramCount}`);
    values.push(filters.category_id);
    paramCount++;
  }

  // Add payment method filter
  if (filters.payment_method_id) {
    conditions.push(`e.payment_method_id = $${paramCount}`);
    values.push(filters.payment_method_id);
    paramCount++;
  }

  const query = `
    SELECT 
      e.expense_id, e.user_id, e.category_id, e.payment_method_id,
      e.amount, e.expense_date, e.description, e.notes, e.receipt_url,
      e.is_recurring, e.created_at, e.updated_at,
      c.category_name, c.icon AS category_icon, c.color AS category_color,
      pm.method_name
    FROM expenses e
    LEFT JOIN categories c ON e.category_id = c.category_id
    LEFT JOIN payment_methods pm ON e.payment_method_id = pm.payment_method_id
    WHERE ${conditions.join(" AND ")}
    ORDER BY e.expense_date DESC, e.created_at DESC
  `;

  const result = await pool.query(query, values);
  return result.rows;
};

/**
 * Get a single expense by ID with category and payment method details
 * @param {number} expenseId - Expense ID
 * @returns {Promise<Object|null>} Expense object or null if not found
 */
export const getExpenseById = async (expenseId) => {
  const query = `
    SELECT 
      e.expense_id, e.user_id, e.category_id, e.payment_method_id,
      e.amount, e.expense_date, e.description, e.notes, e.receipt_url,
      e.is_recurring, e.created_at, e.updated_at,
      c.category_name, c.icon AS category_icon, c.color AS category_color,
      pm.method_name
    FROM expenses e
    LEFT JOIN categories c ON e.category_id = c.category_id
    LEFT JOIN payment_methods pm ON e.payment_method_id = pm.payment_method_id
    WHERE e.expense_id = $1
  `;

  const result = await pool.query(query, [expenseId]);
  return result.rows[0] || null;
};

/**
 * Update an expense
 * @param {number} expenseId - Expense ID
 * @param {Object} updates - Object containing fields to update
 * @returns {Promise<Object>} Updated expense object
 */
export const updateExpense = async (expenseId, updates) => {
  const fields = [];
  const values = [];
  let paramCount = 1;

  // Build dynamic UPDATE query based on provided fields
  if (updates.category_id !== undefined) {
    fields.push(`category_id = $${paramCount++}`);
    values.push(updates.category_id);
  }
  if (updates.payment_method_id !== undefined) {
    fields.push(`payment_method_id = $${paramCount++}`);
    values.push(updates.payment_method_id);
  }
  if (updates.amount !== undefined) {
    fields.push(`amount = $${paramCount++}`);
    values.push(updates.amount);
  }
  if (updates.expense_date !== undefined) {
    fields.push(`expense_date = $${paramCount++}`);
    values.push(updates.expense_date);
  }
  if (updates.description !== undefined) {
    fields.push(`description = $${paramCount++}`);
    values.push(updates.description);
  }
  if (updates.notes !== undefined) {
    fields.push(`notes = $${paramCount++}`);
    values.push(updates.notes);
  }
  if (updates.receipt_url !== undefined) {
    fields.push(`receipt_url = $${paramCount++}`);
    values.push(updates.receipt_url);
  }
  if (updates.is_recurring !== undefined) {
    fields.push(`is_recurring = $${paramCount++}`);
    values.push(updates.is_recurring);
  }

  // Always update updated_at timestamp
  fields.push(`updated_at = NOW()`);

  // Add expenseId as the last parameter
  values.push(expenseId);

  const query = `
    UPDATE expenses
    SET ${fields.join(", ")}
    WHERE expense_id = $${paramCount}
    RETURNING expense_id, user_id, category_id, payment_method_id, amount,
              expense_date, description, notes, receipt_url, is_recurring,
              created_at, updated_at
  `;

  const result = await pool.query(query, values);
  return result.rows[0];
};

/**
 * Delete an expense
 * @param {number} expenseId - Expense ID
 * @returns {Promise<boolean>} True if deleted successfully
 */
export const deleteExpense = async (expenseId) => {
  const query = `
    DELETE FROM expenses
    WHERE expense_id = $1
  `;

  const result = await pool.query(query, [expenseId]);
  return result.rowCount > 0;
};

/**
 * Get expense statistics for a user
 * @param {number} userId - User's ID
 * @param {string} startDate - Optional start date filter (YYYY-MM-DD)
 * @param {string} endDate - Optional end date filter (YYYY-MM-DD)
 * @returns {Promise<Object>} Statistics object with totals and breakdowns
 */
export const getExpenseStatistics = async (
  userId,
  startDate = null,
  endDate = null,
) => {
  const values = [userId];
  let paramCount = 2;
  const conditions = ["user_id = $1"];

  // Add date range filter
  if (startDate) {
    conditions.push(`expense_date >= $${paramCount}`);
    values.push(startDate);
    paramCount++;
  }

  if (endDate) {
    conditions.push(`expense_date <= $${paramCount}`);
    values.push(endDate);
    paramCount++;
  }

  const whereClause = conditions.join(" AND ");

  // Get total spending
  const totalQuery = `
    SELECT COALESCE(SUM(amount), 0) AS total_spending
    FROM expenses
    WHERE ${whereClause}
  `;

  // Get spending by category
  const categoryQuery = `
    SELECT 
      c.category_id,
      c.category_name,
      c.icon,
      c.color,
      COALESCE(SUM(e.amount), 0) AS total_amount,
      COUNT(e.expense_id) AS expense_count
    FROM categories c
    LEFT JOIN expenses e ON c.category_id = e.category_id AND e.user_id = $1
      ${startDate ? `AND e.expense_date >= $${paramCount - (endDate ? 1 : 0)}` : ""}
      ${endDate ? `AND e.expense_date <= $${paramCount}` : ""}
    WHERE c.user_id = $1
    GROUP BY c.category_id, c.category_name, c.icon, c.color
    HAVING COALESCE(SUM(e.amount), 0) > 0
    ORDER BY total_amount DESC
  `;

  // Get spending by payment method
  const paymentMethodQuery = `
    SELECT 
      pm.payment_method_id,
      pm.method_name,
      COALESCE(SUM(e.amount), 0) AS total_amount,
      COUNT(e.expense_id) AS expense_count
    FROM payment_methods pm
    LEFT JOIN expenses e ON pm.payment_method_id = e.payment_method_id AND e.user_id = $1
      ${startDate ? `AND e.expense_date >= $${paramCount - (endDate ? 1 : 0)}` : ""}
      ${endDate ? `AND e.expense_date <= $${paramCount}` : ""}
    WHERE pm.user_id = $1
    GROUP BY pm.payment_method_id, pm.method_name
    HAVING COALESCE(SUM(e.amount), 0) > 0
    ORDER BY total_amount DESC
  `;

  // Execute all queries
  const [totalResult, categoryResult, paymentMethodResult] = await Promise.all([
    pool.query(totalQuery, values),
    pool.query(categoryQuery, values),
    pool.query(paymentMethodQuery, values),
  ]);

  return {
    total_spending: parseFloat(totalResult.rows[0].total_spending),
    by_category: categoryResult.rows,
    by_payment_method: paymentMethodResult.rows,
  };
};
