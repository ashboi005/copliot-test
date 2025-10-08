# ⚡ Quick Reference Card

## 🚀 Quick Start Commands

### First Time Setup
```powershell
# Backend
cd backend
bun install
copy .env.example .env
# Edit .env with your credentials
bun run db:generate
bun run db:push

# Frontend  
cd frontend
npm install
copy .env.local.example .env.local
# Edit .env.local with Supabase keys
```

### Development
```powershell
# Terminal 1 - Backend
cd backend
bun run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

## 🔑 Required API Keys

| Service | Where to Get | What You Need |
|---------|-------------|---------------|
| **Supabase** | [supabase.com](https://supabase.com) | URL, Anon Key, Service Role Key |
| **OpenAI** | [platform.openai.com](https://platform.openai.com) | API Key (sk-...) |
| **AWS S3** | [aws.amazon.com](https://aws.amazon.com/s3) | Access Key ID, Secret Access Key |
| **Google OAuth** | [console.cloud.google.com](https://console.cloud.google.com) | Configured in Supabase |

## 📁 Important Files

| File | Purpose |
|------|---------|
| `backend/.env` | Backend configuration (secrets) |
| `frontend/.env.local` | Frontend configuration |
| `backend/src/db/schema.ts` | Database structure |
| `backend/src/index.ts` | Backend entry point |
| `frontend/app/page.tsx` | Landing page |

## 🌐 Default URLs

- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:3001
- **API**: http://localhost:3001/api
- **Health Check**: http://localhost:3001/health

## 📊 Database Schema

### Users Table
- `id` (UUID)
- `email` (string, unique)
- `provider` (google/microsoft)
- `supabaseId` (string, unique)

### Files Table
- `id` (UUID)
- `userId` (FK → users)
- `filename`, `originalName`
- `type` (pdf/docx/pptx/xlsx/image/video/url)
- `storageUrl`
- `aiProcessed` (boolean)

### Tasks Table
- `id` (UUID)
- `fileId` (FK → files)
- `userId` (FK → users)
- `status` (pending/processing/completed/failed)
- `aiDescription`, `aiSummary`
- `metadata` (JSON)

## 🔌 Key API Endpoints

### Auth
```
POST   /api/auth/verify
GET    /api/auth/me
POST   /api/auth/logout
```

### Upload
```
POST   /api/upload          (multipart/form-data)
POST   /api/upload/url      (JSON: {url})
```

### Files
```
GET    /api/files           (list all)
GET    /api/files/:id       (single file)
DELETE /api/files/:id       (delete)
```

### Tasks
```
GET    /api/tasks           (list all tasks)
GET    /api/tasks/status    (for polling)
GET    /api/tasks/:id       (single task)
```

### AI
```
POST   /api/ai/prefill      (trigger processing)
GET    /api/ai/describe/:id (get AI description)
```

## 🎨 Tech Stack Cheat Sheet

| Component | Technology | Why? |
|-----------|-----------|------|
| **Frontend** | Next.js 14 | React with SSR, App Router |
| **UI** | Tailwind + shadcn/ui | Fast styling + beautiful components |
| **Backend** | Bun + Express | 3x faster than Node.js |
| **Database** | PostgreSQL + Drizzle | Type-safe ORM |
| **Auth** | Supabase | OAuth + JWT handling |
| **Storage** | AWS S3 | Scalable file storage |
| **AI** | OpenAI GPT-4 | Document processing |

## 🐛 Troubleshooting Quick Fixes

### Backend Won't Start
```powershell
# Check if port is in use
netstat -ano | findstr :3001

# Kill process if needed
taskkill /PID <process_id> /F

# Verify database connection
cd backend
bun run db:studio
```

### Frontend Won't Start
```powershell
# Clear Next.js cache
cd frontend
Remove-Item -Recurse -Force .next

# Reinstall dependencies
Remove-Item -Recurse -Force node_modules
npm install
```

### Database Issues
```powershell
# Regenerate migrations
cd backend
bun run db:generate

