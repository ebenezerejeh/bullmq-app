import express from 'express';
import dotenv from 'dotenv';
import { createBullBoard } from '@bull-board/api';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { ExpressAdapter } from '@bull-board/express';
import { taskQueue } from './config/queue';
import taskRoutes from './modules/tasks/task.routes';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Setup Bull Board (Queue Dashboard UI)
const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath('/admin/queues');

createBullBoard({
  queues: [new BullMQAdapter(taskQueue)],
  serverAdapter: serverAdapter,
});

// Mount Bull Board UI
app.use('/admin/queues', serverAdapter.getRouter());

// API Routes
app.use('/api/tasks', taskRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'BullMQ Express TypeScript API',
    endpoints: {
      health: '/health',
      createTask: 'POST /api/tasks',
      getAllTasks: 'GET /api/tasks',
      getTaskStatus: 'GET /api/tasks/:jobId',
      queueDashboard: '/admin/queues',
    },
    documentation: {
      createTask: {
        method: 'POST',
        url: '/api/tasks',
        body: {
          userId: 'user123',
          taskName: 'Process Images',
          description: 'Resize and optimize user uploaded images',
        },
      },
    },
  });
});

// Error handling middleware
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message,
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`
  ========================================
  🚀 Server is running!
  ========================================
  📍 API Server: http://localhost:${PORT}
  📊 Queue Dashboard: http://localhost:${PORT}/admin/queues
  📚 API Docs: http://localhost:${PORT}
  ========================================

  Make sure to run the worker in a separate terminal:
  npm run worker
  ========================================
  `);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('Received SIGTERM, closing queue connections...');
  await taskQueue.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('Received SIGINT, closing queue connections...');
  await taskQueue.close();
  process.exit(0);
});
