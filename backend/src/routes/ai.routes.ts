import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { asyncHandler, AppError } from '../middleware/error';
import { db } from '../config/database';
import { files, tasks } from '../db/schema';
import { eq, and, inArray } from 'drizzle-orm';

const router = Router();

// Trigger AI prefill for files
router.post(
  '/prefill',
  authenticate,
  asyncHandler(async (req: AuthRequest, res) => {
    const { fileIds } = req.body;
    const userId = req.user!.id;

    if (!fileIds || !Array.isArray(fileIds) || fileIds.length === 0) {
      throw new AppError('File IDs are required', 400);
    }

    // Verify files belong to user
    const userFiles = await db
      .select()
      .from(files)
      .where(and(inArray(files.id, fileIds), eq(files.userId, userId)));

    if (userFiles.length !== fileIds.length) {
      throw new AppError('Some files not found or unauthorized', 404);
    }

    // Get associated tasks
    const taskRecords = await db
      .select()
      .from(tasks)
      .where(inArray(tasks.fileId, fileIds));

    res.status(202).json({
      success: true,
      message: `AI processing started for ${taskRecords.length} file(s)`,
      taskIds: taskRecords.map((t) => t.id),
    });
  })
);

// Index files for search (placeholder)
router.post(
  '/index',
  authenticate,
  asyncHandler(async (req: AuthRequest, res) => {
    const { fileIds } = req.body;
    const userId = req.user!.id;

    if (!fileIds || !Array.isArray(fileIds) || fileIds.length === 0) {
      throw new AppError('File IDs are required', 400);
    }

    // Verify files belong to user
    const userFiles = await db
      .select()
      .from(files)
      .where(and(inArray(files.id, fileIds), eq(files.userId, userId)));

    if (userFiles.length !== fileIds.length) {
      throw new AppError('Some files not found or unauthorized', 404);
    }

    // TODO: Implement embedding generation and indexing

    res.status(202).json({
      success: true,
      message: `Indexing started for ${userFiles.length} file(s)`,
    });
  })
);

// Get AI description for file
router.get(
  '/describe/:fileId',
  authenticate,
  asyncHandler(async (req: AuthRequest, res) => {
    const { fileId } = req.params;
    const userId = req.user!.id;

    const results = await db
      .select({
        file: files,
        task: tasks,
      })
      .from(files)
      .leftJoin(tasks, eq(files.id, tasks.fileId))
      .where(and(eq(files.id, fileId), eq(files.userId, userId)))
      .limit(1);

    if (results.length === 0) {
      throw new AppError('File not found', 404);
    }

    const { file, task } = results[0];

    if (!task || !task.aiDescription) {
      throw new AppError('AI description not available. File may not be processed yet.', 404);
    }

    res.json({
      success: true,
      description: {
        fileId: file.id,
        fileName: file.originalName,
        summary: task.aiSummary,
        description: task.aiDescription,
        keywords: task.metadata?.keywords || [],
        metadata: task.metadata,
      },
    });
  })
);

export default router;
