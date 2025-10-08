import { pgTable, uuid, varchar, text, timestamp, bigint, boolean, pgEnum, jsonb } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Enums
export const providerEnum = pgEnum('provider', ['google', 'microsoft']);
export const fileTypeEnum = pgEnum('file_type', ['pdf', 'docx', 'pptx', 'xlsx', 'image', 'video', 'url']);
export const taskStatusEnum = pgEnum('task_status', ['pending', 'processing', 'completed', 'failed']);

// Users table
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  provider: providerEnum('provider').notNull(),
  supabaseId: varchar('supabase_id', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 255 }),
  avatarUrl: text('avatar_url'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Files table
export const files = pgTable('files', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  filename: varchar('filename', { length: 255 }).notNull(),
  originalName: varchar('original_name', { length: 255 }).notNull(),
  type: fileTypeEnum('type').notNull(),
  mimeType: varchar('mime_type', { length: 100 }),
  size: bigint('size', { mode: 'number' }),
  storageUrl: text('storage_url'),
  urlContent: text('url_content'),
  aiProcessed: boolean('ai_processed').notNull().default(false),
  thumbnailUrl: text('thumbnail_url'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Tasks table
export const tasks = pgTable('tasks', {
  id: uuid('id').primaryKey().defaultRandom(),
  fileId: uuid('file_id').notNull().references(() => files.id, { onDelete: 'cascade' }),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  status: taskStatusEnum('status').notNull().default('pending'),
  aiDescription: text('ai_description'),
  aiSummary: text('ai_summary'),
  metadata: jsonb('metadata').$type<{
    pageCount?: number;
    wordCount?: number;
    duration?: number;
    dimensions?: { width: number; height: number };
    extractedText?: string;
    keywords?: string[];
    entities?: string[];
  }>(),
  errorMessage: text('error_message'),
  processingStartedAt: timestamp('processing_started_at'),
  processingCompletedAt: timestamp('processing_completed_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  files: many(files),
  tasks: many(tasks),
}));

export const filesRelations = relations(files, ({ one, many }) => ({
  user: one(users, {
    fields: [files.userId],
    references: [users.id],
  }),
  task: one(tasks, {
    fields: [files.id],
    references: [tasks.fileId],
  }),
}));

export const tasksRelations = relations(tasks, ({ one }) => ({
  file: one(files, {
    fields: [tasks.fileId],
    references: [files.id],
  }),
  user: one(users, {
    fields: [tasks.userId],
    references: [users.id],
  }),
}));

// Type exports
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type File = typeof files.$inferSelect;
export type NewFile = typeof files.$inferInsert;

export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;

export type TaskStatus = 'pending' | 'processing' | 'completed' | 'failed';
export type FileType = 'pdf' | 'docx' | 'pptx' | 'xlsx' | 'image' | 'video' | 'url';
export type Provider = 'google' | 'microsoft';
