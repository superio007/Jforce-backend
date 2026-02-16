/**
 * Response helper functions for consistent API responses
 * Requirements: 14.1, 14.2, 14.3, 14.4, 14.5
 */

/**
 * Send a successful response
 * @param {Object} res - Express response object
 * @param {*} data - Data to send (can be object, array, or any value)
 * @param {number} statusCode - HTTP status code (default: 200)
 */
export const successResponse = (res, data, statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    data: data,
  });
};

/**
 * Send an error response
 * @param {Object} res - Express response object
 * @param {string} error - Error type/code (e.g., 'VALIDATION_ERROR', 'NOT_FOUND')
 * @param {string} message - Human-readable error message
 * @param {number} statusCode - HTTP status code (default: 400)
 */
export const errorResponse = (res, error, message, statusCode = 400) => {
  return res.status(statusCode).json({
    success: false,
    error: error,
    message: message,
  });
};

// Legacy function for backward compatibility
const handleResponse = (res, status, data = null, message = "") => {
  res.status(status).json({
    status,
    message,
    data,
  });
};

export default handleResponse;
