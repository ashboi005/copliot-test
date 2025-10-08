import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { upload, getFileType } from '../middleware/upload';
import { asyncHandler, AppError } from '../middleware/error';
import { db } from '../config/database';
import { files, tasks } from '../db/schema';
import { s3Service } from '../services/s3.service';
import { aiService } from '../services/ai.service';
import path from 'path';
import fs from 'fs';

const router = Router();

// Upload multiple files
router.post(
  '/',
  authenticate,
  upload.array('files', 10), // Max 10 files
  asyncHandler(async (req: AuthRequest, res) => {
    const uploadedFiles = req.files as Express.Multer.File[];

    if (!uploadedFiles || uploadedFiles.length === 0) {
      throw new AppError('No files provided', 400);
    }

    const userId = req.user!.id;
    const results = [];

    for (const file of uploadedFiles) {
      try {
        const fileType = getFileType(file.mimetype);
        const s3Key = `${userId}/${Date.now()}_${file.filename}`;

        // Upload to S3
        const storageUrl = await s3Service.uploadFile(
          file.path,
          s3Key,
          file.mimetype
        );

        // Create file record
        const [fileRecord] = await db
          .insert(files)
          .values({
            userId,
            filename: file.filename,
            originalName: file.originalname,
            type: fileType as any,
            mimeType: file.mimetype,
            size: file.size,
            storageUrl,
          })
          .returning();

        // Create task record
        const [task] = await db
          .insert(tasks)
          .values({
            fileId: fileRecord.id,
            userId,
            status: 'pending',
          })
          .returning();

        // Delete local file
        fs.unlinkSync(file.path);

        results.push({
          id: fileRecord.id,
          filename: fileRecord.filename,
          originalName: fileRecord.originalName,
          type: fileRecord.type,
          mimeType: fileRecord.mimeType,
          size: fileRecord.size,
          storageUrl: fileRecord.storageUrl,
          aiProcessed: false,
          taskId: task.id,
          taskStatus: task.status,
          createdAt: fileRecord.createdAt,
        });

        // Start AI processing asynchronously (don't await)
        processFileAsync(fileRecord.id, file.path, fileType, file.mimetype).catch(
          (error) => {
            console.error(`AI processing failed for file ${fileRecord.id}:`, error);
          }
        );
      } catch (error) {
        console.error('File upload error:', error);
        // Clean up local file if it exists
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      }
    }

    res.json({
      success: true,
      files: results,
      message: `${results.length} file(s) uploaded successfully`,
    });
  })
);

// Upload URL
router.post(
  '/url',
  authenticate,
  asyncHandler(async (req: AuthRequest, res) => {
    const { url } = req.body;

    if (!url) {
      throw new AppError('URL is required', 400);
    }

    // Basic URL validation
    try {
      new URL(url);
    } catch {
      throw new AppError('Invalid URL format', 400);
    }

    const userId = req.user!.id;

    // Create file record for URL
    const [fileRecord] = await db
      .insert(files)
      .values({
        userId,
        filename: `url_${Date.now()}`,
        originalName: url,
        type: 'url',
        urlContent: null,
      })
      .returning();

    // Create task record
    const [task] = await db
      .insert(tasks)
      .values({
        fileId: fileRecord.id,
        userId,
        status: 'pending',
      })
      .returning();

    // Process URL asynchronously
    processURLAsync(fileRecord.id, url).catch((error) => {
      console.error(`URL processing failed for ${fileRecord.id}:`, error);
    });

    res.json({
      success: true,
      file: {
        id: fileRecord.id,
        filename: fileRecord.filename,
        originalName: fileRecord.originalName,
        type: fileRecord.type,
        urlContent: null,
        aiProcessed: false,
        taskId: task.id,
        taskStatus: task.status,
        createdAt: fileRecord.createdAt,
      },
    });
  })
);

// Helper: Process file asynchronously
async function processFileAsync(
  fileId: string,
  filePath: string,
  fileType: string,
  mimeType: string
) {
  try {
    // Update task status to processing
    await db
      .update(tasks)
      .set({
        status: 'processing',
        processingStartedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(tasks.fileId, fileId));

    // Process with AI
    const result = await aiService.processFile(filePath, fileType, mimeType);

    // Update file and task
    await db.update(files).set({ aiProcessed: true }).where(eq(files.id, fileId));

    await db
      .update(tasks)
      .set({
        status: 'completed',
        aiDescription: result.description,
        aiSummary: result.summary,
        metadata: {
          ...result.metadata,
          keywords: result.keywords,
        },
        processingCompletedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(tasks.fileId, fileId));
  } catch (error) {
    console.error('AI processing error:', error);

    await db
      .update(tasks)
      .set({
        status: 'failed',
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
        updatedAt: new Date(),
      })
      .where(eq(tasks.fileId, fileId));
  }
}

// Helper: Process URL asynchronously
async function processURLAsync(fileId: string, url: string) {
  try {
    await db
      .update(tasks)
      .set({
        status: 'processing',
        processingStartedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(tasks.fileId, fileId));

    const result = await aiService.processURL(url);

    await db
      .update(files)
      .set({
        aiProcessed: true,
        urlContent: result.text,
      })
      .where(eq(files.id, fileId));

    await db
      .update(tasks)
      .set({
        status: 'completed',
        aiDescription: result.description,
        aiSummary: result.summary,
        metadata: {
          keywords: result.keywords,
        },
        processingCompletedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(tasks.fileId, fileId));
  } catch (error) {
    console.error('URL processing error:', error);

    await db
      .update(tasks)
      .set({
        status: 'failed',
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
        updatedAt: new Date(),
      })
      .where(eq(tasks.fileId, fileId));
  }
}

export default router;
