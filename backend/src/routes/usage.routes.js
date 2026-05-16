const express = require('express');
const UsageController = require('../controllers/usage.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const router = express.Router();

router.use(authMiddleware);
router.get('/me', UsageController.getMyUsage);

module.exports = router;

