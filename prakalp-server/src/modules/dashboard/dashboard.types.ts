export interface DashboardResponse {
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
  overdueTasks: number;
  completionRate: number;
  tasksByPriority: {
    LOW: number;
    MEDIUM: number;
    HIGH: number;
  };
  myTasks: number;
}