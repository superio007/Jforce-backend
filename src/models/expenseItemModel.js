import pool from "../config/postgresDb.js";

/**
 * Create a new expense item
 * @param {number} expenseId - Expense ID
 * @param {string} itemName - Item name
 * @param {number} quantity - Item quantity
 * @param {number} unitPrice - Unit price
 * @param {number} totalPrice - Total price (quantity * unit_price)
 * @returns {Promise<Object>} Created expense item object
 */
export const createExpenseItem = async (
  expenseId,
  itemName,
  quantity,
  unitPrice,
  totalPrice,
) => {
  const query = `
    INSERT INTO expense_items (expense_id, item_name, quantity, unit_price, total_price, created_at)
    VALUES ($1, $2, $3, $4, $5, NOW())
    RETURNING item_id, expense_id, item_name, quantity, unit_price, total_price, created_at
  `;

  const result = await pool.query(query, [
    expenseId,
    itemName,
    quantity,
    unitPrice,
    totalPrice,
  ]);
  return result.rows[0];
};

/**
 * Get all expense items for a specific expense
 * @param {number} expenseId - Expense ID
 * @returns {Promise<Array>} Array of expense item objects
 */
export const getExpenseItemsByExpense = async (expenseId) => {
  const query = `
    SELECT item_id, expense_id, item_name, quantity, unit_price, total_price, created_at
    FROM expense_items
    WHERE expense_id = $1
    ORDER BY item_id
  `;

  const result = await pool.query(query, [expenseId]);
  return result.rows;
};

/**
 * Get an expense item by ID
 * @param {number} itemId - Expense item ID
 * @returns {Promise<Object|null>} Expense item object or null if not found
 */
export const getExpenseItemById = async (itemId) => {
  const query = `
    SELECT item_id, expense_id, item_name, quantity, unit_price, total_price, created_at
    FROM expense_items
    WHERE item_id = $1
  `;

  const result = await pool.query(query, [itemId]);
  return result.rows[0] || null;
};

/**
 * Update an expense item
 * @param {number} itemId - Expense item ID
 * @param {Object} updates - Object containing fields to update
 * @returns {Promise<Object>} Updated expense item object
 */
export const updateExpenseItem = async (itemId, updates) => {
  const fields = [];
  const values = [];
  let paramCount = 1;

  // Build dynamic UPDATE query based on provided fields
  if (updates.item_name !== undefined) {
    fields.push(`item_name = $${paramCount++}`);
    values.push(updates.item_name);
  }
  if (updates.quantity !== undefined) {
    fields.push(`quantity = $${paramCount++}`);
    values.push(updates.quantity);
  }
  if (updates.unit_price !== undefined) {
    fields.push(`unit_price = $${paramCount++}`);
    values.push(updates.unit_price);
  }
  if (updates.total_price !== undefined) {
    fields.push(`total_price = $${paramCount++}`);
    values.push(updates.total_price);
  }

  // Add itemId as the last parameter
  values.push(itemId);

  const query = `
    UPDATE expense_items
    SET ${fields.join(", ")}
    WHERE item_id = $${paramCount}
    RETURNING item_id, expense_id, item_name, quantity, unit_price, total_price, created_at
  `;

  const result = await pool.query(query, values);
  return result.rows[0];
};

/**
 * Delete an expense item
 * @param {number} itemId - Expense item ID
 * @returns {Promise<boolean>} True if deleted successfully
 */
export const deleteExpenseItem = async (itemId) => {
  const query = `
    DELETE FROM expense_items
    WHERE item_id = $1
  `;

  const result = await pool.query(query, [itemId]);
  return result.rowCount > 0;
};

/**
 * Delete all expense items for a specific expense
 * @param {number} expenseId - Expense ID
 * @returns {Promise<boolean>} True if deleted successfully
 */
export const deleteExpenseItemsByExpense = async (expenseId) => {
  const query = `
    DELETE FROM expense_items
    WHERE expense_id = $1
  `;

  const result = await pool.query(query, [expenseId]);
  return result.rowCount > 0;
};
