import { Queue } from 'bullmq';
import { redisConfig } from './redis';
import { TaskData, TaskResult } from '../types/task.types';

// Create the task queue
export const taskQueue = new Queue<TaskData, TaskResult>('tasks', {
  connection: redisConfig,
  defaultJobOptions: {
    attempts: 3, // Retry up to 3 times on failure
    backoff: {
      type: 'exponential',
      delay: 2000, // Start with 2 seconds
    },
    removeOnComplete: {
      count: 100, // Keep last 100 completed jobs
    },
    removeOnFail: {
      count: 50, // Keep last 50 failed jobs
    },
  },
});

// Event listeners for queue events
taskQueue.on('error', (error) => {
  console.error('Queue error:', error);
});

console.log('Task queue initialized');
