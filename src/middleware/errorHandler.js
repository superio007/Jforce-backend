// Custom error class for application errors
class AppError extends Error {
  constructor(message, statusCode, errorType) {
    super(message);
    this.statusCode = statusCode;
    this.errorType = errorType;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

// Error handling middleware
const errorHandler = (err, req, res, next) => {
  // Log error for debugging
  console.error("Error:", {
    message: err.message,
    stack: err.stack,
    statusCode: err.statusCode,
    errorType: err.errorType,
  });

  // Default error values
  let statusCode = err.statusCode || 500;
  let errorType = err.errorType || "SERVER_ERROR";
  let message = err.message || "Internal Server Error";

  // Handle specific error types

  // Validation errors (400)
  if (err.name === "ValidationError" || err.errorType === "VALIDATION_ERROR") {
    statusCode = 400;
    errorType = "VALIDATION_ERROR";
    message = err.message || "Validation failed";
  }

  // Missing required fields
  if (err.errorType === "MISSING_FIELDS") {
    statusCode = 400;
    errorType = "MISSING_FIELDS";
  }

  // Invalid data types
  if (err.errorType === "INVALID_TYPE") {
    statusCode = 400;
    errorType = "INVALID_TYPE";
  }

  // Duplicate entry errors
  if (err.errorType === "DUPLICATE_ENTRY" || err.code === "23505") {
    statusCode = 400;
    errorType = "DUPLICATE_ENTRY";
    message = err.message || "Duplicate entry detected";
  }

  // Authentication errors (401)
  if (
    err.name === "UnauthorizedError" ||
    err.errorType === "AUTHENTICATION_ERROR" ||
    err.errorType === "INVALID_TOKEN" ||
    err.errorType === "TOKEN_EXPIRED" ||
    err.errorType === "MISSING_TOKEN" ||
    err.errorType === "INVALID_CREDENTIALS"
  ) {
    statusCode = 401;
    errorType = err.errorType || "AUTHENTICATION_ERROR";
    message = err.message || "Authentication failed";
  }

  // JWT specific errors
  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    errorType = "INVALID_TOKEN";
    message = "Invalid token";
  }

  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    errorType = "TOKEN_EXPIRED";
    message = "Token expired";
  }

  // Authorization errors (403)
  if (
    err.errorType === "AUTHORIZATION_ERROR" ||
    err.errorType === "FORBIDDEN" ||
    err.errorType === "INSUFFICIENT_PERMISSIONS"
  ) {
    statusCode = 403;
    errorType = err.errorType || "AUTHORIZATION_ERROR";
    message = err.message || "Access forbidden";
  }

  // Not found errors (404)
  if (err.errorType === "NOT_FOUND" || err.errorType === "RESOURCE_NOT_FOUND") {
    statusCode = 404;
    errorType = "NOT_FOUND";
    message = err.message || "Resource not found";
  }

  // Database errors (500)
  if (err.code && err.code.startsWith("22")) {
    // PostgreSQL data exception
    statusCode = 400;
    errorType = "INVALID_DATA";
    message = "Invalid data format";
  }

  if (err.code && err.code.startsWith("23") && err.code !== "23505") {
    // PostgreSQL integrity constraint
    statusCode = 400;
    errorType = "CONSTRAINT_VIOLATION";
    message = "Data constraint violation";
  }

  // Database connection errors
  if (
    err.code === "ECONNREFUSED" ||
    err.code === "08000" ||
    err.code === "08003"
  ) {
    statusCode = 500;
    errorType = "DATABASE_ERROR";
    message = "Database connection error";
  }

  // Generic server errors (500)
  if (statusCode === 500) {
    // Don't expose internal error details in production
    message =
      process.env.NODE_ENV === "production" ? "Internal server error" : message;
  }

  // Format error response consistently
  const errorResponse = {
    success: false,
    error: errorType,
    message: message,
  };

  // Include additional error details in development
  if (process.env.NODE_ENV === "development") {
    errorResponse.stack = err.stack;
    if (err.details) {
      errorResponse.details = err.details;
    }
  }

  // Send error response
  res.status(statusCode).json(errorResponse);
};

export default errorHandler;
export { AppError };
