const BillingService = require('../services/billing.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

const getCurrentBill = asyncHandler(async (req, res) => {
  const bill = await BillingService.getCurrentBill(req.user._id);
  sendSuccess(res, {
    message: 'Current bill fetched successfully',
    data: bill
  });
});

const getBillingHistory = asyncHandler(async (req, res) => {
  const history = await BillingService.getBillingHistory(req.user._id);
  sendSuccess(res, {
    message: 'Billing history fetched successfully',
    data: history
  });
});

module.exports = {
  getBillingHistory,
  getCurrentBill
};

