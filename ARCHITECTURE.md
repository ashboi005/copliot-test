# System Architecture Overview

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT (Browser)                         │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │            Next.js 14 App Router Frontend               │   │
│  │  - TypeScript                                            │   │
│  │  - Tailwind CSS + shadcn/ui                             │   │
│  │  - Framer Motion animations                             │   │
│  │  - Supabase Auth Client                                 │   │
│  └─────────────────────────────────────────────────────────┘   │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           │ HTTPS/REST API
                           │
┌──────────────────────────▼──────────────────────────────────────┐
│                      BACKEND SERVER                              │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              Bun Runtime + Express.js                   │   │
│  │  - TypeScript                                            │   │
│  │  - JWT Authentication                                    │   │
│  │  - Supabase Auth Integration                            │   │
│  │  - File Upload Middleware (Multer)                      │   │
│  │  - CORS enabled                                          │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                   │
│  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────┐   │
│  │  Auth Service   │  │  File Service   │  │  AI Service  │   │
│  │  - OAuth flow   │  │  - Upload       │  │  - Prefill   │   │
│  │  - JWT tokens   │  │  - S3 storage   │  │  - Indexing  │   │
│  │  - Validation   │  │  - Validation   │  │  - OpenAI    │   │
│  └─────────────────┘  └─────────────────┘  └──────────────┘   │
└───────────────────┬───────────────────┬──────────────┬─────────┘
                    │                   │              │
                    │                   │              │
     ┌──────────────▼────────┐  ┌──────▼─────────┐   │
     │   PostgreSQL DB       │  │   AWS S3       │   │
     │   (Drizzle ORM)       │  │   (File Store) │   │
     │                       │  │                │   │
     │  - users table        │  │  - PDFs        │   │
     │  - files table        │  │  - Images      │   │
     │  - tasks table        │  │  - Videos      │   │
     └───────────────────────┘  └────────────────┘   │
                                                       │
                          ┌────────────────────────────▼─────┐
                          │       OpenAI API                 │
                          │  - GPT-4 for text extraction    │
                          │  - Embeddings for indexing      │
                          │  - Vision API for images        │
                          └──────────────────────────────────┘
```

## Component Architecture

### 1. Frontend Architecture (Next.js 14)

#### Directory Structure
```
frontend/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx           # Login page with OAuth
│   │   └── callback/
│   │       └── page.tsx           # OAuth callback handler
│   ├── (dashboard)/
│   │   ├── layout.tsx             # Protected layout
│   │   ├── onboarding/
│   │   │   └── page.tsx           # Main onboarding flow
│   │   ├── dashboard/
│   │   │   └── page.tsx           # Files dashboard
│   │   └── tasks/
│   │       └── page.tsx           # Task status view
│   ├── api/
│   │   └── auth/
│   │       └── [...nextauth]/
│   │           └── route.ts       # NextAuth config (optional)
│   ├── layout.tsx                 # Root layout
│   └── page.tsx                   # Landing page
├── components/
│   ├── ui/                        # shadcn/ui components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── progress.tsx
│   │   ├── dropdown.tsx
│   │   └── ...
│   ├── auth/
│   │   ├── login-form.tsx         # Google OAuth buttons
│   │   └── protected-route.tsx   # Auth wrapper
│   ├── onboarding/
│   │   ├── file-uploader.tsx     # Drag & drop upload
│   │   ├── url-input.tsx         # URL input form
│   │   ├── progress-tracker.tsx  # Animated progress
│   │   └── skip-button.tsx
│   ├── dashboard/
│   │   ├── file-grid.tsx         # File display grid
│   │   ├── file-card.tsx         # Individual file card
│   │   └── ai-description.tsx    # AI-generated content
│   └── tasks/
│       ├── task-list.tsx         # Todo list component
│       └── task-item.tsx         # Individual task
├── lib/
│   ├── supabase/
│   │   ├── client.ts             # Supabase browser client
│   │   └── server.ts             # Supabase server client
│   ├── api-client.ts             # Backend API wrapper
│   ├── auth.ts                   # Auth utilities
│   └── utils.ts                  # Helper functions
├── hooks/
│   ├── use-auth.ts               # Auth state hook
│   ├── use-upload.ts             # Upload hook
│   └── use-tasks.ts              # Task management
└── types/
    ├── user.ts
    ├── file.ts
    └── task.ts
