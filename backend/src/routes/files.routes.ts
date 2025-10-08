import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { asyncHandler, AppError } from '../middleware/error';
import { db } from '../config/database';
import { files, tasks } from '../db/schema';
import { eq, and, desc } from 'drizzle-orm';
import { s3Service } from '../services/s3.service';

const router = Router();

// Get all files for user
router.get(
  '/',
  authenticate,
  asyncHandler(async (req: AuthRequest, res) => {
    const userId = req.user!.id;
    const { page = '1', limit = '20', type, processed } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const offset = (pageNum - 1) * limitNum;

    // Build query
    let query = db
      .select({
        file: files,
        task: tasks,
      })
      .from(files)
      .leftJoin(tasks, eq(files.id, tasks.fileId))
      .where(eq(files.userId, userId))
      .orderBy(desc(files.createdAt))
      .limit(limitNum)
      .offset(offset);

    const results = await query;

    // Count total
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)` })
      .from(files)
      .where(eq(files.userId, userId));

    const formattedResults = results.map((r) => ({
      ...r.file,
      task: r.task
        ? {
            id: r.task.id,
            status: r.task.status,
            aiDescription: r.task.aiDescription,
            aiSummary: r.task.aiSummary,
            metadata: r.task.metadata,
          }
        : null,
    }));

    res.json({
      success: true,
      files: formattedResults,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: count,
        totalPages: Math.ceil(count / limitNum),
      },
    });
  })
);

// Get single file
router.get(
  '/:id',
  authenticate,
  asyncHandler(async (req: AuthRequest, res) => {
    const { id } = req.params;
    const userId = req.user!.id;

    const results = await db
      .select({
        file: files,
        task: tasks,
      })
      .from(files)
      .leftJoin(tasks, eq(files.id, tasks.fileId))
      .where(and(eq(files.id, id), eq(files.userId, userId)))
      .limit(1);

    if (results.length === 0) {
      throw new AppError('File not found', 404);
    }

    const { file, task } = results[0];

    // Generate signed URL for S3 files
    let signedUrl = file.storageUrl;
    if (file.storageUrl && file.storageUrl.includes('s3.amazonaws.com')) {
      const key = file.storageUrl.split('.com/')[1];
      signedUrl = await s3Service.getSignedUrl(key);
    }

    res.json({
      success: true,
      file: {
        ...file,
        signedUrl,
        task: task
          ? {
              id: task.id,
              status: task.status,
              aiDescription: task.aiDescription,
              aiSummary: task.aiSummary,
              metadata: task.metadata,
              processingStartedAt: task.processingStartedAt,
              processingCompletedAt: task.processingCompletedAt,
            }
          : null,
      },
    });
  })
);

// Delete file
router.delete(
  '/:id',
  authenticate,
  asyncHandler(async (req: AuthRequest, res) => {
    const { id } = req.params;
    const userId = req.user!.id;

    const [file] = await db
      .select()
      .from(files)
      .where(and(eq(files.id, id), eq(files.userId, userId)))
      .limit(1);

    if (!file) {
      throw new AppError('File not found', 404);
    }

    // Delete from S3 if applicable
    if (file.storageUrl && file.storageUrl.includes('s3.amazonaws.com')) {
      const key = file.storageUrl.split('.com/')[1];
      await s3Service.deleteFile(key);
    }

    // Delete from database (cascades to tasks)
    await db.delete(files).where(eq(files.id, id));

    res.json({
      success: true,
      message: 'File deleted successfully',
    });
  })
);

export default router;
