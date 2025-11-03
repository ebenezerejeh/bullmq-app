import { taskQueue } from '../../config/queue';
import { TaskData } from '../../types/task.types';

export class TaskService {
  /**
   * Create a new task and add it to the queue
   */
  async createTask(taskData: Omit<TaskData, 'createdAt'>) {
    const job = await taskQueue.add(
      'process-task',
      {
        ...taskData,
        createdAt: new Date(),
      },
      {
        priority: 1, // Lower number = higher priority
      }
    );

    return {
      jobId: job.id,
      taskName: taskData.taskName,
      status: 'queued',
      message: 'Task has been queued for processing',
    };
  }

  /**
   * Get job status by ID
   */
  async getTaskStatus(jobId: string) {
    const job = await taskQueue.getJob(jobId);

    if (!job) {
      return null;
    }

    const state = await job.getState();

    return {
      jobId: job.id,
      taskName: job.data.taskName,
      status: state,
      progress: job.progress,
      result: job.returnvalue,
      failedReason: job.failedReason,
      createdAt: job.timestamp,
      processedOn: job.processedOn,
      finishedOn: job.finishedOn,
    };
  }

  /**
   * Get all jobs in the queue
   */
  async getAllTasks() {
    const [waiting, active, completed, failed] = await Promise.all([
      taskQueue.getWaiting(),
      taskQueue.getActive(),
      taskQueue.getCompleted(0, 10),
      taskQueue.getFailed(0, 10),
    ]);

    return {
      waiting: waiting.length,
      active: active.length,
      completed: completed.length,
      failed: failed.length,
      jobs: {
        waiting: waiting.map(j => ({ id: j.id, name: j.name, data: j.data })),
        active: active.map(j => ({ id: j.id, name: j.name, data: j.data })),
        completed: completed.map(j => ({ id: j.id, name: j.name, data: j.data })),
        failed: failed.map(j => ({ id: j.id, name: j.name, data: j.data, reason: j.failedReason })),
      },
    };
  }
}
