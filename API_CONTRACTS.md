# API Contracts Documentation

Base URL: `http://localhost:3001/api`

All authenticated endpoints require the `Authorization` header:
```
Authorization: Bearer <supabase_jwt_token>
```

## Authentication Endpoints

### POST /api/auth/verify
Verify Supabase JWT token and get/create user in database.

**Request:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (200):**
```json
{
  "success": true,
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@company.com",
    "provider": "google",
    "supabaseId": "auth0|123456",
    "name": "John Doe",
    "avatarUrl": "https://...",
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
}
```

**Error (401):**
```json
{
  "success": false,
  "error": "Invalid or expired token"
}
```

---

### GET /api/auth/me
Get current authenticated user details.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@company.com",
    "provider": "google",
    "name": "John Doe",
    "avatarUrl": "https://...",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

---

### POST /api/auth/logout
Logout user (optional, mainly handled client-side).

**Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## File Upload Endpoints

### POST /api/upload
Upload multiple files.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Request (FormData):**
```
files: [File, File, File]  // Multiple files
```

**Supported File Types:**
- PDF (.pdf)
- Word (.docx, .doc)
- PowerPoint (.pptx, .ppt)
- Excel (.xlsx, .xls)
- Images (.jpg, .jpeg, .png, .gif, .webp)
- Videos (.mp4, .mov, .avi, .webm)

**File Size Limit:** 50MB per file

**Response (200):**
```json
{
  "success": true,
  "files": [
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "filename": "document_abc123.pdf",
      "originalName": "Company Deck.pdf",
      "type": "pdf",
      "mimeType": "application/pdf",
      "size": 2048576,
      "storageUrl": "https://s3.amazonaws.com/bucket/...",
      "aiProcessed": false,
      "taskId": "770e8400-e29b-41d4-a716-446655440002",
      "taskStatus": "pending",
      "createdAt": "2024-01-15T10:35:00Z"
    }
  ],
  "message": "3 files uploaded successfully"
}
```

**Error (400):**
```json
{
  "success": false,
  "error": "No files provided"
}
```

**Error (413):**
```json
{
  "success": false,
  "error": "File size exceeds 50MB limit"
}
```

**Error (415):**
```json
{
  "success": false,
  "error": "Unsupported file type: .exe"
}
```

---