```

#### Key Features
- **App Router**: Server components by default, client components when needed
- **Authentication**: Supabase Auth with Google OAuth
- **File Upload**: Multi-file drag & drop with preview
- **Real-time Updates**: WebSocket or polling for task status
- **Animations**: Framer Motion for smooth transitions
- **Responsive**: Mobile-first design with Tailwind

### 2. Backend Architecture (Bun + Express)

#### Directory Structure
```
backend/
├── src/
│   ├── config/
│   │   ├── database.ts           # Drizzle config
│   │   ├── supabase.ts           # Supabase admin client
│   │   ├── s3.ts                 # AWS S3 config
│   │   └── openai.ts             # OpenAI config
│   ├── db/
│   │   ├── schema.ts             # Drizzle schema
│   │   ├── migrations/           # SQL migrations
│   │   └── seed.ts               # Sample data
│   ├── middleware/
│   │   ├── auth.ts               # JWT verification
│   │   ├── error.ts              # Error handling
│   │   ├── upload.ts             # File upload (Multer)
│   │   └── validation.ts         # Request validation
│   ├── routes/
│   │   ├── auth.routes.ts        # /api/auth/*
│   │   ├── upload.routes.ts      # /api/upload
│   │   ├── files.routes.ts       # /api/files
│   │   ├── tasks.routes.ts       # /api/tasks
│   │   └── ai.routes.ts          # /api/ai/*
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── upload.controller.ts
│   │   ├── files.controller.ts
│   │   ├── tasks.controller.ts
│   │   └── ai.controller.ts
│   ├── services/
│   │   ├── auth.service.ts       # Authentication logic
│   │   ├── file.service.ts       # File operations
│   │   ├── s3.service.ts         # S3 upload/download
│   │   ├── ai.service.ts         # OpenAI integration
│   │   └── task.service.ts       # Task management
│   ├── types/
│   │   ├── express.d.ts          # Express extensions
│   │   └── index.ts
│   ├── utils/
│   │   ├── jwt.ts                # JWT helpers
│   │   ├── validators.ts         # Input validation
│   │   └── logger.ts             # Logging
│   └── index.ts                  # App entry point
├── uploads/                      # Temp upload directory
├── package.json
├── tsconfig.json
└── drizzle.config.ts
```

#### Key Features
- **Bun Runtime**: Fast JavaScript runtime
- **Express.js**: RESTful API framework
- **Supabase Auth**: OAuth and JWT verification
- **Drizzle ORM**: Type-safe database operations
- **S3 Storage**: Scalable file storage
- **OpenAI Integration**: AI processing for files
- **Error Handling**: Centralized error middleware
- **Validation**: Input validation with Zod

### 3. Database Schema (Drizzle + PostgreSQL)

#### Tables

**users**
```typescript
{
  id: uuid (PK)
  email: varchar(255) UNIQUE
  provider: varchar(50)  // 'google' or 'microsoft'
  supabaseId: varchar(255) UNIQUE
  createdAt: timestamp
  updatedAt: timestamp
}
```

**files**
```typescript
{
  id: uuid (PK)
  userId: uuid (FK -> users.id)
  filename: varchar(255)
  originalName: varchar(255)
  type: varchar(100)  // 'pdf', 'docx', 'pptx', 'image', 'video', 'url'
  mimeType: varchar(100)
  size: bigint  // in bytes
  storageUrl: text  // S3 URL or local path
  urlContent: text  // For URL type
  aiProcessed: boolean (default: false)
  createdAt: timestamp
  updatedAt: timestamp
}
```

**tasks**
```typescript
{
  id: uuid (PK)
  fileId: uuid (FK -> files.id)
  userId: uuid (FK -> users.id)
  status: enum('pending', 'processing', 'completed', 'failed')
  aiDescription: text
  aiSummary: text
  metadata: jsonb  // Flexible metadata storage
  errorMessage: text
  createdAt: timestamp
  updatedAt: timestamp
}
```

#### Relationships
- `files.userId` → `users.id` (Many-to-One)
- `tasks.fileId` → `files.id` (One-to-One)
- `tasks.userId` → `users.id` (Many-to-One)

### 4. Authentication Flow (Supabase)

```
1. User clicks "Sign in with Google"
   ↓
2. Frontend redirects to Supabase Auth URL
   ↓
3. User authenticates with Google
   ↓
4. Google redirects to Supabase callback
   ↓
5. Supabase redirects to app callback with auth code
   ↓
6. Frontend exchanges code for session
   ↓
7. Frontend sends Supabase JWT to backend
   ↓
8. Backend verifies JWT with Supabase
   ↓
9. Backend creates/updates user in DB
   ↓
10. Backend returns custom JWT (optional) or uses Supabase JWT
    ↓
11. Frontend stores token and redirects to onboarding
```

### 5. File Upload & Processing Flow

```
1. User uploads files (drag & drop or browse)
   ↓
2. Frontend validates file types and sizes
   ↓
3. POST /api/upload with multipart/form-data
   ↓
4. Backend receives files via Multer middleware
   ↓
5. Backend validates files
   ↓
6. Backend uploads to S3 (parallel uploads)
   ↓
7. Backend creates file records in DB
   ↓
8. Backend creates task records (status: pending)
   ↓
9. Backend returns file IDs and task IDs
   ↓
10. Backend triggers async AI processing
    ↓
11. AI Service processes each file:
    - PDF/DOCX: Extract text → Summarize
    - Images: Vision API → Describe
    - Videos: Extract frames → Analyze
    - URLs: Scrape → Summarize
    ↓
12. Update task status: processing → completed/failed
    ↓
