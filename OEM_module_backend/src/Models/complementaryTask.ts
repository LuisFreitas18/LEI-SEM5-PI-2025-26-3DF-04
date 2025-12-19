import { randomUUID } from "crypto";

/**
 * US 4.1.15 - Complementary Task Model
 * Manages complementary tasks performed during vessel visits
 * In-memory data store (replace with database in production)
 */

export enum TaskStatus {
  Ongoing = "Ongoing",
  Completed = "Completed",
  Cancelled = "Cancelled"
}

export interface ComplementaryTask {
  id: string;
  taskId: string; // Unique identifier for the task (e.g., "TASK-001")
  vesselVisitId: string;
  category: string; // Task category (e.g., "Maintenance", "Inspection", "Safety")
  description: string;
  startTime: Date;
  endTime?: Date;
  status: TaskStatus;
  suspendCargoOperations: boolean; // Whether this task suspends cargo operations
  notes?: string;
  createdAt: Date;
  updatedAt?: Date;
  isDeleted: boolean; // Soft delete support
}

// In-memory storage (replace with database in production)
const complementaryTasks: ComplementaryTask[] = [];

// Helper function to seed some sample data for testing
function seedSampleData() {
  if (complementaryTasks.length === 0) {
    // Sample task 1 - Ongoing maintenance
    const task1: ComplementaryTask = {
      id: randomUUID(),
      taskId: "TASK-001",
      vesselVisitId: "VV-001",
      category: "Maintenance",
      description: "Engine maintenance check",
      startTime: new Date("2025-12-13T09:00:00Z"),
      status: TaskStatus.Ongoing,
      suspendCargoOperations: true,
      notes: "Critical maintenance required before cargo operations",
      createdAt: new Date(),
      isDeleted: false,
    };

    // Sample task 2 - Completed inspection
    const task2: ComplementaryTask = {
      id: randomUUID(),
      taskId: "TASK-002",
      vesselVisitId: "VV-001",
      category: "Inspection",
      description: "Safety inspection by port authority",
      startTime: new Date("2025-12-12T10:00:00Z"),
      endTime: new Date("2025-12-12T11:30:00Z"),
      status: TaskStatus.Completed,
      suspendCargoOperations: false,
      notes: "Inspection passed successfully",
      createdAt: new Date("2025-12-12T09:00:00Z"),
      updatedAt: new Date("2025-12-12T11:30:00Z"),
      isDeleted: false,
    };

    // Sample task 3 - Ongoing refueling
    const task3: ComplementaryTask = {
      id: randomUUID(),
      taskId: "TASK-003",
      vesselVisitId: "VV-002",
      category: "Refueling",
      description: "Vessel refueling operation",
      startTime: new Date("2025-12-13T08:00:00Z"),
      status: TaskStatus.Ongoing,
      suspendCargoOperations: true,
      notes: "Refueling must be completed before loading cargo",
      createdAt: new Date(),
      isDeleted: false,
    };

    complementaryTasks.push(task1, task2, task3);
    console.log(`✅ Seeded ${complementaryTasks.length} sample complementary tasks`);
  }
}

// Initialize sample data
seedSampleData();

/**
 * Complementary Task Model - CRUD Operations
 */
