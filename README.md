# BullMQ Express TypeScript Application

A simple Express TypeScript application demonstrating how to use **BullMQ** with **Valkey/Redis** for job queuing, and **Bull Board** for queue monitoring.

## Features

- **Express TypeScript** server with modular architecture
- **BullMQ** for robust job queue management
- **Valkey/Redis** as the queue backend
- **Bull Board** for beautiful queue monitoring UI
- Task creation with automatic notifications
- Worker process for background job processing
- Retry logic and error handling
- Clean MVC-like structure (Routes → Controller → Service)

## Architecture

```
src/
├── config/
│   ├── redis.ts           # Redis/Valkey connection config
│   └── queue.ts           # BullMQ queue initialization
├── modules/
│   └── tasks/
│       ├── task.routes.ts     # API routes
│       ├── task.controller.ts # Request handlers
│       └── task.service.ts    # Business logic
├── workers/
│   └── task.worker.ts     # Background job processor
├── types/
│   └── task.types.ts      # TypeScript interfaces
└── index.ts               # Express server with Bull Board
```

## Prerequisites

- Node.js 18+
- Redis or Valkey running locally (or remote instance)

## Installation

```bash
# Install dependencies
npm install
```

## Setup

1. Copy the environment file:
```bash
cp .env.example .env
```

2. Update `.env` with your Redis/Valkey configuration:
```env
PORT=3000
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
```

3. Make sure Redis/Valkey is running:
```bash
# If using Docker
docker run -d -p 6379:6379 redis:latest

# Or using Valkey
docker run -d -p 6379:6379 valkey/valkey:latest
```

## Running the Application

You need to run **TWO** processes:

### Terminal 1: Start the Express Server
```bash
npm run dev
```

The server will start at `http://localhost:3000`

### Terminal 2: Start the Worker
```bash
npm run worker
```

The worker listens for jobs and processes them in the background.

## API Endpoints

### 1. Create a Task
```bash
POST http://localhost:3000/api/tasks

Body:
{
  "userId": "user123",
  "taskName": "Process Images",
  "description": "Resize and optimize user uploaded images"
}

Response:
{
  "success": true,
  "data": {
    "jobId": "1",
    "taskName": "Process Images",
    "status": "queued",
    "message": "Task has been queued for processing"
  }
}
```

### 2. Get All Tasks Overview
```bash
GET http://localhost:3000/api/tasks

Response:
{
  "success": true,
  "data": {
    "waiting": 2,
    "active": 1,
    "completed": 5,
    "failed": 0,
    "jobs": { ... }
  }
}
```

### 3. Get Task Status
```bash
GET http://localhost:3000/api/tasks/:jobId

Response:
{
  "success": true,
  "data": {
    "jobId": "1",
    "taskName": "Process Images",
    "status": "completed",
    "progress": 100,
    "result": {
      "success": true,
      "message": "Task completed",
      "notificationSent": true
    }
  }
}
```

## Bull Board Dashboard

Access the queue monitoring dashboard at:
```
http://localhost:3000/admin/queues
```

### What Bull Board Shows:
- **@bull-board/api**: Core API for queue management
- **@bull-board/express**: Express adapter to mount the UI
- **@bull-board/ui**: Beautiful web interface to:
  - View all jobs (waiting, active, completed, failed)
  - Retry failed jobs
  - Monitor job progress in real-time
  - View job details and logs
  - Clean up old jobs

## Testing the Application

### Using cURL:

```bash
# Create a task
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user456",
    "taskName": "Generate PDF Report",
    "description": "Create monthly sales report PDF"
  }'

# Get task status (replace <jobId> with actual ID)
curl http://localhost:3000/api/tasks/<jobId>

# Get all tasks
curl http://localhost:3000/api/tasks
```

### Using JavaScript/Fetch:

```javascript
// Create a task
const response = await fetch('http://localhost:3000/api/tasks', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    userId: 'user789',
    taskName: 'Send Welcome Email',
    description: 'Send welcome email to new user'
  })
});

const data = await response.json();
console.log(data);
```

## How It Works

1. **User creates a task** via POST `/api/tasks`
2. **Task is added to BullMQ queue** (stored in Redis/Valkey)
3. **Worker picks up the job** from the queue
4. **Worker processes the task**:
   - Simulates task execution (2-3 seconds)
   - Updates progress (25%, 50%, 75%, 100%)
   - Sends notification to user
5. **Job marked as completed** with results
6. **User can check status** via GET `/api/tasks/:jobId`
7. **Monitor everything** via Bull Board UI

## Key Concepts

### BullMQ Features Demonstrated:
- Job creation and queuing
- Worker processing
- Progress tracking
- Retry logic (3 attempts with exponential backoff)
- Job completion/failure handling
- Concurrency control (5 concurrent jobs)
- Rate limiting (10 jobs per second)

### Bull Board Benefits:
- Visual queue monitoring
- Real-time job status
- Manual job retry
- Job inspection and debugging
- No additional backend code needed

## Production Considerations

For production deployment:

1. **Separate worker instances** (scale workers independently)
2. **Use environment-specific Redis** (production Redis instance)
3. **Add authentication** to Bull Board dashboard
4. **Implement proper logging** (Winston, Pino)
5. **Add monitoring** (Prometheus, Datadog)
6. **Error tracking** (Sentry)
7. **Use Redis Cluster** for high availability

## Scripts

- `npm run dev` - Start development server with hot reload
- `npm run worker` - Start worker with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Run production build

## License

MIT
