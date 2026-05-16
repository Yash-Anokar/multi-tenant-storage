const express = require('express');
const BillingController = require('../controllers/billing.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const router = express.Router();

router.use(authMiddleware);
router.get('/current', BillingController.getCurrentBill);
router.get('/history', BillingController.getBillingHistory);

module.exports = router;

