export interface User {
  id: string;
  email: string;
  provider: 'google' | 'microsoft';
  name?: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface File {
  id: string;
  userId: string;
  filename: string;
  originalName: string;
  type: FileType;
  mimeType?: string;
  size?: number;
  storageUrl?: string;
  signedUrl?: string;
  thumbnailUrl?: string;
  urlContent?: string;
  aiProcessed: boolean;
  createdAt: string;
  updatedAt: string;
  task?: Task;
}

export interface Task {
  id: string;
  fileId: string;
  userId: string;
  status: TaskStatus;
  aiDescription?: string;
  aiSummary?: string;
  metadata?: TaskMetadata;
  errorMessage?: string;
  processingStartedAt?: string;
  processingCompletedAt?: string;
  createdAt: string;
  updatedAt: string;
  file?: Partial<File>;
}

export interface TaskMetadata {
  pageCount?: number;
  wordCount?: number;
  duration?: number;
  dimensions?: { width: number; height: number };
  keywords?: string[];
  entities?: string[];
}

export type TaskStatus = 'pending' | 'processing' | 'completed' | 'failed';
export type FileType = 'pdf' | 'docx' | 'pptx' | 'xlsx' | 'image' | 'video' | 'url';

export interface TaskStatusResponse {
  id: string;
  fileId: string;
  fileName: string;
  status: TaskStatus;
  progress: number;
  updatedAt: string;
}
