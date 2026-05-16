const path = require('path');
const dotenv = require('dotenv');

dotenv.config({
  path: path.resolve(__dirname, '../../.env')
});

const toNumber = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const toBoolean = (value, fallback = false) => {
  if (value === undefined) {
    return fallback;
  }

  return ['true', '1', 'yes'].includes(String(value).toLowerCase());
};

module.exports = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: toNumber(process.env.PORT, 5000),
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/object_storage_billing',
  allowMemoryMongoFallback: toBoolean(process.env.ALLOW_MEMORY_MONGO_FALLBACK, true),
  jwtSecret: process.env.JWT_SECRET || 'replace-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  maxFileSizeBytes: toNumber(process.env.MAX_FILE_SIZE_MB, 25) * 1024 * 1024,
  defaultStorageLimitBytes: toNumber(process.env.DEFAULT_STORAGE_LIMIT_GB, 5) * 1024 * 1024 * 1024,
  storageProvider: process.env.STORAGE_PROVIDER || 'local',
  localStoragePath: process.env.LOCAL_STORAGE_PATH || 'storage',
  logLevel: process.env.LOG_LEVEL || 'info',
  adminEmails: (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean),
  s3: {
    endpoint: process.env.S3_ENDPOINT || '',
    region: process.env.S3_REGION || 'us-east-1',
    accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
    bucketName: process.env.S3_BUCKET_NAME || '',
    forcePathStyle: toBoolean(process.env.S3_FORCE_PATH_STYLE, true)
  }
};
