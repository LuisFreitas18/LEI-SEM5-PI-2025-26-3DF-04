import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { useMemo } from 'react';

const API_BASE_URL = 'http://localhost:5000/api';

export const useApiClient = (): AxiosInstance => {
  const { getAccessToken } = useAuth();

  const apiClient = useMemo(() => {
    const client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add JWT token
    client.interceptors.request.use(
      (config) => {
        const token = getAccessToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          console.error('Unauthorized - redirecting to login');
          // Token expired or invalid
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );

    return client;
  }, [getAccessToken]);

  return apiClient;
};

// Example usage hook for Resources API
export const useResourcesApi = () => {
  const apiClient = useApiClient();

  return {
    getAll: async (search?: string, kind?: string, status?: string) => {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (kind) params.append('kind', kind);
      if (status) params.append('status', status);
      
      const response = await apiClient.get(`/resources?${params.toString()}`);
      return response.data;
    },

    getByCode: async (code: string) => {
      const response = await apiClient.get(`/resources/${code}`);
      return response.data;
    },

    create: async (resource: any) => {
      const response = await apiClient.post('/resources', resource);
      return response.data;
    },

    update: async (code: string, resource: any) => {
      const response = await apiClient.put(`/resources/${code}`, resource);
      return response.data;
    },

    activate: async (code: string) => {
      const response = await apiClient.patch(`/resources/${code}/activate`);
      return response.data;
    },

    deactivate: async (code: string) => {
      const response = await apiClient.patch(`/resources/${code}/deactivate`);
      return response.data;
    },
  };
};

// Example usage hook for Qualifications API
export const useQualificationsApi = () => {
  const apiClient = useApiClient();

  return {
    getAll: async (search?: string) => {
      const params = search ? `?search=${search}` : '';
      const response = await apiClient.get(`/qualifications${params}`);
      return response.data;
    },

    getByCode: async (code: string) => {
      const response = await apiClient.get(`/qualifications/${code}`);
      return response.data;
    },

    create: async (qualification: any) => {
      const response = await apiClient.post('/qualifications', qualification);
      return response.data;
    },

    update: async (code: string, qualification: any) => {
      const response = await apiClient.put(`/qualifications/${code}`, qualification);
      return response.data;
    },

    delete: async (code: string) => {
      const response = await apiClient.delete(`/qualifications/${code}`);
      return response.data;
    },
  };
};
