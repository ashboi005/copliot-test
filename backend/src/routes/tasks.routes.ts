import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { asyncHandler, AppError } from '../middleware/error';
import { db } from '../config/database';
import { tasks, files } from '../db/schema';
import { eq, and, desc, sql } from 'drizzle-orm';

const router = Router();

// Get all tasks for user
router.get(
  '/',
  authenticate,
  asyncHandler(async (req: AuthRequest, res) => {
    const userId = req.user!.id;
    const { status, page = '1', limit = '50' } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const offset = (pageNum - 1) * limitNum;

    // Build query
    let queryConditions = eq(tasks.userId, userId);
    
    if (status) {
      queryConditions = and(queryConditions, eq(tasks.status, status as any))!;
    }

    const results = await db
      .select({
        task: tasks,
        file: files,
      })
      .from(tasks)
      .leftJoin(files, eq(tasks.fileId, files.id))
      .where(queryConditions)
      .orderBy(desc(tasks.updatedAt))
      .limit(limitNum)
      .offset(offset);

    // Get summary counts
    const summaryResults = await db
      .select({
        status: tasks.status,
        count: sql<number>`count(*)`,
      })
      .from(tasks)
      .where(eq(tasks.userId, userId))
      .groupBy(tasks.status);

    const summary = {
      total: 0,
      pending: 0,
      processing: 0,
      completed: 0,
      failed: 0,
    };

    summaryResults.forEach((row) => {
      summary[row.status] = Number(row.count);
      summary.total += Number(row.count);
    });

    const formattedTasks = results.map((r) => ({
      ...r.task,
      file: r.file
        ? {
            id: r.file.id,
            originalName: r.file.originalName,
            type: r.file.type,
            thumbnailUrl: r.file.thumbnailUrl,
          }
        : null,
    }));

    res.json({
      success: true,
      tasks: formattedTasks,
      summary,
    });
  })
);

// Get task status (for polling)
router.get(
  '/status',
  authenticate,
  asyncHandler(async (req: AuthRequest, res) => {
    const userId = req.user!.id;

    const results = await db
      .select({
        task: tasks,
        file: files,
      })
      .from(tasks)
      .leftJoin(files, eq(tasks.fileId, files.id))
      .where(eq(tasks.userId, userId))
      .orderBy(desc(tasks.updatedAt));

    const taskStatuses = results.map((r) => ({
      id: r.task.id,
      fileId: r.task.fileId,
      fileName: r.file?.originalName || 'Unknown',
      status: r.task.status,
      progress: r.task.status === 'completed' ? 100 : r.task.status === 'processing' ? 50 : 0,
      updatedAt: r.task.updatedAt,
    }));

    res.json({
      success: true,
      tasks: taskStatuses,
      timestamp: new Date().toISOString(),
    });
  })
);

// Get single task
router.get(
  '/:id',
  authenticate,
  asyncHandler(async (req: AuthRequest, res) => {
    const { id } = req.params;
    const userId = req.user!.id;

    const [task] = await db
      .select()
      .from(tasks)
      .where(and(eq(tasks.id, id), eq(tasks.userId, userId)))
      .limit(1);

    if (!task) {
      throw new AppError('Task not found', 404);
    }

    res.json({
      success: true,
      task,
    });
  })
);

export default router;
