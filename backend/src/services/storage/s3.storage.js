const {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client
} = require('@aws-sdk/client-s3');
const env = require('../../config/env');
const ApiError = require('../../utils/apiError');

class S3StorageProvider {
  constructor() {
    this.name = 's3';
    this.client = new S3Client({
      endpoint: env.s3.endpoint || undefined,
      region: env.s3.region,
      forcePathStyle: env.s3.forcePathStyle,
      credentials: {
        accessKeyId: env.s3.accessKeyId,
        secretAccessKey: env.s3.secretAccessKey
      }
    });
  }

  static isConfigured() {
    return Boolean(
      env.s3.accessKeyId &&
        env.s3.secretAccessKey &&
        env.s3.bucketName
    );
  }

  async upload({ key, buffer, contentType }) {
    await this.client.send(
      new PutObjectCommand({
        Bucket: env.s3.bucketName,
        Key: key,
        Body: buffer,
        ContentType: contentType
      })
    );

    return { storagePath: key };
  }

  async delete({ key }) {
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: env.s3.bucketName,
        Key: key
      })
    );
  }

  async getDownloadStream({ key }) {
    try {
      const response = await this.client.send(
        new GetObjectCommand({
          Bucket: env.s3.bucketName,
          Key: key
        })
      );

      if (!response.Body) {
        throw new ApiError(404, 'File content not found in object storage');
      }

      return {
        stream: response.Body
      };
    } catch (error) {
      if (error.name === 'NoSuchKey' || error.$metadata?.httpStatusCode === 404) {
        throw new ApiError(404, 'File content not found in object storage');
      }

      throw error;
    }
  }
}

module.exports = S3StorageProvider;
