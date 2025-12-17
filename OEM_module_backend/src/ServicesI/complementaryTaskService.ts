import { complementaryTaskModel, ComplementaryTask, TaskStatus } from "../models/complementaryTask";

/**
 * US 4.1.15 - Complementary Task Service
 * Business logic for managing complementary tasks during vessel visits
 */

// Helper function to convert Date objects to ISO strings for API responses
function serializeTask(task: ComplementaryTask): any {
  return {
    ...task,
    startTime: task.startTime.toISOString(),
    endTime: task.endTime?.toISOString(),
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt?.toISOString(),
  };
}

export class ComplementaryTaskService {
  /**
   * Get all complementary tasks (excluding soft-deleted)
   */
  getAllTasks(): any[] {
    return complementaryTaskModel.getAll().map(serializeTask);
  }

  /**
   * Get all complementary tasks including deleted ones
   */
  getAllTasksIncludingDeleted(): any[] {
    return complementaryTaskModel.getAllIncludingDeleted().map(serializeTask);
  }

  /**
   * Get complementary task by ID
   */
  getTaskById(id: string): any | null {
    const task = complementaryTaskModel.getById(id);
    return task ? serializeTask(task) : null;
  }

  /**
   * Get complementary task by Task ID
   */
  getTaskByTaskId(taskId: string): any | null {
    const task = complementaryTaskModel.getByTaskId(taskId);
    return task ? serializeTask(task) : null;
  }

  /**
   * Get complementary tasks by Vessel Visit ID
   */
  getTasksByVesselVisitId(vesselVisitId: string): any[] {
    return complementaryTaskModel.getByVesselVisitId(vesselVisitId).map(serializeTask);
  }

  /**
   * Get complementary tasks by status
   */
  getTasksByStatus(status: TaskStatus): any[] {
    return complementaryTaskModel.getByStatus(status).map(serializeTask);
  }

  /**
   * Get ongoing tasks that suspend cargo operations
   * Critical for identifying tasks that impact vessel operations
   */
  getOngoingTasksImpactingOperations(): any[] {
    return complementaryTaskModel.getOngoingTasksImpactingOperations().map(serializeTask);
  }

  /**
   * Search complementary tasks by date range
   */
  searchByDateRange(startDate: Date, endDate: Date): any[] {
    if (startDate > endDate) {
      throw new Error("Start date must be before or equal to end date");
    }
    return complementaryTaskModel.searchByDateRange(startDate, endDate).map(serializeTask);
  }

  /**
   * Advanced search with multiple filters
   */
  search(filters: {
    vesselVisitId?: string;
    status?: TaskStatus;
    category?: string;
    startDate?: string;
    endDate?: string;
    impactingOperations?: boolean;
  }): any[] {
    let results = complementaryTaskModel.getAll();

    // Filter by vessel visit ID
    if (filters.vesselVisitId) {
      results = results.filter(task => task.vesselVisitId === filters.vesselVisitId);
    }

    // Filter by status
    if (filters.status) {
      results = results.filter(task => task.status === filters.status);
    }

    // Filter by category (case-insensitive partial match)
    if (filters.category) {
      const categoryLower = filters.category.toLowerCase();
      results = results.filter(task => 
        task.category.toLowerCase().includes(categoryLower)
      );
    }

    // Filter by date range
    if (filters.startDate && filters.endDate) {
      const start = new Date(filters.startDate);
      const end = new Date(filters.endDate);
      results = results.filter(task => {
        const taskStart = new Date(task.startTime);
        return taskStart >= start && taskStart <= end;
      });
    }

    // Filter by tasks impacting cargo operations
    if (filters.impactingOperations === true) {
      results = results.filter(task => 
        task.status === TaskStatus.Ongoing && task.suspendCargoOperations
      );
    }

    return results.map(serializeTask);
  }

  /**
   * Create a new complementary task
   */
  createTask(taskData: {
    taskId: string;
    vesselVisitId: string;
    category: string;
    description: string;
    startTime: string;
    endTime?: string;
    suspendCargoOperations?: boolean;
    notes?: string;
  }): any {
    // Validate and convert dates
    const startTime = new Date(taskData.startTime);
    if (isNaN(startTime.getTime())) {
      throw new Error("Invalid start time format");
    }

    let endTime: Date | undefined;
    if (taskData.endTime) {
      endTime = new Date(taskData.endTime);
      if (isNaN(endTime.getTime())) {
        throw new Error("Invalid end time format");
      }
      if (endTime < startTime) {
        throw new Error("End time must be after start time");
      }
    }

    // Determine initial status
    const status = endTime ? TaskStatus.Completed : TaskStatus.Ongoing;

    // Create task
    const newTask = complementaryTaskModel.create({
      taskId: taskData.taskId,
      vesselVisitId: taskData.vesselVisitId,
      category: taskData.category,
      description: taskData.description,
      startTime,
      endTime,
      status,
      suspendCargoOperations: taskData.suspendCargoOperations ?? false,
      notes: taskData.notes,
    });

    return serializeTask(newTask);
  }

  /**
   * Update a complementary task
   */
  updateTask(id: string, updates: {
    category?: string;
    description?: string;
    startTime?: string;
    endTime?: string;
    status?: TaskStatus;
    suspendCargoOperations?: boolean;
    notes?: string;
  }): any | null {
    // Validate dates if provided
    const updateData: any = { ...updates };

    if (updates.startTime) {
      const startTime = new Date(updates.startTime);
      if (isNaN(startTime.getTime())) {
        throw new Error("Invalid start time format");
      }
      updateData.startTime = startTime;
    }

    if (updates.endTime) {
      const endTime = new Date(updates.endTime);
      if (isNaN(endTime.getTime())) {
        throw new Error("Invalid end time format");
      }
      updateData.endTime = endTime;
    }

    // Validate end time is after start time
    if (updateData.startTime && updateData.endTime) {
      if (updateData.endTime < updateData.startTime) {
        throw new Error("End time must be after start time");
      }
    }

    const updatedTask = complementaryTaskModel.update(id, updateData);
    return updatedTask ? serializeTask(updatedTask) : null;
  }

  /**
   * Complete a complementary task
   */
  completeTask(id: string, endTime?: string): any | null {
    let completionTime: Date | undefined;
    
    if (endTime) {
      completionTime = new Date(endTime);
      if (isNaN(completionTime.getTime())) {
        throw new Error("Invalid end time format");
      }
    }

    const completedTask = complementaryTaskModel.complete(id, completionTime);
    return completedTask ? serializeTask(completedTask) : null;
  }

  /**
   * Cancel a complementary task
   */
  cancelTask(id: string): any | null {
    const cancelledTask = complementaryTaskModel.cancel(id);
    return cancelledTask ? serializeTask(cancelledTask) : null;
  }

  /**
   * Soft delete a complementary task
   */
  softDeleteTask(id: string): boolean {
    return complementaryTaskModel.softDelete(id);
  }

  /**
   * Hard delete a complementary task (permanently remove)
   */
  hardDeleteTask(id: string): boolean {
    return complementaryTaskModel.hardDelete(id);
  }

  /**
   * Restore a soft-deleted complementary task
   */
  restoreTask(id: string): any | null {
    const restoredTask = complementaryTaskModel.restore(id);
    return restoredTask ? serializeTask(restoredTask) : null;
  }
}

// Export singleton instance
export const complementaryTaskService = new ComplementaryTaskService();
