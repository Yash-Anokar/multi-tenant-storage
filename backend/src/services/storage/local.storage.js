const fs = require('fs');
const path = require('path');
const env = require('../../config/env');
const ApiError = require('../../utils/apiError');

class LocalStorageProvider {
  constructor() {
    this.name = 'local';
    this.basePath = path.resolve(__dirname, '..', '..', '..', env.localStoragePath);
  }

  async upload({ key, buffer }) {
    const absolutePath = path.join(this.basePath, key);
    await fs.promises.mkdir(path.dirname(absolutePath), { recursive: true });
    await fs.promises.writeFile(absolutePath, buffer);
    return { storagePath: key };
  }

  async delete({ key }) {
    const absolutePath = path.join(this.basePath, key);
    try {
      await fs.promises.unlink(absolutePath);
    } catch (error) {
      if (error.code !== 'ENOENT') {
        throw error;
      }
    }
  }

  async getDownloadStream({ key }) {
    const absolutePath = path.join(this.basePath, key);

    try {
      await fs.promises.access(absolutePath);
    } catch (error) {
      throw new ApiError(404, 'File content not found in local storage');
    }

    return {
      stream: fs.createReadStream(absolutePath)
    };
  }
}

module.exports = LocalStorageProvider;

