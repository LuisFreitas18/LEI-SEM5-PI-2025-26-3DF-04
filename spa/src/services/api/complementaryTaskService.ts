import httpClient from '../http/httpClient';

// OEM Backend (Node.js) - US 4.1.15
const OEM_BASE_URL = typeof window !== 'undefined'
  ? `${window.location.protocol}//${window.location.hostname}:5100`
  : 'http://localhost:5100';

export interface ComplementaryTask {
  id: string;
  taskId: string;
  vesselVisitId: string;
  category: string;
  description: string;
  startTime: string;
  endTime?: string;
  status: 'Ongoing' | 'Completed' | 'Cancelled';
  suspendCargoOperations: boolean;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
  isDeleted: boolean;
}

export interface CreatingComplementaryTaskDto {
  taskId: string;
  vesselVisitId: string;
  category: string;
  description: string;
  startTime: Date | string;
  endTime?: Date | string;
  suspendCargoOperations?: boolean;
  notes?: string;
}

export interface UpdateComplementaryTaskDto {
  category?: string;
  description?: string;
  startTime?: Date | string;
  endTime?: Date | string;
  status?: 'Ongoing' | 'Completed' | 'Cancelled';
  suspendCargoOperations?: boolean;
  notes?: string;
}

export interface ComplementaryTaskFilters {
  vesselVisitId?: string;
  status?: 'Ongoing' | 'Completed' | 'Cancelled';
  category?: string;
  startDate?: Date | string;
  endDate?: Date | string;
  impactingOperations?: boolean;
  includeDeleted?: boolean;
}

/**
 * ComplementaryTask Service
 * Handles all complementary task-related API calls to OEM Backend (Node.js)
 * US 4.1.15
 */
class ComplementaryTaskService {
  
  /**
   * Get all complementary tasks or search with filters
   */
  async getAllTasks(filters?: ComplementaryTaskFilters): Promise<ComplementaryTask[]> {
    const params = new URLSearchParams();
    
    if (filters?.vesselVisitId) params.append('vesselVisitId', filters.vesselVisitId);
    if (filters?.status) params.append('status', filters.status);
    if (filters?.category) params.append('category', filters.category);
    if (filters?.startDate) params.append('startDate', new Date(filters.startDate).toISOString());
    if (filters?.endDate) params.append('endDate', new Date(filters.endDate).toISOString());
    if (filters?.impactingOperations !== undefined) params.append('impactingOperations', String(filters.impactingOperations));
    if (filters?.includeDeleted !== undefined) params.append('includeDeleted', String(filters.includeDeleted));

    const queryString = params.toString();
    const endpoint = queryString 
      ? `${OEM_BASE_URL}/api/complementary-tasks/search?${queryString}`
      : `${OEM_BASE_URL}/api/complementary-tasks`;

    const response = await fetch(endpoint);
    if (!response.ok) {
      throw new Error(`Failed to fetch tasks: ${response.statusText}`);
    }
    return response.json();
  }

  /**
   * Get complementary task by ID
   */
  async getTaskById(id: string): Promise<ComplementaryTask> {
    const response = await fetch(`${OEM_BASE_URL}/api/complementary-tasks/${id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch task: ${response.statusText}`);
    }
    return response.json();
  }

  /**
   * Get tasks by vessel visit ID
   */
  async getTasksByVesselVisit(vesselVisitId: string): Promise<ComplementaryTask[]> {
    const response = await fetch(`${OEM_BASE_URL}/api/complementary-tasks/by-vessel-visit/${vesselVisitId}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch tasks: ${response.statusText}`);
    }
    return response.json();
  }

  /**
   * Get ongoing tasks that are impacting operations
   */
  async getOngoingImpactingTasks(): Promise<ComplementaryTask[]> {
    const response = await fetch(`${OEM_BASE_URL}/api/complementary-tasks/impacting-operations`);
    if (!response.ok) {
      throw new Error(`Failed to fetch impacting tasks: ${response.statusText}`);
    }
    return response.json();
  }

  /**
   * Create new complementary task
   */
  async createTask(task: CreatingComplementaryTaskDto): Promise<ComplementaryTask> {
    const cleanedData = {
      ...task,
      startTime: task.startTime instanceof Date 
        ? task.startTime.toISOString() 
        : new Date(task.startTime).toISOString(),
      endTime: task.endTime 
        ? (task.endTime instanceof Date 
          ? task.endTime.toISOString() 
          : new Date(task.endTime).toISOString())
        : undefined
    };

    const response = await fetch(`${OEM_BASE_URL}/api/complementary-tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cleanedData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.details || error.error || 'Failed to create task');
    }
    return response.json();
  }

  /**
   * Update complementary task
   */
  async updateTask(id: string, task: UpdateComplementaryTaskDto): Promise<ComplementaryTask> {
    const cleanedData: any = { ...task };
    
    if (task.startTime) {
      cleanedData.startTime = task.startTime instanceof Date 
        ? task.startTime.toISOString() 
        : new Date(task.startTime).toISOString();
    }
    
    if (task.endTime) {
      cleanedData.endTime = task.endTime instanceof Date 
        ? task.endTime.toISOString() 
        : new Date(task.endTime).toISOString();
    }

    const response = await fetch(`${OEM_BASE_URL}/api/complementary-tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cleanedData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.details || error.error || 'Failed to update task');
    }
    return response.json();
  }

  /**
   * Complete a task
   */
  async completeTask(id: string, endTime?: Date | string): Promise<ComplementaryTask> {
    const body = endTime ? {
      endTime: endTime instanceof Date 
        ? endTime.toISOString() 
        : new Date(endTime).toISOString()
    } : {};
    
    const response = await fetch(`${OEM_BASE_URL}/api/complementary-tasks/${id}/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.details || error.error || 'Failed to complete task');
    }
    return response.json();
  }

  /**
   * Cancel a task
   */
  async cancelTask(id: string): Promise<ComplementaryTask> {
    const response = await fetch(`${OEM_BASE_URL}/api/complementary-tasks/${id}/cancel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.details || error.error || 'Failed to cancel task');
    }
    return response.json();
  }

  /**
   * Soft delete task
   */
  async deleteTask(id: string): Promise<void> {
    const response = await fetch(`${OEM_BASE_URL}/api/complementary-tasks/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok && response.status !== 204) {
      const error = await response.json();
      throw new Error(error.details || error.error || 'Failed to delete task');
    }
  }

  /**
   * Hard delete task (permanently)
   */
  async hardDeleteTask(id: string): Promise<void> {
    const response = await fetch(`${OEM_BASE_URL}/api/complementary-tasks/${id}?permanent=true`, {
      method: 'DELETE',
    });

    if (!response.ok && response.status !== 204) {
      const error = await response.json();
      throw new Error(error.details || error.error || 'Failed to delete task');
    }
  }

  /**
   * Restore deleted task
   */
  async restoreTask(id: string): Promise<ComplementaryTask> {
    const response = await fetch(`${OEM_BASE_URL}/api/complementary-tasks/${id}/restore`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.details || error.error || 'Failed to restore task');
    }
    return response.json();
  }
}

export default new ComplementaryTaskService();
