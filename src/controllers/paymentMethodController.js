import {
  createPaymentMethod as createPaymentMethodModel,
  getPaymentMethodsByUser,
  getPaymentMethodById,
  updatePaymentMethod as updatePaymentMethodModel,
  deletePaymentMethod as deletePaymentMethodModel,
} from "../models/paymentMethodModel.js";
import {
  successResponse,
  errorResponse,
} from "../middleware/handleResponse.js";

/**
 * Create a new payment method
 * Requirements: 6.2
 */
export const createPaymentMethod = async (req, res, next) => {
  try {
    const { user_id, method_name, description } = req.body;

    // Validate required fields
    if (!user_id || !method_name) {
      return errorResponse(
        res,
        "VALIDATION_ERROR",
        "Missing required fields: user_id and method_name are required",
        400,
      );
    }

    // Create payment method associated with user_id
    const paymentMethod = await createPaymentMethodModel(
      user_id,
      method_name,
      description,
    );

    return successResponse(res, paymentMethod, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Get all payment methods for a user
 * Requirements: 6.3
 */
export const getPaymentMethods = async (req, res, next) => {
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

    // Fetch payment methods filtering by user_id
    const paymentMethods = await getPaymentMethodsByUser(userId);

    return successResponse(res, paymentMethods, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Update a payment method
 * Requirements: 6.4
 */
export const updatePaymentMethod = async (req, res, next) => {
  try {
    const paymentMethodId = req.params.id;

    // Verify payment method exists
    const paymentMethod = await getPaymentMethodById(paymentMethodId);

    if (!paymentMethod) {
      return errorResponse(res, "NOT_FOUND", "Payment method not found", 404);
    }

    // Build updates object
    const updates = {};
    const { method_name, description } = req.body;

    if (method_name !== undefined) updates.method_name = method_name;
    if (description !== undefined) updates.description = description;

    // Update payment method
    const updatedPaymentMethod = await updatePaymentMethodModel(
      paymentMethodId,
      updates,
    );

    return successResponse(res, updatedPaymentMethod, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a payment method
 * Requirements: 6.5, 6.6
 */
export const deletePaymentMethod = async (req, res, next) => {
  try {
    const paymentMethodId = req.params.id;

    // Verify payment method exists
    const paymentMethod = await getPaymentMethodById(paymentMethodId);

    if (!paymentMethod) {
      return errorResponse(res, "NOT_FOUND", "Payment method not found", 404);
    }

    // Delete payment method
    await deletePaymentMethodModel(paymentMethodId);

    return successResponse(
      res,
      {
        message: "Payment method deleted successfully",
      },
      200,
    );
  } catch (error) {
    next(error);
  }
};
