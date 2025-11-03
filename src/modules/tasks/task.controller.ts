import { Request, Response } from 'express';
import { TaskService } from './task.service';

const taskService = new TaskService();

export class TaskController {
  /**
   * Create a new task
   * POST /api/tasks
   */
  async createTask(req: Request, res: Response) {
    try {
      const { userId, taskName, description } = req.body;

      // Validation
      if (!userId || !taskName || !description) {
        return res.status(400).json({
          error: 'Missing required fields: userId, taskName, description',
        });
      }

      const result = await taskService.createTask({
        userId,
        taskName,
        description,
      });

      return res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error) {
      console.error('Error creating task:', error);
      return res.status(500).json({
        error: 'Failed to create task',
      });
    }
  }

  /**
   * Get task status by job ID
   * GET /api/tasks/:jobId
   */
  async getTaskStatus(req: Request, res: Response) {
    try {
      const { jobId } = req.params;

      const status = await taskService.getTaskStatus(jobId);

      if (!status) {
        return res.status(404).json({
          error: 'Task not found',
        });
      }

      return res.status(200).json({
        success: true,
        data: status,
      });
    } catch (error) {
      console.error('Error getting task status:', error);
      return res.status(500).json({
        error: 'Failed to get task status',
      });
    }
  }

  /**
   * Get all tasks
   * GET /api/tasks
   */
  async getAllTasks(req: Request, res: Response) {
    try {
      const tasks = await taskService.getAllTasks();

      return res.status(200).json({
        success: true,
        data: tasks,
      });
    } catch (error) {
      console.error('Error getting tasks:', error);
      return res.status(500).json({
        error: 'Failed to get tasks',
      });
    }
  }
}
