# OnboardAI - AI-Powered Document Onboarding System

A complete full-stack application for intelligent document processing and onboarding. Upload documents, images, videos, or URLs, and let AI automatically extract insights, generate summaries, and organize everything for you.

![Tech Stack](https://img.shields.io/badge/Next.js-14-black)
![Tech Stack](https://img.shields.io/badge/Bun-1.0-orange)
![Tech Stack](https://img.shields.io/badge/PostgreSQL-16-blue)
![Tech Stack](https://img.shields.io/badge/OpenAI-GPT--4-green)

## 🌟 Features

- **🔐 Secure Authentication**: Google OAuth via Supabase (optional business email restriction)
- **📁 Multi-Format Support**: PDF, DOCX, PPTX, XLSX, Images, Videos, URLs
- **🤖 AI Processing**: Automatic text extraction, summarization, and metadata generation
- **📊 Real-Time Status**: Color-coded task list with progress tracking
- **☁️ Cloud Storage**: S3 integration for scalable file storage
- **🎨 Modern UI**: Beautiful interface with Tailwind CSS, shadcn/ui, and Framer Motion
- **⚡ Fast Performance**: Bun runtime for blazing-fast backend execution

## 🏗️ Architecture

```
┌─────────────────────┐
│   Next.js Frontend  │
│   (Port 3000)       │
└──────────┬──────────┘
           │
           │ REST API
           ▼
┌─────────────────────┐
│   Bun + Express     │
│   Backend           │
│   (Port 3001)       │
└──────────┬──────────┘
           │
     ┌─────┼─────┬──────────┐
     │     │     │          │
     ▼     ▼     ▼          ▼
  ┌────┐ ┌───┐ ┌───┐   ┌────────┐
  │ DB │ │S3 │ │AI │   │Supabase│
  └────┘ └───┘ └───┘   └────────┘
```

## 📋 Prerequisites

- **Node.js** 18+ or **Bun** 1.0+
- **PostgreSQL** 14+
- **Supabase** account (for authentication)
- **OpenAI** API key (for AI features)
- **AWS** account (for S3 storage, optional for local dev)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd copilot-test
```

### 2. Setup Backend

```bash
cd backend

# Install Bun (if not already installed)
# Windows (PowerShell):
irm bun.sh/install.ps1 | iex

# Install dependencies
bun install

# Copy environment variables
copy .env.example .env

# Edit .env with your actual credentials
notepad .env

# Generate database migrations
bun run db:generate

# Run migrations
bun run db:push

# Start development server
bun run dev
```

The backend will run on `http://localhost:3001`

### 3. Setup Frontend

```bash
cd frontend

# Install dependencies
npm install
# or
bun install

# Copy environment variables
copy .env.local.example .env.local

# Edit .env.local with your Supabase credentials
notepad .env.local

# Start development server
npm run dev
# or
bun run dev
```

The frontend will run on `http://localhost:3000`

## ⚙️ Configuration

### Backend Configuration (`.env`)

```env
# Server
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/onboarding_db

# AWS S3
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_REGION=us-east-1
AWS_S3_BUCKET=onboarding-files

# OpenAI
OPENAI_API_KEY=sk-your-api-key

# File Upload
MAX_FILE_SIZE=52428800  # 50MB
UPLOAD_DIR=./uploads
```

### Frontend Configuration (`.env.local`)

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

## 🔑 Setting Up Supabase Authentication

1. **Create a Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - Create a new project
   - Note your project URL and anon key

2. **Enable Google OAuth**
   - Go to Authentication → Providers
   - Enable Google provider
   - Add your Google OAuth credentials
   - Set redirect URL: `http://localhost:3000/callback` (for development)

3. **Configure OAuth in Google Cloud Console**
   - Go to [Google Cloud Console](https://console.cloud.google.com)
   - Create OAuth 2.0 Client ID
   - Add authorized redirect URIs from Supabase

4. **Optional: Business Email Restriction**
   - In backend, the `requireBusinessEmail` middleware is available
   - Uncomment in routes to restrict personal email domains

## 📦 Database Setup

### Using Supabase (Recommended)

```bash
# Your DATABASE_URL should point to Supabase PostgreSQL
DATABASE_URL=postgresql://postgres:password@db.xxxxx.supabase.co:5432/postgres
```

### Using Local PostgreSQL

```bash
# Install PostgreSQL
# Create database
createdb onboarding_db

# Update DATABASE_URL in .env
DATABASE_URL=postgresql://localhost:5432/onboarding_db

# Run migrations
cd backend
bun run db:push
```

## 🗂️ Project Structure

```
copilot-test/
├── frontend/                 # Next.js 14 frontend
│   ├── app/                 # App router pages
│   │   ├── (auth)/         # Auth pages
│   │   │   └── login/
│   │   ├── (dashboard)/    # Protected pages
│   │   │   ├── onboarding/
│   │   │   └── dashboard/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/          # React components
│   │   ├── ui/             # shadcn/ui components
│   │   ├── auth/
│   │   ├── onboarding/
│   │   └── dashboard/
│   ├── lib/                # Utilities
│   │   ├── supabase/
│   │   └── api-client.ts
│   ├── types/              # TypeScript types
│   └── package.json
│
├── backend/                 # Bun + Express backend
│   ├── src/
│   │   ├── config/         # Configuration
│   │   │   ├── database.ts
│   │   │   ├── supabase.ts
│   │   │   ├── s3.ts
│   │   │   └── openai.ts
│   │   ├── db/             # Database
│   │   │   ├── schema.ts   # Drizzle schema
│   │   │   └── migrations/
│   │   ├── middleware/     # Express middleware
│   │   │   ├── auth.ts
│   │   │   ├── error.ts
│   │   │   └── upload.ts
│   │   ├── routes/         # API routes
│   │   │   ├── auth.routes.ts
│   │   │   ├── upload.routes.ts
│   │   │   ├── files.routes.ts
│   │   │   ├── tasks.routes.ts
│   │   │   └── ai.routes.ts
│   │   ├── services/       # Business logic
│   │   │   ├── ai.service.ts
│   │   │   ├── s3.service.ts
│   │   │   └── file.service.ts
│   │   └── index.ts        # Entry point
│   ├── uploads/            # Temporary uploads
│   ├── drizzle.config.ts
│   ├── tsconfig.json
│   └── package.json
│
├── ARCHITECTURE.md          # System architecture
├── API_CONTRACTS.md         # API documentation
└── README.md               # This file
```

## 🎯 User Flow

1. **Landing Page** → User sees overview
2. **Sign In** → Google OAuth via Supabase
3. **Onboarding** → Upload files or paste URLs
4. **AI Processing** → Backend automatically processes files
5. **Task List** → Real-time status updates (✅ Green = Complete, ⏳ Red = Pending)
6. **Dashboard** → View files with AI-generated descriptions

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/verify` - Verify Supabase token
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

### File Upload
- `POST /api/upload` - Upload files (multipart/form-data)
- `POST /api/upload/url` - Submit URL for processing

### Files
- `GET /api/files` - Get all user files
- `GET /api/files/:id` - Get single file
- `DELETE /api/files/:id` - Delete file

### Tasks
- `GET /api/tasks` - Get all tasks
- `GET /api/tasks/status` - Get task status (for polling)
- `GET /api/tasks/:id` - Get single task

### AI
- `POST /api/ai/prefill` - Trigger AI processing
- `POST /api/ai/index` - Index files for search
- `GET /api/ai/describe/:fileId` - Get AI description

See [API_CONTRACTS.md](./API_CONTRACTS.md) for detailed documentation.

## 🧪 Testing

```bash
# Backend tests
cd backend
bun test

# Frontend tests
cd frontend
npm test
```

## 📚 Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first CSS
- **shadcn/ui** - UI component library
- **Framer Motion** - Animations
- **Supabase Auth** - Authentication
- **Axios** - HTTP client

### Backend
- **Bun** - Fast JavaScript runtime
- **Express.js** - Web framework
- **TypeScript** - Type safety
- **Drizzle ORM** - Database ORM
- **PostgreSQL** - Database
- **Supabase** - Auth provider
- **AWS S3** - File storage
- **OpenAI** - AI processing
- **Multer** - File upload middleware

## 🔧 Development Scripts

### Backend
```bash
bun run dev          # Start dev server with watch mode
bun run build        # Build for production
bun run start        # Start production server
bun run db:generate  # Generate Drizzle migrations
bun run db:push      # Push schema to database
bun run db:studio    # Open Drizzle Studio
```

### Frontend
```bash
npm run dev          # Start dev server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

## 🚢 Deployment

### Frontend (Vercel)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd frontend
vercel

# Set environment variables in Vercel dashboard
```

### Backend (Railway/Fly.io)

**Railway:**
```bash
# Install Railway CLI
npm i -g @railway/cli

# Deploy
cd backend
railway login
railway init
railway up
```

**Fly.io:**
```bash
# Install Fly CLI
# Deploy
cd backend
fly launch
fly deploy
```

## 🐛 Troubleshooting

### Backend won't start
- Check if PORT 3001 is available
- Verify DATABASE_URL is correct
- Ensure PostgreSQL is running
- Check SUPABASE credentials

### Frontend can't connect to backend
- Verify NEXT_PUBLIC_API_URL is correct
- Check CORS settings in backend
- Ensure backend is running

### File uploads fail
- Check AWS S3 credentials
- Verify file size limits
- Check UPLOAD_DIR permissions

### AI processing doesn't work
- Verify OPENAI_API_KEY is valid
- Check API usage limits
- Review backend logs for errors

## 📝 License

MIT License - feel free to use this project for your own purposes.

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📞 Support

For issues and questions:
- Open an issue on GitHub
- Check existing documentation
- Review API contracts

## 🎉 Acknowledgments

- Next.js team for the amazing framework
- Supabase for auth and database
- OpenAI for AI capabilities
- shadcn for beautiful UI components

---

**Built with ❤️ using Next.js, Bun, and AI**
