const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const env = require('./env');
const logger = require('./logger');

let memoryServer;

const attachShutdownHandlers = () => {
  const shutdown = async () => {
    try {
      await mongoose.connection.close();
      if (memoryServer) {
        await memoryServer.stop();
      }
    } finally {
      process.exit(0);
    }
  };

  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
};

const connectDb = async () => {
  mongoose.set('strictQuery', true);
  try {
    await mongoose.connect(env.mongoUri);
    logger.info('MongoDB connected', { host: mongoose.connection.host });
    return;
  } catch (error) {
    if (env.nodeEnv === 'production' || !env.allowMemoryMongoFallback) {
      throw error;
    }

    logger.warn('Primary MongoDB connection failed. Falling back to in-memory MongoDB.', {
      message: error.message
    });
  }

  memoryServer = await MongoMemoryServer.create({
    instance: {
      dbName: 'object_storage_billing'
    }
  });

  await mongoose.connect(memoryServer.getUri());
  logger.info('In-memory MongoDB connected for local development');
  attachShutdownHandlers();
};

module.exports = connectDb;
