const UsageService = require('../services/usage.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

const getMyUsage = asyncHandler(async (req, res) => {
  const usage = await UsageService.getUsageForUser(req.user._id);
  sendSuccess(res, {
    message: 'Usage fetched successfully',
    data: usage
  });
});

module.exports = {
  getMyUsage
};

