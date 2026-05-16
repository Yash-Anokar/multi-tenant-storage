const ApiError = require('../utils/apiError');

const notFoundHandler = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

const errorHandler = (error, req, res, next) => {
  let normalizedError = error;

  if (error.code === 11000) {
    normalizedError = new ApiError(409, 'A record with the provided unique field already exists');
  }

  if (error.name === 'ValidationError') {
    normalizedError = new ApiError(
      400,
      'Validation failed',
      Object.values(error.errors).map((item) => item.message)
    );
  }

  if (error.name === 'CastError') {
    normalizedError = new ApiError(400, 'Invalid identifier format');
  }

  if (error.name === 'MulterError') {
    const message =
      error.code === 'LIMIT_FILE_SIZE'
        ? 'Uploaded file exceeds the allowed size limit'
        : error.message;
    normalizedError = new ApiError(400, message);
  }

  const statusCode = normalizedError.statusCode || 500;
  const message = normalizedError.message || 'Internal server error';

  if (statusCode === 500) {
    console.error(normalizedError);
  }

  res.status(statusCode).json({
    success: false,
    message,
    details: normalizedError.details || null
  });
};

module.exports = {
  errorHandler,
  notFoundHandler
};

