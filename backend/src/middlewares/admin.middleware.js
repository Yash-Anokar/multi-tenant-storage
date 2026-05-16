const ApiError = require('../utils/apiError');

const adminMiddleware = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(new ApiError(403, 'Admin access is required'));
  }

  return next();
};

module.exports = adminMiddleware;

