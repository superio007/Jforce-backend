import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  createUser,
  findUserByEmail,
  findUserByUsername,
  findUserById,
  updateUser,
} from "../models/userModel.js";
import { createDefaultCategories } from "../models/categoryModel.js";
import { createDefaultPaymentMethods } from "../models/paymentMethodModel.js";
import {
  successResponse,
  errorResponse,
} from "../middleware/handleResponse.js";

/**
 * Register a new user
 */
export const register = async (req, res, next) => {
  try {
    const { username, email, password, full_name } = req.body;

    // Validate required fields
    if (!username || !email || !password || !full_name) {
      return errorResponse(
        res,
        "VALIDATION_ERROR",
        "Missing required fields: username, email, password, and full_name are required",
        400,
      );
    }

    // Check for duplicate email
    const existingEmail = await findUserByEmail(email);
    if (existingEmail) {
      return errorResponse(
        res,
        "DUPLICATE_EMAIL",
        "Email is already registered",
        400,
      );
    }

    // Check for duplicate username
    const existingUsername = await findUserByUsername(username);
    if (existingUsername) {
      return errorResponse(
        res,
        "DUPLICATE_USERNAME",
        "Username is already taken",
        400,
      );
    }

    // Hash password with bcryptjs (salt rounds: 10)
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user with timestamps
    const user = await createUser(username, email, passwordHash, full_name);

    // Create default categories for the new user (Requirement 5.1)
    await createDefaultCategories(user.user_id);

    // Create default payment methods for the new user (Requirement 6.1)
    await createDefaultPaymentMethods(user.user_id);

    // Return user data excluding password_hash
    const { password_hash, ...userData } = user;

    return successResponse(res, userData, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Login user
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return errorResponse(
        res,
        "VALIDATION_ERROR",
        "Missing required fields: email and password are required",
        400,
      );
    }

    // Find user by email
    const user = await findUserByEmail(email);
    if (!user) {
      return errorResponse(
        res,
        "AUTHENTICATION_ERROR",
        "Invalid email or password",
        401,
      );
    }

    // Compare password using bcryptjs.compare
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return errorResponse(
        res,
        "AUTHENTICATION_ERROR",
        "Invalid email or password",
        401,
      );
    }

    // Generate JWT token with user_id payload
    const token = jwt.sign({ user_id: user.user_id }, process.env.JWT_SECRET, {
      expiresIn: "24h",
    });

    // Return token and user data excluding password_hash
    const { password_hash, ...userData } = user;

    return successResponse(
      res,
      {
        token,
        user: userData,
      },
      200,
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get user profile
 * Requirements: 4.1
 */
export const getProfile = async (req, res, next) => {
  try {
    const userId = req.query.user_id;

    if (!userId) {
      return errorResponse(
        res,
        "VALIDATION_ERROR",
        "user_id query parameter is required",
        400,
      );
    }

    // Fetch user by ID
    const user = await findUserById(userId);

    if (!user) {
      return errorResponse(res, "NOT_FOUND", "User not found", 404);
    }

    // Return user data excluding password_hash
    const { password_hash, ...userData } = user;

    return successResponse(res, userData, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Update user profile
 * Requirements: 4.2, 4.3, 4.4, 4.5
 */
export const updateProfile = async (req, res, next) => {
  try {
    const userId = req.body.user_id;

    if (!userId) {
      return errorResponse(
        res,
        "VALIDATION_ERROR",
        "user_id is required in request body",
        400,
      );
    }

    const { email, full_name, password } = req.body;

    // Build updates object
    const updates = {};

    // Check email uniqueness if email is being updated (Requirement 4.3)
    if (email !== undefined) {
      const existingUser = await findUserByEmail(email);
      if (existingUser && existingUser.user_id !== parseInt(userId)) {
        return errorResponse(
          res,
          "DUPLICATE_EMAIL",
          "Email is already used by another user",
          400,
        );
      }
      updates.email = email;
    }

    // Update full_name if provided (Requirement 4.2)
    if (full_name !== undefined) {
      updates.full_name = full_name;
    }

    // Hash new password if provided (Requirement 4.4)
    if (password !== undefined) {
      const passwordHash = await bcrypt.hash(password, 10);
      updates.password_hash = passwordHash;
    }

    // Update user with updated_at timestamp (handled by updateUser model)
    const updatedUser = await updateUser(userId, updates);

    // Return user data excluding password_hash (Requirement 4.5)
    const { password_hash, ...userData } = updatedUser;

    return successResponse(res, userData, 200);
  } catch (error) {
    next(error);
  }
};
