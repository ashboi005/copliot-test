# 🎯 All Commands Reference

## Initial Setup (First Time Only)

### Install Bun (Windows)
```powershell
irm bun.sh/install.ps1 | iex
```

### Clone and Navigate
```powershell
cd "C:\Users\Ashwath Soni\Desktop\Code\copilot-test"
```

### Backend Setup
```powershell
cd backend

# Install dependencies
bun install

# Create environment file
copy .env.example .env

# Edit with your credentials
notepad .env

# Generate database migrations
bun run db:generate

# Apply migrations to database
bun run db:push
```

### Frontend Setup
```powershell
cd frontend

# Install dependencies
npm install
# OR
bun install

# Create environment file
copy .env.local.example .env.local

# Edit with your Supabase keys
notepad .env.local
```

## Development (Daily Use)

### Start Backend Server
```powershell
cd backend
bun run dev
```
Server runs on: http://localhost:3001

### Start Frontend Server
```powershell
cd frontend
npm run dev
# OR
bun run dev
```
App runs on: http://localhost:3000

### Open Both Terminals
```powershell
# Terminal 1 - Backend
cd "C:\Users\Ashwath Soni\Desktop\Code\copilot-test\backend" ; bun run dev

# Terminal 2 - Frontend
cd "C:\Users\Ashwath Soni\Desktop\Code\copilot-test\frontend" ; npm run dev
```

## Database Commands

### View Database in GUI
```powershell
cd backend
bun run db:studio
```
Opens Drizzle Studio in browser

### Generate New Migration
```powershell
cd backend
bun run db:generate
```
Run after changing `schema.ts`

### Push Schema to Database
```powershell
cd backend
bun run db:push
```
Applies schema changes

### Reset Database (⚠️ Deletes All Data)
```powershell
cd backend
# Manually drop all tables in your DB, then:
bun run db:push
```

## Build Commands

### Build Backend for Production
```powershell
cd backend
bun run build
```

### Build Frontend for Production
```powershell
cd frontend
npm run build
```

### Start Production Servers
```powershell
# Backend
cd backend
bun run start

# Frontend
cd frontend
npm run start
```

## Testing & Quality

### Type Check Backend
```powershell
cd backend
bun run type-check
```

### Type Check Frontend
```powershell
cd frontend
npm run type-check
```

### Lint Frontend
```powershell
cd frontend
npm run lint
```

## Installing UI Components

### Install shadcn/ui Components
```powershell
cd frontend

# Install individual components
npx shadcn-ui@latest add button
npx shadcn-ui@latest add card
npx shadcn-ui@latest add progress
npx shadcn-ui@latest add dropdown-menu
npx shadcn-ui@latest add dialog
npx shadcn-ui@latest add toast
npx shadcn-ui@latest add avatar
npx shadcn-ui@latest add label
npx shadcn-ui@latest add input
npx shadcn-ui@latest add textarea
```

## Dependency Management

### Update Backend Dependencies
```powershell
cd backend
bun update
```

### Update Frontend Dependencies
```powershell
cd frontend
npm update
```

### Add New Backend Dependency
```powershell
cd backend
bun add <package-name>
```

### Add New Frontend Dependency
```powershell
cd frontend
npm install <package-name>
```

## Git Commands

### Initialize Git
```powershell
cd "C:\Users\Ashwath Soni\Desktop\Code\copilot-test"
git init
git add .
git commit -m "Initial commit: Complete onboarding app"
```

### Create GitHub Repository
```powershell
# Create repo on GitHub first, then:
git remote add origin https://github.com/yourusername/onboarding-app.git
git branch -M main
git push -u origin main
```

## Deployment Commands

### Deploy Backend to Railway
```powershell
# Install Railway CLI
npm install -g @railway/cli

cd backend
railway login
railway init
railway up
```

### Deploy Frontend to Vercel
```powershell
# Install Vercel CLI
npm i -g vercel

cd frontend
vercel login
vercel
```

## Debugging Commands

### Check Port Usage
```powershell
# Check if port 3001 is in use
netstat -ano | findstr :3001

# Check if port 3000 is in use
netstat -ano | findstr :3000
```

### Kill Process on Port
```powershell
# Find PID from above command, then:
taskkill /PID <process_id> /F
```

### Clear Next.js Cache
```powershell
cd frontend
Remove-Item -Recurse -Force .next
```

