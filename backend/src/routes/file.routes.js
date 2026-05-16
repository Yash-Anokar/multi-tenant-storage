const express = require('express');
const FileController = require('../controllers/file.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const { uploadLimiter } = require('../middlewares/rateLimit.middleware');
const upload = require('../middlewares/upload.middleware');
const { validateQuery } = require('../middlewares/validate.middleware');
const { uploadQuerySchema, paginationSchema } = require('../validators/schemas');

const router = express.Router();

router.use(authMiddleware);
router.get('/', validateQuery(paginationSchema), FileController.listFiles);
router.post('/upload', uploadLimiter, upload.single('file'), validateQuery(uploadQuerySchema), FileController.uploadFile);
router.get('/:fileId/download', FileController.downloadFile);
router.delete('/:fileId', FileController.deleteFile);
router.post('/:fileId/restore', FileController.restoreFile);
router.patch('/:fileId/tier', FileController.changeTier);

module.exports = router;