13. Frontend polls /api/tasks/status or WebSocket for updates
    ↓
14. UI updates todo list with ✅ or ⏳
```

### 6. AI Processing Details

#### Supported File Types & Processing

| File Type | Processing Method | AI API Used |
|-----------|------------------|-------------|
| PDF | Extract text with pdf-parse | GPT-4 for summarization |
| DOCX | Extract text with mammoth | GPT-4 for summarization |
| PPTX | Extract text with pptx-parser | GPT-4 for summarization |
| XLSX | Extract data with xlsx | GPT-4 for data description |
| Images (JPG, PNG) | Read buffer | GPT-4 Vision API |
| Videos (MP4, MOV) | Extract frames with ffmpeg | GPT-4 Vision API |
| URLs | Scrape with Cheerio/Puppeteer | GPT-4 for summarization |

#### AI Service Endpoints

- **POST /api/ai/prefill**: Extract content from uploaded files
- **POST /api/ai/index**: Generate embeddings for semantic search
- **GET /api/ai/describe/:fileId**: Get AI description for a file

### 7. API Endpoints Summary

#### Authentication
- `POST /api/auth/verify` - Verify Supabase JWT
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

#### File Upload
- `POST /api/upload` - Upload multiple files
- `POST /api/upload/url` - Submit URL for processing

#### Files
- `GET /api/files` - Get all files for user
- `GET /api/files/:id` - Get single file details
- `DELETE /api/files/:id` - Delete file

#### Tasks
- `GET /api/tasks` - Get all tasks for user
- `GET /api/tasks/status` - Get real-time status
- `GET /api/tasks/:id` - Get single task

#### AI Processing
- `POST /api/ai/prefill` - Process files with AI
- `POST /api/ai/index` - Index files for search
- `GET /api/ai/describe/:fileId` - Get AI description

### 8. Technology Stack

#### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Animations**: Framer Motion
- **Auth**: Supabase Auth Client
- **State Management**: React Context / Zustand
- **HTTP Client**: Fetch API / Axios

#### Backend
- **Runtime**: Bun
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM
- **Auth**: Supabase Admin SDK
- **File Upload**: Multer
- **File Storage**: AWS S3
- **AI**: OpenAI API (GPT-4, Vision, Embeddings)
- **Validation**: Zod
- **Logging**: Winston / Pino

#### DevOps
- **Containerization**: Docker
- **Hosting**: Vercel (Frontend), Railway/Fly.io (Backend)
- **Database**: Supabase PostgreSQL
- **Storage**: AWS S3
- **CI/CD**: GitHub Actions

### 9. Security Considerations

1. **Authentication**:
   - Supabase handles OAuth securely
   - JWT tokens with expiration
   - Refresh token rotation

2. **File Upload**:
   - File type validation (whitelist)
   - File size limits (50MB per file)
   - Virus scanning (optional: ClamAV)
   - Unique file names (UUID)

3. **API Security**:
   - CORS configuration
   - Rate limiting
   - Input validation
   - SQL injection prevention (Drizzle ORM)
   - XSS protection

4. **Data Privacy**:
   - User data isolation
   - S3 private buckets
   - Signed URLs for file access
   - GDPR compliance (data deletion)

### 10. Environment Variables

#### Frontend (.env.local)
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_API_URL=http://localhost:3001
```

#### Backend (.env)
```
# Server
PORT=3001
NODE_ENV=development

# Supabase
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/onboarding

# AWS S3
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_REGION=us-east-1
AWS_S3_BUCKET=onboarding-files

# OpenAI
OPENAI_API_KEY=

# JWT (optional if using Supabase only)
JWT_SECRET=
JWT_EXPIRES_IN=7d

# File Upload
MAX_FILE_SIZE=52428800  # 50MB in bytes
UPLOAD_DIR=./uploads
```

### 11. Deployment Architecture

```
┌─────────────────────────────────────────────────┐
│              Vercel (Frontend)                  │
│  - Next.js app                                  │
│  - Edge functions                               │
│  - CDN for static assets                        │
└────────────────────┬────────────────────────────┘
                     │
                     │ API Calls
                     │
┌────────────────────▼────────────────────────────┐
│         Railway/Fly.io (Backend)                │
│  - Bun + Express server                         │
│  - Auto-scaling                                 │
│  - Health checks                                │
└────┬──────────────────────────────────────┬─────┘
     │                                       │
     │                                       │
┌────▼───────────────────┐     ┌────────────▼─────┐
│  Supabase PostgreSQL   │     │     AWS S3       │
│  - Managed database    │     │  - File storage  │
│  - Auto backups        │     │  - CDN enabled   │
└────────────────────────┘     └──────────────────┘
```

This architecture provides:
- **Scalability**: Horizontal scaling for both frontend and backend
- **Reliability**: Managed services with high availability
- **Performance**: CDN for static assets, database connection pooling
- **Security**: Isolated environments, secure secrets management
- **Cost-effective**: Serverless/container-based pricing
