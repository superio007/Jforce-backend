import pool from "../config/postgresDb.js";

/**
 * Create default payment methods for a new user
 * @param {number} userId - User's ID
 * @returns {Promise<Array>} Array of created payment method objects
 */
export const createDefaultPaymentMethods = async (userId) => {
  const defaultPaymentMethods = [
    {
      name: "Cash",
      description: "Cash payments",
    },
    {
      name: "Credit Card",
      description: "Credit card payments",
    },
    {
      name: "Debit Card",
      description: "Debit card payments",
    },
    {
      name: "Bank Transfer",
      description: "Bank transfer payments",
    },
  ];

  const query = `
    INSERT INTO payment_methods (method_name, description, user_id, created_at)
    VALUES ${defaultPaymentMethods.map((_, i) => `($${i * 3 + 1}, $${i * 3 + 2}, $${i * 3 + 3}, NOW())`).join(", ")}
    RETURNING payment_method_id, method_name, description, user_id, created_at
  `;

  const values = defaultPaymentMethods.flatMap((method) => [
    method.name,
    method.description,
    userId,
  ]);

  const result = await pool.query(query, values);
  return result.rows;
};

/**
 * Create a new payment method
 * @param {number} userId - User's ID
 * @param {string} methodName - Payment method name
 * @param {string} description - Payment method description
 * @returns {Promise<Object>} Created payment method object
 */
export const createPaymentMethod = async (userId, methodName, description) => {
  const query = `
    INSERT INTO payment_methods (method_name, description, user_id, created_at)
    VALUES ($1, $2, $3, NOW())
    RETURNING payment_method_id, method_name, description, user_id, created_at
  `;

  const result = await pool.query(query, [methodName, description, userId]);
  return result.rows[0];
};

/**
 * Get all payment methods for a user
 * @param {number} userId - User's ID
 * @returns {Promise<Array>} Array of payment method objects
 */
export const getPaymentMethodsByUser = async (userId) => {
  const query = `
    SELECT payment_method_id, method_name, description, user_id, created_at
    FROM payment_methods
    WHERE user_id = $1
    ORDER BY method_name
  `;

  const result = await pool.query(query, [userId]);
  return result.rows;
};

/**
 * Get a payment method by ID
 * @param {number} paymentMethodId - Payment method ID
 * @returns {Promise<Object|null>} Payment method object or null if not found
 */
export const getPaymentMethodById = async (paymentMethodId) => {
  const query = `
    SELECT payment_method_id, method_name, description, user_id, created_at
    FROM payment_methods
    WHERE payment_method_id = $1
  `;

  const result = await pool.query(query, [paymentMethodId]);
  return result.rows[0] || null;
};

/**
 * Update a payment method
 * @param {number} paymentMethodId - Payment method ID
 * @param {Object} updates - Object containing fields to update
 * @returns {Promise<Object>} Updated payment method object
 */
export const updatePaymentMethod = async (paymentMethodId, updates) => {
  const fields = [];
  const values = [];
  let paramCount = 1;

  // Build dynamic UPDATE query based on provided fields
  if (updates.method_name !== undefined) {
    fields.push(`method_name = $${paramCount++}`);
    values.push(updates.method_name);
  }
  if (updates.description !== undefined) {
    fields.push(`description = $${paramCount++}`);
    values.push(updates.description);
  }

  // Add paymentMethodId as the last parameter
  values.push(paymentMethodId);

  const query = `
    UPDATE payment_methods
    SET ${fields.join(", ")}
    WHERE payment_method_id = $${paramCount}
    RETURNING payment_method_id, method_name, description, user_id, created_at
  `;

  const result = await pool.query(query, values);
  return result.rows[0];
};

/**
 * Delete a payment method
 * @param {number} paymentMethodId - Payment method ID
 * @returns {Promise<boolean>} True if deleted successfully
 */
export const deletePaymentMethod = async (paymentMethodId) => {
  const query = `
    DELETE FROM payment_methods
    WHERE payment_method_id = $1
  `;

  const result = await pool.query(query, [paymentMethodId]);
  return result.rowCount > 0;
};
