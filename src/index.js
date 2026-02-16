import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import errorHandler from "./middleware/errorHandler.js";
import pool from "./config/postgresDb.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import paymentMethodRoutes from "./routes/paymentMethodRoutes.js";
import expenseRoutes from "./routes/expenseRoutes.js";
import expenseItemRoutes from "./routes/expenseItemRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api", authRoutes);
app.use("/api", userRoutes);
app.use("/api", categoryRoutes);
app.use("/api", paymentMethodRoutes);
app.use("/api", expenseRoutes);
app.use("/api", expenseItemRoutes);
// Error handling middleware
app.use(errorHandler);
// Sample route to test database connection
app.get("/test-connection", async (req, res) => {
  try {
    const result = await pool.query("SELECT current_database()");
    res.send(`Connected to database: ${result.rows[0].current_database}`);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// Server runner
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
