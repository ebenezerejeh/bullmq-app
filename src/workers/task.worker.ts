import { Worker, Job } from 'bullmq';
import { redisConfig } from '../config/redis';
import { TaskData, TaskResult } from '../types/task.types';

/**
 * Simulate sending a notification to the user
 */
async function sendNotification(userId: string, taskName: string): Promise<void> {
  // In a real app, this would send an email, push notification, SMS, etc.
  console.log(`
  ========================================
  📧 NOTIFICATION SENT
  ========================================
  To User: ${userId}
  Message: Your task "${taskName}" has been completed successfully!
  Sent at: ${new Date().toISOString()}
  ========================================
  `);

  // Simulate async notification delay
  await new Promise(resolve => setTimeout(resolve, 1000));
}

/**
 * Process the task
 */
async function processTask(job: Job<TaskData>): Promise<TaskResult> {
  const { userId, taskName, description } = job.data;

  console.log(`\n🔄 Processing job ${job.id}: ${taskName}`);
  console.log(`Description: ${description}`);
  console.log(`User ID: ${userId}`);

  // Update job progress
  await job.updateProgress(25);

  // Simulate task processing (e.g., image processing, data computation, etc.)
  console.log('⏳ Executing task logic...');
  await new Promise(resolve => setTimeout(resolve, 2000));

  await job.updateProgress(50);

  // Simulate some work
  console.log('📊 Processing data...');
  await new Promise(resolve => setTimeout(resolve, 1500));

  await job.updateProgress(75);

  // Send notification to user
  console.log('📤 Sending notification to user...');
  await sendNotification(userId, taskName);

  await job.updateProgress(100);

  console.log(`✅ Job ${job.id} completed successfully!\n`);

  return {
    success: true,
    message: `Task "${taskName}" completed successfully`,
    notificationSent: true,
    processedAt: new Date(),
  };
}

// Create the worker
const worker = new Worker<TaskData, TaskResult>(
  'tasks',
  async (job) => {
    return await processTask(job);
  },
  {
    connection: redisConfig,
    concurrency: 5, // Process up to 5 jobs concurrently
    limiter: {
      max: 10, // Max 10 jobs
      duration: 1000, // Per 1 second
    },
  }
);

// Worker event listeners
worker.on('completed', (job) => {
  console.log(`✨ Job ${job.id} has been completed`);
});

worker.on('failed', (job, err) => {
  console.error(`❌ Job ${job?.id} has failed with error:`, err.message);
});

worker.on('error', (err) => {
  console.error('Worker error:', err);
});

console.log('🚀 Task worker started and listening for jobs...');

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('Received SIGTERM, closing worker...');
  await worker.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('Received SIGINT, closing worker...');
  await worker.close();
  process.exit(0);
});