### Reinstall Dependencies
```powershell
# Backend
cd backend
Remove-Item -Recurse -Force node_modules
bun install

# Frontend
cd frontend
Remove-Item -Recurse -Force node_modules
npm install
```

## API Testing

### Test API with curl (PowerShell)
```powershell
# Health check
Invoke-RestMethod -Uri "http://localhost:3001/health"

# Test auth (replace TOKEN)
Invoke-RestMethod -Uri "http://localhost:3001/api/auth/me" -Headers @{"Authorization"="Bearer TOKEN"}

# Upload file (example)
$filePath = "C:\path\to\file.pdf"
$url = "http://localhost:3001/api/upload"
$token = "your-jwt-token"

$file = Get-Item $filePath
$multipartContent = [System.Net.Http.MultipartFormDataContent]::new()
$fileStream = [System.IO.File]::OpenRead($filePath)
$fileContent = [System.Net.Http.StreamContent]::new($fileStream)
$multipartContent.Add($fileContent, "files", $file.Name)

$client = [System.Net.Http.HttpClient]::new()
$client.DefaultRequestHeaders.Add("Authorization", "Bearer $token")
$response = $client.PostAsync($url, $multipartContent).Result
```

## Environment Setup

### Create Uploads Directory
```powershell
cd backend
mkdir uploads
```

### Set Environment Variables (Session)
```powershell
# Temporary (current session only)
$env:NODE_ENV="development"
$env:PORT="3001"
```

## Useful One-Liners

### Backend + Frontend in One Command
```powershell
# Requires PowerShell 7+
Start-Process pwsh -ArgumentList "-NoExit", "-Command", "cd backend; bun run dev"
Start-Process pwsh -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev"
```

### Quick Status Check
```powershell
# Check if services are running
Invoke-RestMethod -Uri "http://localhost:3001/health"
Invoke-RestMethod -Uri "http://localhost:3000"
```

### Generate New API Route
```powershell
cd backend
# Create new route file (manual)
New-Item -Path "src\routes\newroute.routes.ts" -ItemType File
notepad "src\routes\newroute.routes.ts"
```

## Quick Fixes

### Fix "Module not found"
```powershell
# Backend
cd backend
bun install

# Frontend
cd frontend
npm install
```

### Fix "Port already in use"
```powershell
# Find and kill process
netstat -ano | findstr :3001
taskkill /PID <pid> /F
```

### Fix "Cannot connect to database"
```powershell
# Check if DATABASE_URL is correct in .env
cd backend
notepad .env

# Test database connection
bun run db:push
```

### Fix "Supabase auth not working"
```powershell
# Verify Supabase keys in both .env files
cd backend
notepad .env

cd ..\frontend
notepad .env.local
```

## Monitoring & Logs

### View Backend Logs
```powershell
cd backend
bun run dev
# Logs appear in console
```

### View Frontend Logs
```powershell
cd frontend
npm run dev
# Logs appear in console
# Also check browser console (F12)
```

### Follow Database Logs
```powershell
# If using PostgreSQL locally
# Check PostgreSQL log location in your installation
```

## Backup & Restore

### Backup Database
```powershell
# Using pg_dump (if PostgreSQL)
pg_dump -U username -d onboarding_db > backup.sql
```

### Restore Database
```powershell
# Using psql
psql -U username -d onboarding_db < backup.sql
```

## Performance Testing

### Check Backend Response Time
```powershell
Measure-Command { Invoke-RestMethod -Uri "http://localhost:3001/health" }
```

### Load Test (requires apache-bench)
```powershell
ab -n 1000 -c 10 http://localhost:3001/health
```

---

## 📋 Common Workflows

### Starting Development
```powershell
# 1. Open two terminals
# 2. Terminal 1:
cd "C:\Users\Ashwath Soni\Desktop\Code\copilot-test\backend"
bun run dev

# 3. Terminal 2:
cd "C:\Users\Ashwath Soni\Desktop\Code\copilot-test\frontend"
npm run dev

# 4. Open browser: http://localhost:3000
```

### After Changing Database Schema
```powershell
cd backend
bun run db:generate
bun run db:push
# Restart backend server
```

### Adding New Dependencies
```powershell
# Backend
cd backend
bun add <package-name>

# Frontend
cd frontend
npm install <package-name>

# Restart respective server
```

### Deploying to Production
```powershell
# 1. Update environment variables for production
# 2. Build
cd backend
bun run build

cd ..\frontend
npm run build

# 3. Deploy (see deployment commands above)
```

---

**Bookmark this page for quick command access! 🔖**
