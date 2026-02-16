import express from "express";
import { getProfile, updateProfile } from "../controllers/userController.js";

const router = express.Router();

// User profile routes (authentication removed)
router.get("/users/profile", getProfile);
router.put("/users/profile", updateProfile);

export default router;
