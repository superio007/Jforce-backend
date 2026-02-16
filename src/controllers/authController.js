import {
  successResponse,
  errorResponse,
} from "../middleware/handleResponse.js";
import { registerUser, loginUser } from "../models/authModel.js";

export const registerUserController = async (req, res, next) => {
  try {
    const { username, email, password, full_name } = req.body;

    // Validate required fields
    if (!username || !email || !password || !full_name) {
      return errorResponse(
        res,
        "VALIDATION_ERROR",
        "Username, email, password, and full_name are required",
        400,
      );
    }

    const result = await registerUser(username, email, password, full_name);
    return successResponse(res, result, 201);
  } catch (err) {
    if (err.message.includes("already exists")) {
      return errorResponse(res, "VALIDATION_ERROR", err.message, 409);
    }
    next(err);
  }
};

export const loginUserController = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return errorResponse(
        res,
        "VALIDATION_ERROR",
        "Email and password are required",
        400,
      );
    }

    const result = await loginUser(email, password);

    if (result?.error) {
      return errorResponse(res, "AUTHENTICATION_ERROR", result.error, 401);
    }

    return successResponse(res, result, 200);
  } catch (err) {
    next(err);
  }
};