export const complementaryTaskModel = {
  /**
   * Get all complementary tasks (excluding soft-deleted)
   */
  getAll(): ComplementaryTask[] {
    return complementaryTasks.filter(task => !task.isDeleted);
  },

  /**
   * Get all complementary tasks including deleted ones
   */
  getAllIncludingDeleted(): ComplementaryTask[] {
    return complementaryTasks;
  },

  /**
   * Get complementary task by ID
   */
  getById(id: string): ComplementaryTask | undefined {
    return complementaryTasks.find(task => task.id === id && !task.isDeleted);
  },

  /**
   * Get complementary task by Task ID
   */
  getByTaskId(taskId: string): ComplementaryTask | undefined {
    return complementaryTasks.find(task => task.taskId === taskId && !task.isDeleted);
  },

  /**
   * Get complementary tasks by Vessel Visit ID
   */
  getByVesselVisitId(vesselVisitId: string): ComplementaryTask[] {
    return complementaryTasks.filter(
      task => task.vesselVisitId === vesselVisitId && !task.isDeleted
    );
  },

  /**
   * Get complementary tasks by status
   */
  getByStatus(status: TaskStatus): ComplementaryTask[] {
    return complementaryTasks.filter(
      task => task.status === status && !task.isDeleted
    );
  },

  /**
   * Get ongoing tasks that suspend cargo operations
   */
  getOngoingTasksImpactingOperations(): ComplementaryTask[] {
    return complementaryTasks.filter(
      task => 
        task.status === TaskStatus.Ongoing &&
        task.suspendCargoOperations &&
        !task.isDeleted
    );
  },

  /**
   * Search complementary tasks by date range
   */
  searchByDateRange(startDate: Date, endDate: Date): ComplementaryTask[] {
    return complementaryTasks.filter(task => {
      if (task.isDeleted) return false;
      const taskStart = new Date(task.startTime);
      return taskStart >= startDate && taskStart <= endDate;
    });
  },

  /**
   * Create a new complementary task
   */
  create(taskData: Omit<ComplementaryTask, 'id' | 'createdAt' | 'updatedAt' | 'isDeleted'>): ComplementaryTask {
    // Check if taskId already exists
    const existingTask = this.getByTaskId(taskData.taskId);
    if (existingTask) {
      throw new Error(`Task with Task ID '${taskData.taskId}' already exists`);
    }

    const newTask: ComplementaryTask = {
      id: randomUUID(),
      ...taskData,
      createdAt: new Date(),
      isDeleted: false,
    };

    complementaryTasks.push(newTask);
    return newTask;
  },

  /**
   * Update a complementary task
   */
  update(id: string, updates: Partial<Omit<ComplementaryTask, 'id' | 'taskId' | 'createdAt' | 'isDeleted'>>): ComplementaryTask | null {
    const taskIndex = complementaryTasks.findIndex(task => task.id === id && !task.isDeleted);
    
    if (taskIndex === -1) {
      return null;
    }

    const updatedTask = {
      ...complementaryTasks[taskIndex],
      ...updates,
      updatedAt: new Date(),
    };

    complementaryTasks[taskIndex] = updatedTask;
    return updatedTask;
  },

  /**
   * Complete a complementary task
   */
  complete(id: string, endTime?: Date): ComplementaryTask | null {
    const task = this.getById(id);
    if (!task) {
      return null;
    }

    if (task.status === TaskStatus.Completed) {
      throw new Error("Task is already completed");
    }

    if (task.status === TaskStatus.Cancelled) {
      throw new Error("Cannot complete a cancelled task");
    }

    return this.update(id, {
      status: TaskStatus.Completed,
      endTime: endTime || new Date(),
    });
  },

  /**
   * Cancel a complementary task
   */
  cancel(id: string): ComplementaryTask | null {
    const task = this.getById(id);
    if (!task) {
      return null;
    }

    if (task.status === TaskStatus.Completed) {
      throw new Error("Cannot cancel a completed task");
    }

    if (task.status === TaskStatus.Cancelled) {
      throw new Error("Task is already cancelled");
    }

    return this.update(id, {
      status: TaskStatus.Cancelled,
    });
  },

  /**
   * Soft delete a complementary task
   */
  softDelete(id: string): boolean {
    const taskIndex = complementaryTasks.findIndex(task => task.id === id);
    
    if (taskIndex === -1) {
      return false;
    }

    complementaryTasks[taskIndex].isDeleted = true;
    complementaryTasks[taskIndex].updatedAt = new Date();
    return true;
  },

  /**
   * Hard delete a complementary task (permanently remove)
   */
  hardDelete(id: string): boolean {
    const taskIndex = complementaryTasks.findIndex(task => task.id === id);
    
    if (taskIndex === -1) {
      return false;
    }

    complementaryTasks.splice(taskIndex, 1);
    return true;
  },

  /**
   * Restore a soft-deleted complementary task
   */
  restore(id: string): ComplementaryTask | null {
    const task = complementaryTasks.find(task => task.id === id && task.isDeleted);
    
    if (!task) {
      return null;
    }

    task.isDeleted = false;
    task.updatedAt = new Date();
    return task;
  },
};
