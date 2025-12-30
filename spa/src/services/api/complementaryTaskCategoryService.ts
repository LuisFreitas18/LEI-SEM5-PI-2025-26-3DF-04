import axios from 'axios';

// Create axios instance for OEM backend
const oemClient = axios.create({
  baseURL: import.meta.env.VITE_OEM_API_URL || 'http://localhost:5100/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add JWT token to requests
oemClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export interface ComplementaryTaskCategory {
  id: string;
  code: string;
  name: string;
  description?: string;
  defaultDurationMinutes?: number;
  expectedImpact?: string;
  createdAt: string;
  updatedAt?: string;
  isDeleted: boolean;
  deletedAt?: string;
}

export interface CreateComplementaryTaskCategoryRequest {
  code: string;
  name: string;
  description?: string;
  defaultDurationMinutes?: number;
  expectedImpact?: string;
}

export interface UpdateComplementaryTaskCategoryRequest {
  name: string;
  description?: string;
  defaultDurationMinutes?: number;
  expectedImpact?: string;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

class ComplementaryTaskCategoryService {
  
  async getAllCategories(): Promise<ComplementaryTaskCategory[]> {
    const response = await oemClient.get<ApiResponse<ComplementaryTaskCategory[]>>('/complementary-task-categories');
    return response.data.data || [];
  }

  async getAllCategoriesIncludingDeleted(): Promise<ComplementaryTaskCategory[]> {
    const response = await oemClient.get<ApiResponse<ComplementaryTaskCategory[]>>('/complementary-task-categories/all');
    return response.data.data || [];
  }

  async getDeletedCategories(): Promise<ComplementaryTaskCategory[]> {
    const response = await oemClient.get<ApiResponse<ComplementaryTaskCategory[]>>('/complementary-task-categories/deleted');
    return response.data.data || [];
  }

  async getCategoryById(id: string): Promise<ComplementaryTaskCategory> {
    const response = await oemClient.get<ApiResponse<ComplementaryTaskCategory>>(`/complementary-task-categories/${id}`);
    if (!response.data.data) {
      throw new Error('Category not found');
    }
    return response.data.data;
  }

  async getCategoryByCode(code: string): Promise<ComplementaryTaskCategory> {
    const response = await oemClient.get<ApiResponse<ComplementaryTaskCategory>>(`/complementary-task-categories/code/${code}`);
    if (!response.data.data) {
      throw new Error('Category not found');
    }
    return response.data.data;
  }

  async createCategory(data: CreateComplementaryTaskCategoryRequest): Promise<ComplementaryTaskCategory> {
    const response = await oemClient.post<ApiResponse<ComplementaryTaskCategory>>('/complementary-task-categories', data);
    if (!response.data.data) {
      throw new Error(response.data.message || 'Failed to create category');
    }
    return response.data.data;
  }

  async updateCategory(id: string, data: UpdateComplementaryTaskCategoryRequest): Promise<ComplementaryTaskCategory> {
    const response = await oemClient.put<ApiResponse<ComplementaryTaskCategory>>(`/complementary-task-categories/${id}`, data);
    if (!response.data.data) {
      throw new Error(response.data.message || 'Failed to update category');
    }
    return response.data.data;
  }

  async deleteCategory(id: string): Promise<void> {
    await oemClient.delete(`/complementary-task-categories/${id}`);
  }

  async restoreCategory(id: string): Promise<ComplementaryTaskCategory> {
    const response = await oemClient.post<ApiResponse<ComplementaryTaskCategory>>(`/complementary-task-categories/${id}/restore`);
    if (!response.data.data) {
      throw new Error(response.data.message || 'Failed to restore category');
    }
    return response.data.data;
  }

  // Alias methods for backward compatibility
  getComplementaryTaskCategories = this.getAllCategories;
  createComplementaryTaskCategory = this.createCategory;
  updateComplementaryTaskCategory = this.updateCategory;
  softDeleteComplementaryTaskCategory = this.deleteCategory;
}

export const complementaryTaskCategoryService = new ComplementaryTaskCategoryService();