### POST /api/upload/url
Submit a URL for processing.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "url": "https://www.example.com/page"
}
```

**Response (200):**
```json
{
  "success": true,
  "file": {
    "id": "880e8400-e29b-41d4-a716-446655440003",
    "filename": "url_xyz789",
    "originalName": "https://www.example.com/page",
    "type": "url",
    "urlContent": null,
    "aiProcessed": false,
    "taskId": "990e8400-e29b-41d4-a716-446655440004",
    "taskStatus": "pending",
    "createdAt": "2024-01-15T10:40:00Z"
  }
}
```

**Error (400):**
```json
{
  "success": false,
  "error": "Invalid URL format"
}
```

---

## File Management Endpoints

### GET /api/files
Get all files for authenticated user.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 20)
- `type` (optional): Filter by file type (pdf, docx, image, etc.)
- `processed` (optional): Filter by AI processing status (true/false)

**Response (200):**
```json
{
  "success": true,
  "files": [
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "filename": "document_abc123.pdf",
      "originalName": "Company Deck.pdf",
      "type": "pdf",
      "mimeType": "application/pdf",
      "size": 2048576,
      "storageUrl": "https://s3.amazonaws.com/bucket/...",
      "thumbnailUrl": "https://s3.amazonaws.com/bucket/thumb_...",
      "aiProcessed": true,
      "createdAt": "2024-01-15T10:35:00Z",
      "task": {
        "id": "770e8400-e29b-41d4-a716-446655440002",
        "status": "completed",
        "aiDescription": "This is a comprehensive company pitch deck...",
        "aiSummary": "The document outlines the company's mission...",
        "metadata": {
          "pageCount": 15,
          "wordCount": 2500,
          "keywords": ["startup", "funding", "growth"]
        }
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "totalPages": 3
  }
}
```

---

### GET /api/files/:id
Get single file details with AI analysis.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "file": {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "filename": "document_abc123.pdf",
    "originalName": "Company Deck.pdf",
    "type": "pdf",
    "mimeType": "application/pdf",
    "size": 2048576,
    "storageUrl": "https://s3.amazonaws.com/bucket/...",
    "signedUrl": "https://s3.amazonaws.com/bucket/...?signature=...",
    "thumbnailUrl": "https://s3.amazonaws.com/bucket/thumb_...",
    "aiProcessed": true,
    "createdAt": "2024-01-15T10:35:00Z",
    "updatedAt": "2024-01-15T10:40:00Z",
    "task": {
      "id": "770e8400-e29b-41d4-a716-446655440002",
      "status": "completed",
      "aiDescription": "This is a comprehensive company pitch deck showcasing...",
      "aiSummary": "The document outlines the company's mission, vision, and growth strategy...",
      "metadata": {
        "pageCount": 15,
        "wordCount": 2500,
        "keywords": ["startup", "funding", "growth", "technology"],
        "entities": ["John Smith", "Acme Corp", "Silicon Valley"]
      },
      "processingStartedAt": "2024-01-15T10:35:10Z",
      "processingCompletedAt": "2024-01-15T10:36:45Z"
    }
  }
}
```

**Error (404):**
```json
{
  "success": false,
  "error": "File not found"
}
```

---

### DELETE /api/files/:id
Delete a file and associated task.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "File deleted successfully"
}
```

**Error (404):**
```json
{
  "success": false,
  "error": "File not found"
}
```

---

## Task Management Endpoints

### GET /api/tasks
Get all tasks for authenticated user.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `status` (optional): Filter by status (pending, processing, completed, failed)
- `page` (optional): Page number
- `limit` (optional): Items per page

**Response (200):**
```json
{
  "success": true,
  "tasks": [
    {
      "id": "770e8400-e29b-41d4-a716-446655440002",
      "fileId": "660e8400-e29b-41d4-a716-446655440001",
      "status": "completed",
      "aiDescription": "This is a comprehensive company pitch deck...",
      "aiSummary": "The document outlines...",
      "metadata": {
        "pageCount": 15,
        "wordCount": 2500
      },
      "createdAt": "2024-01-15T10:35:00Z",
      "updatedAt": "2024-01-15T10:36:45Z",
      "file": {
        "id": "660e8400-e29b-41d4-a716-446655440001",
        "originalName": "Company Deck.pdf",
        "type": "pdf",
        "thumbnailUrl": "https://..."
      }
    }
  ],
  "summary": {
    "total": 10,
    "pending": 2,
    "processing": 1,
    "completed": 6,
    "failed": 1
  }
}
```

---

### GET /api/tasks/status
Get real-time status of all tasks (for polling).

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "tasks": [
    {
      "id": "770e8400-e29b-41d4-a716-446655440002",
      "fileId": "660e8400-e29b-41d4-a716-446655440001",
      "fileName": "Company Deck.pdf",
      "status": "completed",
      "progress": 100,
      "updatedAt": "2024-01-15T10:36:45Z"
    },
    {
      "id": "880e8400-e29b-41d4-a716-446655440005",
      "fileId": "990e8400-e29b-41d4-a716-446655440006",
      "fileName": "Logo.png",
      "status": "processing",
      "progress": 50,
      "updatedAt": "2024-01-15T10:37:00Z"
    }
  ],
  "timestamp": "2024-01-15T10:37:05Z"
}
```

---

