import Pkg from "pg";
const { Pool } = Pkg;

import dotenv from "dotenv";
dotenv.config();

// Database configuration with environment variables
const pool = new Pool({
  user: process.env.db_user,
  host: process.env.db_host,
  database: process.env.db_name,
  password: process.env.db_password,
  port: process.env.db_port,
});

// Connection event handler
pool.on("connect", () => {
  console.log("Connected to the PostgreSQL database");
});

// Error handling for database connection failures
pool.on("error", (err) => {
  console.error("Unexpected error on idle client:", err.message);
  process.exit(-1);
});

// Test database connectivity on startup
const testConnection = async () => {
  try {
    const client = await pool.connect();
    console.log("Database connection test successful");
    client.release();
  } catch (err) {
    console.error("Failed to connect to database:", err.message);
    throw err;
  }
};

// Run connection test
testConnection().catch((err) => {
  console.error("Database connection failed. Exiting...");
  process.exit(1);
});

export default pool;
