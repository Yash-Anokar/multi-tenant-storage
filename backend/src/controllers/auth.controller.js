const AuthService = require('../services/auth.service');
const AuditService = require('../services/audit.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

const register = asyncHandler(async (req, res) => {
  const result = await AuthService.register(req.body);

  AuditService.log({
    userId: result.user.id,
    action: 'REGISTER',
    resourceType: 'user',
    resourceId: result.user.id,
    metadata: { email: result.user.email },
    req
  });

  sendSuccess(res, {
    statusCode: 201,
    message: 'User registered successfully',
    data: result
  });
});

const login = asyncHandler(async (req, res) => {
  const result = await AuthService.login(req.body);

  AuditService.log({
    userId: result.user.id,
    action: 'LOGIN',
    resourceType: 'user',
    resourceId: result.user.id,
    metadata: { email: result.user.email },
    req
  });

  sendSuccess(res, {
    message: 'Login successful',
    data: result
  });
});

const me = asyncHandler(async (req, res) => {
  const user = await AuthService.getProfile(req.user._id);
  sendSuccess(res, {
    message: 'Profile fetched successfully',
    data: user
  });
});

module.exports = {
  login,
  me,
  register
};
