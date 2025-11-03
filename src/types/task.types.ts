export interface TaskData {
  userId: string;
  taskName: string;
  description: string;
  createdAt: Date;
}

export interface TaskResult {
  success: boolean;
  message: string;
  notificationSent: boolean;
  processedAt: Date;
}
