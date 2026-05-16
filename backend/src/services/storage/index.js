const env = require('../../config/env');
const logger = require('../../config/logger');
const LocalStorageProvider = require('./local.storage');
const S3StorageProvider = require('./s3.storage');

let provider;

if (env.storageProvider === 's3') {
  if (S3StorageProvider.isConfigured()) {
    provider = new S3StorageProvider();
    logger.info('Using S3-compatible object storage');
  } else {
    logger.warn('S3 configuration is incomplete. Falling back to local storage.');
    provider = new LocalStorageProvider();
  }
} else {
  provider = new LocalStorageProvider();
  logger.info('Using local file storage');
}

module.exports = provider;

