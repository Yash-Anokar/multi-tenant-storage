const env = require('./env');

const levels = ['error', 'warn', 'info', 'debug'];
const currentLevelIndex = levels.indexOf(env.logLevel);

const shouldLog = (level) => {
  const levelIndex = levels.indexOf(level);
  const normalizedLevel = currentLevelIndex === -1 ? 2 : currentLevelIndex;
  return levelIndex <= normalizedLevel;
};

const log = (level, message, meta) => {
  if (!shouldLog(level)) {
    return;
  }

  const timestamp = new Date().toISOString();
  const suffix = meta ? ` ${JSON.stringify(meta)}` : '';
  console[level](`[${timestamp}] ${message}${suffix}`);
};

module.exports = {
  error: (message, meta) => log('error', message, meta),
  warn: (message, meta) => log('warn', message, meta),
  info: (message, meta) => log('info', message, meta),
  debug: (message, meta) => log('debug', message, meta)
};