### GET /api/tasks/:id
Get single task details.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "task": {
    "id": "770e8400-e29b-41d4-a716-446655440002",
    "fileId": "660e8400-e29b-41d4-a716-446655440001",
    "userId": "550e8400-e29b-41d4-a716-446655440000",
    "status": "completed",
    "aiDescription": "This is a comprehensive company pitch deck...",
    "aiSummary": "The document outlines the company's mission...",
    "metadata": {
      "pageCount": 15,
      "wordCount": 2500,
      "keywords": ["startup", "funding"],
      "entities": ["John Smith"]
    },
    "processingStartedAt": "2024-01-15T10:35:10Z",
    "processingCompletedAt": "2024-01-15T10:36:45Z",
    "createdAt": "2024-01-15T10:35:00Z",
    "updatedAt": "2024-01-15T10:36:45Z"
  }
}
```

---

## AI Processing Endpoints

### POST /api/ai/prefill
Trigger AI processing for uploaded files (usually called automatically after upload).

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "fileIds": [
    "660e8400-e29b-41d4-a716-446655440001",
    "770e8400-e29b-41d4-a716-446655440002"
  ]
}
```

**Response (202 Accepted):**
```json
{
  "success": true,
  "message": "AI processing started for 2 files",
  "taskIds": [
    "770e8400-e29b-41d4-a716-446655440002",
    "880e8400-e29b-41d4-a716-446655440003"
  ]
}
```

**Note:** Processing happens asynchronously. Use `/api/tasks/status` to monitor progress.

---

### POST /api/ai/index
Generate embeddings and index files for semantic search.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "fileIds": [
    "660e8400-e29b-41d4-a716-446655440001"
  ]
}
```

**Response (202 Accepted):**
```json
{
  "success": true,
  "message": "Indexing started for 1 file"
}
```

---

### GET /api/ai/describe/:fileId
Get AI-generated description for a specific file.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "description": {
    "fileId": "660e8400-e29b-41d4-a716-446655440001",
    "fileName": "Company Deck.pdf",
    "summary": "This is a comprehensive pitch deck for a tech startup...",
    "description": "The document contains 15 slides covering the company overview...",
    "keywords": ["startup", "technology", "funding", "growth"],
    "entities": ["John Smith", "CEO", "Acme Corp"],
    "sentiment": "positive",
    "confidence": 0.95,
    "metadata": {
      "pageCount": 15,
      "wordCount": 2500
    }
  }
}
```

**Error (404):**
```json
{
  "success": false,
  "error": "AI description not available. File may not be processed yet."
}
```

---

## Error Responses

All endpoints follow a consistent error format:

### 400 Bad Request
```json
{
  "success": false,
  "error": "Validation error",
  "details": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "error": "Unauthorized. Please login."
}
```

### 403 Forbidden
```json
{
  "success": false,
  "error": "You don't have permission to access this resource"
}
```

### 404 Not Found
```json
{
  "success": false,
  "error": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "error": "Internal server error",
  "message": "An unexpected error occurred"
}
```

---

## Rate Limiting

- **Upload endpoints**: 10 requests per minute per user
- **AI processing**: 5 requests per minute per user
- **Other endpoints**: 100 requests per minute per user

Rate limit headers are included in responses:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1642249200
```

---

## WebSocket Support (Optional Enhancement)

For real-time task status updates:

**Connection:**
```javascript
const ws = new WebSocket('ws://localhost:3001/ws?token=<jwt_token>');
```

**Events:**

**Task Updated:**
```json
{
  "event": "task:updated",
  "data": {
    "taskId": "770e8400-e29b-41d4-a716-446655440002",
    "status": "processing",
    "progress": 50
  }
}
```

**Task Completed:**
```json
{
  "event": "task:completed",
  "data": {
    "taskId": "770e8400-e29b-41d4-a716-446655440002",
    "status": "completed",
    "aiDescription": "...",
    "aiSummary": "..."
  }
}
```

**Task Failed:**
```json
{
  "event": "task:failed",
  "data": {
    "taskId": "770e8400-e29b-41d4-a716-446655440002",
    "status": "failed",
    "errorMessage": "Failed to process PDF"
  }
}
```
