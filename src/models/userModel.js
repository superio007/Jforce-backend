import pool from "../config/postgresDb.js";

/**
 * Create a new user in the database
 * @param {string} username - User's username
 * @param {string} email - User's email
 * @param {string} passwordHash - Hashed password
 * @param {string} fullName - User's full name
 * @returns {Promise<Object>} Created user object
 */
export const createUser = async (username, email, passwordHash, fullName) => {
  const query = `
    INSERT INTO users (username, email, password_hash, full_name, created_at, updated_at)
    VALUES ($1, $2, $3, $4, NOW(), NOW())
    RETURNING user_id, username, email, full_name, created_at, updated_at
  `;

  const result = await pool.query(query, [
    username,
    email,
    passwordHash,
    fullName,
  ]);
  return result.rows[0];
};

/**
 * Find a user by email
 * @param {string} email - User's email
 * @returns {Promise<Object|null>} User object or null if not found
 */
export const findUserByEmail = async (email) => {
  const query = `
    SELECT user_id, username, email, password_hash, full_name, created_at, updated_at
    FROM users
    WHERE email = $1
  `;

  const result = await pool.query(query, [email]);
  return result.rows[0] || null;
};

/**
 * Find a user by username
 * @param {string} username - User's username
 * @returns {Promise<Object|null>} User object or null if not found
 */
export const findUserByUsername = async (username) => {
  const query = `
    SELECT user_id, username, email, password_hash, full_name, created_at, updated_at
    FROM users
    WHERE username = $1
  `;

  const result = await pool.query(query, [username]);
  return result.rows[0] || null;
};

/**
 * Find a user by user_id
 * @param {number} userId - User's ID
 * @returns {Promise<Object|null>} User object or null if not found
 */
export const findUserById = async (userId) => {
  const query = `
    SELECT user_id, username, email, password_hash, full_name, created_at, updated_at
    FROM users
    WHERE user_id = $1
  `;

  const result = await pool.query(query, [userId]);
  return result.rows[0] || null;
};

/**
 * Update a user's information
 * @param {number} userId - User's ID
 * @param {Object} updates - Object containing fields to update
 * @returns {Promise<Object>} Updated user object
 */
export const updateUser = async (userId, updates) => {
  const fields = [];
  const values = [];
  let paramCount = 1;

  // Build dynamic UPDATE query based on provided fields
  if (updates.email !== undefined) {
    fields.push(`email = $${paramCount++}`);
    values.push(updates.email);
  }
  if (updates.username !== undefined) {
    fields.push(`username = $${paramCount++}`);
    values.push(updates.username);
  }
  if (updates.password_hash !== undefined) {
    fields.push(`password_hash = $${paramCount++}`);
    values.push(updates.password_hash);
  }
  if (updates.full_name !== undefined) {
    fields.push(`full_name = $${paramCount++}`);
    values.push(updates.full_name);
  }

  // Always update updated_at timestamp
  fields.push(`updated_at = NOW()`);

  // Add userId as the last parameter
  values.push(userId);

  const query = `
    UPDATE users
    SET ${fields.join(", ")}
    WHERE user_id = $${paramCount}
    RETURNING user_id, username, email, full_name, created_at, updated_at
  `;

  const result = await pool.query(query, values);
  return result.rows[0];
};
