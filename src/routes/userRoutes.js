import express from "express";
import { authenticateToken } from "../middleware/auth.js";
import { getProfile, updateProfile } from "../controllers/userController.js";

const router = express.Router();

// Protected user profile routes
router.get("/users/profile", authenticateToken, getProfile);
router.put("/users/profile", authenticateToken, updateProfile);

export default router;
