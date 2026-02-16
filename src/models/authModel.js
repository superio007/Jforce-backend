import pool from "../config/postgresDb.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const registerUser = async (username, email, password, full_name) => {
  // Check if user already exists
  const existingUser = await pool.query(
    `SELECT user_id FROM users WHERE email = $1 OR username = $2`,
    [email, username],
  );

  if (existingUser.rows.length > 0) {
    throw new Error("User with this email or username already exists");
  }

  // Hash password
  const password_hash = await bcrypt.hash(password, 10);

  // Insert new user
  const result = await pool.query(
    `INSERT INTO users (username, email, password_hash, full_name, created_at, updated_at) 
     VALUES ($1, $2, $3, $4, NOW(), NOW()) 
     RETURNING user_id, username, email, full_name, created_at, updated_at`,
    [username, email, password_hash, full_name],
  );

  const user = result.rows[0];

  // Generate JWT token immediately after registration
  const token = jwt.sign(
    { user_id: user.user_id, email: user.email, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: "24h" },
  );

  return {
    success: true,
    token,
    user,
  };
};

export const loginUser = async (email, password) => {
  const { rows } = await pool.query(`SELECT * FROM users WHERE email = $1`, [
    email,
  ]);

  if (rows.length === 0) {
    return { error: "Invalid email or password" };
  }

  const user = rows[0];
  const isValidPassword = await bcrypt.compare(password, user.password_hash);

  if (!isValidPassword) {
    return { error: "Invalid email or password" };
  }

  // Generate JWT token
  const token = jwt.sign(
    { user_id: user.user_id, email: user.email, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: "24h" },
  );

  // Remove password_hash from response
  delete user.password_hash;

  return {
    success: true,
    token,
    user,
  };
};
