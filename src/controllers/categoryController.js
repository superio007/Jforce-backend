import {
  createCategory as createCategoryModel,
  getCategoriesByUser,
  getCategoryById,
  updateCategory as updateCategoryModel,
  deleteCategory as deleteCategoryModel,
} from "../models/categoryModel.js";
import {
  successResponse,
  errorResponse,
} from "../middleware/handleResponse.js";

/**
 * Create a new category
 * Requirements: 5.2
 */
export const createCategory = async (req, res, next) => {
  try {
    // Get user_id from req.user (set by authentication middleware)
    const userId = req.user.id;

    const { category_name, description, icon, color } = req.body;

    // Validate required fields
    if (!category_name) {
      return errorResponse(
        res,
        "VALIDATION_ERROR",
        "Missing required field: category_name is required",
        400,
      );
    }

    // Create category associated with user_id
    const category = await createCategoryModel(
      userId,
      category_name,
      description,
      icon,
      color,
    );

    return successResponse(res, category, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Get all categories for the authenticated user
 * Requirements: 5.3
 */
export const getCategories = async (req, res, next) => {
  try {
    // Get user_id from req.user (set by authentication middleware)
    const userId = req.user.id;

    // Fetch categories filtering by user_id
    const categories = await getCategoriesByUser(userId);

    return successResponse(res, categories, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Update a category
 * Requirements: 5.4
 */
export const updateCategory = async (req, res, next) => {
  try {
    // Get user_id from req.user (set by authentication middleware)
    const userId = req.user.id;

    const categoryId = req.params.id;

    // Verify category exists and belongs to user (ownership verification)
    const category = await getCategoryById(categoryId);

    if (!category) {
      return errorResponse(res, "NOT_FOUND", "Category not found", 404);
    }

    if (category.user_id !== userId) {
      return errorResponse(
        res,
        "FORBIDDEN",
        "You do not have permission to update this category",
        403,
      );
    }

    // Build updates object
    const updates = {};
    const { category_name, description, icon, color } = req.body;

    if (category_name !== undefined) updates.category_name = category_name;
    if (description !== undefined) updates.description = description;
    if (icon !== undefined) updates.icon = icon;
    if (color !== undefined) updates.color = color;

    // Update category
    const updatedCategory = await updateCategoryModel(categoryId, updates);

    return successResponse(res, updatedCategory, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a category
 * Requirements: 5.5, 5.6
 */
export const deleteCategory = async (req, res, next) => {
  try {
    // Get user_id from req.user (set by authentication middleware)
    const userId = req.user.id;

    const categoryId = req.params.id;

    // Verify category exists and belongs to user (ownership verification)
    const category = await getCategoryById(categoryId);

    if (!category) {
      return errorResponse(res, "NOT_FOUND", "Category not found", 404);
    }

    if (category.user_id !== userId) {
      return errorResponse(
        res,
        "FORBIDDEN",
        "You do not have permission to delete this category",
        403,
      );
    }

    // Delete category
    await deleteCategoryModel(categoryId);

    return successResponse(
      res,
      {
        message: "Category deleted successfully",
      },
      200,
    );
  } catch (error) {
    next(error);
  }
};
