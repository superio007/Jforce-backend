import pool from "../config/postgresDb.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";

export const registerUser = async (
  user_name,
  user_email,
  user_pass,
  user_role,
  is_doctor,
  first_name,
  last_name,
  dob,
  phone,
  address,
  city,
  state,
  zip
) => {
  const res = await pool.query(
    `Insert into users (user_id, user_name, user_email, user_pass, user_role, is_doctor, first_name, last_name, dob, phone, address, city, state, zip) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) RETURNING user_id,
  user_name,
  user_email,
  user_role,
  is_doctor,
  first_name,
  last_name,
  dob,
  phone,
  address,
  city,
  state,
  zip;`,
    [
      uuidv4(),
      user_name,
      user_email,
      user_pass,
      user_role,
      is_doctor,
      first_name,
      last_name,
      dob,
      phone,
      address,
      city,
      state,
      zip,
    ]
  );
  return res.rows[0];
};

export const loginUser = async (user_email, user_pass) => {
  const { rows } = await pool.query(
    `SELECT * FROM users WHERE user_email = $1`,
    [user_email]
  );
  if (rows.length === 0) return { error: "Invalid email or password" };

  const user = rows[0];
  const ok = await bcrypt.compare(user_pass, user.user_pass);
  if (!ok) return { error: "Invalid email or password" };

  const token = jwt.sign(
    { sub: user.user_id, role: user.user_role, email: user.user_email },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  delete user.user_pass;
  return { ok, token, user };
};
