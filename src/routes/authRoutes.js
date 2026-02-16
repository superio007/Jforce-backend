import express from "express";

const router = express.Router();
import {
  registerUserController,
  loginUserController,
} from "../controllers/authController.js";

router.post("/auth/register", registerUserController);
router.post("/auth/login", loginUserController);
// router.post("/auth/logout", logoutUser);
// router.post("/auth/refresh-token", refreshToken);

export default router;
