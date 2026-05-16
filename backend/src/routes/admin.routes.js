const express = require('express');
const AdminController = require('../controllers/admin.controller');
const adminMiddleware = require('../middlewares/admin.middleware');
const authMiddleware = require('../middlewares/auth.middleware');

const router = express.Router();

router.use(authMiddleware, adminMiddleware);
router.get('/users', AdminController.getUsers);
router.patch('/users/:userId/quota', AdminController.updateUserQuota);
router.get('/overview/storage', AdminController.getStorageOverview);
router.get('/overview/revenue', AdminController.getRevenueOverview);
router.get('/audit-logs', AdminController.getAuditLogs);

module.exports = router;
