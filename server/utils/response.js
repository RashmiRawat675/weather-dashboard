const successResponse = (res, statusCode = 200, message, data = {}) => {
  return res.status(statusCode).json({ success: true, message, ...data });
};

const errorResponse = (res, statusCode = 500, message, errors = null) => {
  const payload = { success: false, message };
  if (errors) payload.errors = errors;
  return res.status(statusCode).json(payload);
};

module.exports = { successResponse, errorResponse };