# Push to database
bun run db:push

# Reset database (⚠️ deletes data)
# Drop all tables manually, then:
bun run db:push
```

### File Upload Fails
```powershell
# Create uploads directory
cd backend
mkdir uploads

# Check S3 credentials in .env
# Verify AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY
```

## 📦 Package Scripts

### Backend (`backend/package.json`)
```json
{
  "dev": "Start with watch mode",
  "build": "Build for production",
  "start": "Run production build",
  "db:generate": "Generate migrations",
  "db:push": "Apply schema to database",
  "db:studio": "Open Drizzle Studio"
}
```

### Frontend (`frontend/package.json`)
```json
{
  "dev": "Start dev server",
  "build": "Build for production",
  "start": "Run production build",
  "lint": "Run ESLint"
}
```

## 🔐 Environment Variables Template

### Backend `.env`
```bash
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=eyJxxx...
SUPABASE_SERVICE_ROLE_KEY=eyJxxx...

DATABASE_URL=postgresql://user:pass@host:5432/db

AWS_ACCESS_KEY_ID=AKIAxxxx
AWS_SECRET_ACCESS_KEY=xxxx
AWS_REGION=us-east-1
AWS_S3_BUCKET=onboarding-files

OPENAI_API_KEY=sk-xxxx

MAX_FILE_SIZE=52428800
UPLOAD_DIR=./uploads
```

### Frontend `.env.local`
```bash
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx...
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

## 🎯 File Type Support

| Type | Extensions | Processing |
|------|-----------|-----------|
| **PDF** | .pdf | Text extraction → GPT-4 |
| **Word** | .docx, .doc | Text extraction → GPT-4 |
| **PowerPoint** | .pptx, .ppt | Text extraction → GPT-4 |
| **Excel** | .xlsx, .xls | Data extraction → GPT-4 |
| **Images** | .jpg, .png, .gif, .webp | Vision API |
| **Videos** | .mp4, .mov, .avi, .webm | Frame extraction → Vision |
| **URLs** | Web links | Web scraping → GPT-4 |

## 📈 Performance Metrics

- **Max File Size**: 50MB per file
- **Concurrent Uploads**: 10 files max
- **API Rate Limit**: 100 req/min (standard endpoints)
- **AI Processing**: 5-30 seconds per file
- **Database Capacity**: Billions of rows

## 🎨 shadcn/ui Components to Install

```powershell
cd frontend

npx shadcn-ui@latest add button
npx shadcn-ui@latest add card
npx shadcn-ui@latest add progress
npx shadcn-ui@latest add dropdown-menu
npx shadcn-ui@latest add dialog
npx shadcn-ui@latest add toast
npx shadcn-ui@latest add avatar
npx shadcn-ui@latest add label
```

## 🚀 Deployment Checklist

- [ ] Set NODE_ENV=production
- [ ] Use production database
- [ ] Configure production CORS
- [ ] Set up proper domain
- [ ] Enable HTTPS
- [ ] Configure CDN for frontend
- [ ] Set up monitoring
- [ ] Configure backups
- [ ] Review security settings
- [ ] Test OAuth redirect URLs

## 📚 Documentation Files

| File | Description |
|------|-------------|
| `README.md` | Main documentation |
| `ARCHITECTURE.md` | System design |
| `API_CONTRACTS.md` | API documentation |
| `GETTING_STARTED.md` | Setup guide |
| `PROJECT_SUMMARY.md` | Complete overview |
| `QUICK_REFERENCE.md` | This file! |

## 💡 Pro Tips

1. **Use Drizzle Studio** to visualize your database:
   ```powershell
   cd backend
   bun run db:studio
   ```

2. **Test API with Thunder Client** (VS Code extension) or Postman

3. **Hot Reload**: Both frontend and backend support hot reload

4. **Type Safety**: TypeScript errors are your friend - fix them!

5. **Logs**: Check terminal outputs for detailed error messages

---

**Print this card and keep it handy! 📌**
