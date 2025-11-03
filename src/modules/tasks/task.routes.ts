import { Router } from 'express';
import { TaskController } from './task.controller';

const router = Router();
const taskController = new TaskController();

// Create a new task
router.post('/', (req, res) => taskController.createTask(req, res));

// Get all tasks overview
router.get('/', (req, res) => taskController.getAllTasks(req, res));

// Get specific task status
router.get('/:jobId', (req, res) => taskController.getTaskStatus(req, res));

export default router;
