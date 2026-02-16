import express from "express";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();
import {
  registerUserController,
  loginUserController,
} from "../controllers/authController.js";

router.post("/auth/register", registerUserController);
router.post("/auth/login", loginUserController);
// router.post("/auth/logout", logoutUser);
// router.post("/auth/refresh-token", refreshToken);

// Test route to verify authentication middleware
router.get("/auth/test-protected", authenticateToken, (req, res) => {
  res.json({
    success: true,
    message: "Authentication successful",
    user_id: req.user.id,
  });
});

export default router;
