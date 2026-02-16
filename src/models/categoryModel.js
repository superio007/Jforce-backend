import pool from "../config/postgresDb.js";

/**
 * Create default categories for a new user
 * @param {number} userId - User's ID
 * @returns {Promise<Array>} Array of created category objects
 */
export const createDefaultCategories = async (userId) => {
  const defaultCategories = [
    {
      name: "Food",
      description: "Food and dining expenses",
      icon: "🍔",
      color: "#FF6B6B",
    },
    {
      name: "Transport",
      description: "Transportation expenses",
      icon: "🚗",
      color: "#4ECDC4",
    },
    {
      name: "Entertainment",
      description: "Entertainment and leisure",
      icon: "🎬",
      color: "#95E1D3",
    },
    {
      name: "Shopping",
      description: "Shopping expenses",
      icon: "🛍️",
      color: "#F38181",
    },
    {
      name: "Bills",
      description: "Utility bills and subscriptions",
      icon: "📄",
      color: "#AA96DA",
    },
    {
      name: "Health",
      description: "Healthcare expenses",
      icon: "🏥",
      color: "#FCBAD3",
    },
    {
      name: "Other",
      description: "Other expenses",
      icon: "📦",
      color: "#A8D8EA",
    },
  ];

  const query = `
    INSERT INTO categories (category_name, description, icon, color, user_id, created_at)
    VALUES ${defaultCategories.map((_, i) => `($${i * 5 + 1}, $${i * 5 + 2}, $${i * 5 + 3}, $${i * 5 + 4}, $${i * 5 + 5}, NOW())`).join(", ")}
    RETURNING category_id, category_name, description, icon, color, user_id, created_at
  `;

  const values = defaultCategories.flatMap((cat) => [
    cat.name,
    cat.description,
    cat.icon,
    cat.color,
    userId,
  ]);

  const result = await pool.query(query, values);
  return result.rows;
};

/**
 * Create a new category
 * @param {number} userId - User's ID
 * @param {string} categoryName - Category name
 * @param {string} description - Category description
 * @param {string} icon - Category icon
 * @param {string} color - Category color
 * @returns {Promise<Object>} Created category object
 */
export const createCategory = async (
  userId,
  categoryName,
  description,
  icon,
  color,
) => {
  const query = `
    INSERT INTO categories (category_name, description, icon, color, user_id, created_at)
    VALUES ($1, $2, $3, $4, $5, NOW())
    RETURNING category_id, category_name, description, icon, color, user_id, created_at
  `;

  const result = await pool.query(query, [
    categoryName,
    description,
    icon,
    color,
    userId,
  ]);
  return result.rows[0];
};

/**
 * Get all categories for a user
 * @param {number} userId - User's ID
 * @returns {Promise<Array>} Array of category objects
 */
export const getCategoriesByUser = async (userId) => {
  const query = `
    SELECT category_id, category_name, description, icon, color, user_id, created_at
    FROM categories
    WHERE user_id = $1
    ORDER BY category_name
  `;

  const result = await pool.query(query, [userId]);
  return result.rows;
};

/**
 * Get a category by ID
 * @param {number} categoryId - Category ID
 * @returns {Promise<Object|null>} Category object or null if not found
 */
export const getCategoryById = async (categoryId) => {
  const query = `
    SELECT category_id, category_name, description, icon, color, user_id, created_at
    FROM categories
    WHERE category_id = $1
  `;

  const result = await pool.query(query, [categoryId]);
  return result.rows[0] || null;
};

/**
 * Update a category
 * @param {number} categoryId - Category ID
 * @param {Object} updates - Object containing fields to update
 * @returns {Promise<Object>} Updated category object
 */
export const updateCategory = async (categoryId, updates) => {
  const fields = [];
  const values = [];
  let paramCount = 1;

  // Build dynamic UPDATE query based on provided fields
  if (updates.category_name !== undefined) {
    fields.push(`category_name = $${paramCount++}`);
    values.push(updates.category_name);
  }
  if (updates.description !== undefined) {
    fields.push(`description = $${paramCount++}`);
    values.push(updates.description);
  }
  if (updates.icon !== undefined) {
    fields.push(`icon = $${paramCount++}`);
    values.push(updates.icon);
  }
  if (updates.color !== undefined) {
    fields.push(`color = $${paramCount++}`);
    values.push(updates.color);
  }

  // Add categoryId as the last parameter
  values.push(categoryId);

  const query = `
    UPDATE categories
    SET ${fields.join(", ")}
    WHERE category_id = $${paramCount}
    RETURNING category_id, category_name, description, icon, color, user_id, created_at
  `;

  const result = await pool.query(query, values);
  return result.rows[0];
};

/**
 * Delete a category
 * @param {number} categoryId - Category ID
 * @returns {Promise<boolean>} True if deleted successfully
 */
export const deleteCategory = async (categoryId) => {
  const query = `
    DELETE FROM categories
    WHERE category_id = $1
  `;

  const result = await pool.query(query, [categoryId]);
  return result.rowCount > 0;
};
