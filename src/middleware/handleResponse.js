const handleResponse = (res, status, data = null, message = "") => {
  res.status(status).json({
    status,
    message,
    data,
  });
};

export default handleResponse;
