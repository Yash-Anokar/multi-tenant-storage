const express = require('express');
const adminRoutes = require('./admin.routes');
const authRoutes = require('./auth.routes');
const billingRoutes = require('./billing.routes');
const fileRoutes = require('./file.routes');
const usageRoutes = require('./usage.routes');
const FileController = require('../controllers/file.controller');

const router = express.Router();

router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API is healthy',
    data: {
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    }
  });
});

// Public endpoint — list available storage tiers and pricing
router.get('/storage-tiers', FileController.getStorageTiers);

router.use('/auth', authRoutes);
router.use('/files', fileRoutes);
router.use('/usage', usageRoutes);
router.use('/billing', billingRoutes);
router.use('/admin', adminRoutes);

module.exports = router;
