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
    const { user_id, category_name, description, icon, color } = req.body;

    // Validate required fields
    if (!user_id || !category_name) {
      return errorResponse(
        res,
        "VALIDATION_ERROR",
        "Missing required fields: user_id and category_name are required",
        400,
      );
    }

    // Create category associated with user_id
    const category = await createCategoryModel(
      user_id,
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
 * Get all categories for a user
 * Requirements: 5.3
 */
export const getCategories = async (req, res, next) => {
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
    const categoryId = req.params.id;

    // Verify category exists
    const category = await getCategoryById(categoryId);

    if (!category) {
      return errorResponse(res, "NOT_FOUND", "Category not found", 404);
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
    const categoryId = req.params.id;

    // Verify category exists
    const category = await getCategoryById(categoryId);

    if (!category) {
      return errorResponse(res, "NOT_FOUND", "Category not found", 404);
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
