import { PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { s3Client, S3_BUCKET } from '../config/s3';
import fs from 'fs';
import path from 'path';

export class S3Service {
  /**
   * Upload file to S3
   */
  async uploadFile(
    filePath: string,
    key: string,
    contentType: string
  ): Promise<string> {
    try {
      const fileContent = fs.readFileSync(filePath);

      const command = new PutObjectCommand({
        Bucket: S3_BUCKET,
        Key: key,
        Body: fileContent,
        ContentType: contentType,
      });

      await s3Client.send(command);

      return `https://${S3_BUCKET}.s3.amazonaws.com/${key}`;
    } catch (error) {
      console.error('S3 upload error:', error);
      throw new Error('Failed to upload file to S3');
    }
  }

  /**
   * Generate signed URL for private file access
   */
  async getSignedUrl(key: string, expiresIn: number = 3600): Promise<string> {
    try {
      const command = new GetObjectCommand({
        Bucket: S3_BUCKET,
        Key: key,
      });

      const signedUrl = await getSignedUrl(s3Client, command, { expiresIn });
      return signedUrl;
    } catch (error) {
      console.error('Signed URL error:', error);
      throw new Error('Failed to generate signed URL');
    }
  }

  /**
   * Upload buffer to S3 (for thumbnails, etc.)
   */
  async uploadBuffer(
    buffer: Buffer,
    key: string,
    contentType: string
  ): Promise<string> {
    try {
      const command = new PutObjectCommand({
        Bucket: S3_BUCKET,
        Key: key,
        Body: buffer,
        ContentType: contentType,
      });

      await s3Client.send(command);

      return `https://${S3_BUCKET}.s3.amazonaws.com/${key}`;
    } catch (error) {
      console.error('S3 buffer upload error:', error);
      throw new Error('Failed to upload buffer to S3');
    }
  }

  /**
   * Delete file from S3
   */
  async deleteFile(key: string): Promise<void> {
    try {
      // Implement delete if needed
      console.log(`Deleting ${key} from S3`);
    } catch (error) {
      console.error('S3 delete error:', error);
    }
  }
}

export const s3Service = new S3Service();
