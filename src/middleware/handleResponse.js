export const successResponse = (res, data, statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    data: data,
  });
};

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
