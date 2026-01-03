/**
 * US 4.1.15 - Complementary Task Service
 * Handles API calls for complementary tasks during vessel visits
 */

import axios from 'axios';
import { httpClient } from '../http/httpClient';

// OEM Backend base URL (Node.js API)
const OEM_BASE_URL = 'http://localhost:5100';

// Create a dedicated axios instance for OEM backend
const oemClient = axios.create({
  baseURL: OEM_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});


// Add auth token to all requests using the same method as httpClient
oemClient.interceptors.request.use(
  (config) => {
    // Get token using the same method as httpClient (tokenGetter callback or localStorage)
    const token = (httpClient as any).getTokenCallback?.() || localStorage.getItem('auth_token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('🔑 Sending OEM request with token:', token.substring(0, 20) + '...');
    } else {
      console.warn('⚠️ No token available (checked tokenGetter callback and localStorage)');
      console.warn('Available keys in localStorage:', Object.keys(localStorage));
    }
    console.log('📤 OEM Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => Promise.reject(error)
);

// Add response interceptor for better error handling
oemClient.interceptors.response.use(
  (response) => {
    console.log('✅ OEM Response:', response.config.url, response.status);
    return response;
  },
  (error) => {
    if (error.response?.status === 403) {
      console.error('❌ 403 Forbidden - OEM Authentication/Authorization failed');
      console.error('❌ URL:', error.config?.url);
      console.error('❌ Token available:', !!((httpClient as any).getTokenCallback?.() || localStorage.getItem('auth_token')));
      console.error('❌ Response data:', error.response?.data);
    }
    return Promise.reject(error);
  }
);

export interface ComplementaryTask {
  id: string;
  taskId: string;
  vesselVisitExecutionId: string;
  // US 4.1.14 & 4.1.15 Integration: Category is now a reference
  categoryId: string;  // Reference to ComplementaryTaskCategory
  category?: {         // Populated category object
    id: string;
    code: string;
    name: string;
    description?: string;
    defaultDurationMinutes?: number;
    expectedImpact?: string;
  };
  description: string;
  responsibleTeam: string;
  startTime: string;
  endTime?: string;
  status: 'Ongoing' | 'Completed' | 'Cancelled';
  suspendCargoOperations: boolean;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
  isDeleted: boolean;
  // Populated from VesselVisitExecution if needed
  vesselName?: string;
  vesselVisitId?: string;
}

export interface CreateComplementaryTaskDto {
  taskId?: string; // Auto-generated if not provided
  vesselVisitExecutionId: string;
  categoryId: string;  // US 4.1.14 & 4.1.15: Reference to category ID
  description: string;
  responsibleTeam: string;
  startTime: Date | string;
  endTime?: Date | string;
  suspendCargoOperations?: boolean;
  notes?: string;
}

export interface UpdateComplementaryTaskDto {
  categoryId?: string;  // US 4.1.14 & 4.1.15: Reference to category ID
  description?: string;
  responsibleTeam?: string;
  startTime?: Date | string;
  endTime?: Date | string;
  status?: 'Ongoing' | 'Completed' | 'Cancelled';
  suspendCargoOperations?: boolean;
  notes?: string;
}

export interface ComplementaryTaskFilters {
  vesselVisitExecutionId?: string;
  status?: 'Ongoing' | 'Completed' | 'Cancelled';
  categoryId?: string;  // US 4.1.14 & 4.1.15: Filter by category ID
  startDate?: Date | string;
  endDate?: Date | string;
  suspendCargoOperations?: boolean;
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
    try {
      let url = '/api/complementary-tasks';
      
      if (filters) {
        const params = new URLSearchParams();
        if (filters.vesselVisitExecutionId) params.append('vesselVisitExecutionId', filters.vesselVisitExecutionId);
        if (filters.status) params.append('status', filters.status);
        if (filters.categoryId) params.append('categoryId', filters.categoryId);  // US 4.1.14 & 4.1.15
        if (filters.startDate) params.append('startDate', new Date(filters.startDate).toISOString());
        if (filters.endDate) params.append('endDate', new Date(filters.endDate).toISOString());
        if (filters.suspendCargoOperations !== undefined) params.append('suspendCargoOperations', String(filters.suspendCargoOperations));
        
        if (params.toString()) {
          url = '/api/complementary-tasks/search?' + params.toString();
        }
      }

      const response = await oemClient.get<{ success: boolean; data: any[] }>(url);
      return response.data.data || [];
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to fetch tasks');
    }
  }

  /**
   * Get complementary task by ID
   */
  async getTaskById(id: string): Promise<ComplementaryTask> {
    try {
      const response = await oemClient.get<{ success: boolean; data: ComplementaryTask }>(`/api/complementary-tasks/${id}`);
      return response.data.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to fetch task');
    }
  }

  /**
   * Get ongoing tasks that are impacting operations
   */
  async getOngoingImpactingTasks(): Promise<ComplementaryTask[]> {
    try {
      const response = await oemClient.get<{ success: boolean; data: ComplementaryTask[] }>('/api/complementary-tasks/ongoing');
      return response.data.data || [];
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to fetch ongoing tasks');
    }
  }

  /**
   * Create new complementary task
   */
  async createTask(task: CreateComplementaryTaskDto): Promise<ComplementaryTask> {
    try {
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

      const response = await oemClient.post<{ success: boolean; data: ComplementaryTask }>(
        '/api/complementary-tasks',
        cleanedData
      );
      return response.data.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to create task');
    }
  }

  /**
   * Update complementary task
   */
  async updateTask(id: string, task: UpdateComplementaryTaskDto): Promise<ComplementaryTask> {
    try {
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

      const response = await oemClient.put<{ success: boolean; data: ComplementaryTask }>(
        `/api/complementary-tasks/${id}`,
        cleanedData
      );
      return response.data.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to update task');
    }
  }

  /**
   * Complete a task
   */
  async completeTask(id: string): Promise<ComplementaryTask> {
    try {
      const response = await oemClient.put<{ success: boolean; data: ComplementaryTask }>(
        `/api/complementary-tasks/${id}/complete`
      );
      return response.data.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to complete task');
    }
  }

  /**
   * Cancel a task
   */
  async cancelTask(id: string): Promise<ComplementaryTask> {
    try {
      const response = await oemClient.put<{ success: boolean; data: ComplementaryTask }>(
        `/api/complementary-tasks/${id}/cancel`
      );
      return response.data.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to cancel task');
    }
  }

  /**
   * Soft delete task
   */
  async deleteTask(id: string): Promise<void> {
    try {
      await oemClient.delete(`/api/complementary-tasks/soft/${id}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to delete task');
    }
  }

  /**
   * Hard delete task (permanently)
   */
  async hardDeleteTask(id: string): Promise<void> {
    try {
      await oemClient.delete(`/api/complementary-tasks/${id}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to permanently delete task');
    }
  }

  /**
   * Restore deleted task
   */
  async restoreTask(id: string): Promise<ComplementaryTask> {
    try {
      const response = await oemClient.put<{ success: boolean; data: ComplementaryTask }>(
        `/api/complementary-tasks/${id}/restore`
      );
      return response.data.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to restore task');
    }
  }
}

export default new ComplementaryTaskService();
