const app = require('./app');
const env = require('./config/env');
const connectDb = require('./config/db');
const logger = require('./config/logger');

const startServer = async () => {
  try {
    await connectDb();
    app.listen(env.port, () => {
      logger.info(`Backend server listening on port ${env.port}`);
    });
  } catch (error) {
    logger.error('Failed to start backend server', {
      message: error.message
    });
    process.exit(1);
  }
};

startServer();
