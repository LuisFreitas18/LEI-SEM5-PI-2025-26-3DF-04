/**
 * Incident Type Service
 * Handles API calls for incident types management
 */

import axios from 'axios';

// OEM Backend base URL (Node.js API)
const OEM_BASE_URL = 'http://localhost:5100/api';
import { httpClient } from '../http/httpClient';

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

// ===== INTERFACES =====

export interface IncidentType {
  id: string;
  code: string;
  name: string;
  description: string;
  severity: 'Minor' | 'Major' | 'Critical';
  isParent: boolean;
  parentIncidentTypeId?: string;
  parentIncidentTypeCode?: string;
  isDeleted?: boolean;
  deletedAt?: Date;
}

export interface CreateIncidentTypeDto {
  code: string;
  name: string;
  description: string;
  severity: 'Minor' | 'Major' | 'Critical';
  isParent: boolean;
  parentIncidentTypeId?: string;
}

export interface UpdateIncidentTypeDto {
  name?: string;
  description?: string;
  severity?: 'Minor' | 'Major' | 'Critical';
  isParent?: boolean;
  parentIncidentTypeId?: string;
}

export interface IncidentTypesResponse {
  success: boolean;
  data?: IncidentType[];
  incidentTypes?: IncidentType[];
}

export interface IncidentTypeResponse {
  success: boolean;
  data: IncidentType;
  message?: string;
}

// ===== SERVICE METHODS =====

class IncidentTypeService {
  /**
   * Get all non-deleted incident types
   */
  async getAllIncidentTypes(): Promise<IncidentType[]> {
    const response = await oemClient.get<IncidentTypesResponse>('/incident-types', {
      params: { _t: Date.now() } // Cache-busting parameter
    });
    return response.data.data || response.data.incidentTypes || [];
  }

  /**
   * Get soft-deleted incident types
   */
  async getSoftDeletedIncidentTypes(): Promise<IncidentType[]> {
    const response = await oemClient.get<IncidentTypesResponse>('/incident-types/deleted');
    return response.data.data || [];
  }

  /**
   * Get incident type by ID
   */
  async getIncidentTypeById(id: string): Promise<IncidentType> {
    const response = await oemClient.get<IncidentTypeResponse>(`/incident-types/${id}`);
    return response.data.data;
  }

  /**
   * Create a new incident type
   */
  async createIncidentType(data: CreateIncidentTypeDto): Promise<IncidentType> {
    const response = await oemClient.post<IncidentTypeResponse>('/incident-types', data);
    return response.data.data;
  }

  /**
   * Update an existing incident type
   */
  async updateIncidentType(id: string, data: UpdateIncidentTypeDto): Promise<IncidentType> {
    const response = await oemClient.put<IncidentTypeResponse>(`/incident-types/${id}`, data);
    return response.data.data;
  }

  /**
   * Soft delete an incident type
   */
  async softDeleteIncidentType(id: string): Promise<void> {
    await oemClient.delete(`/incident-types/soft/${id}`);
  }

  /**
   * Permanently delete an incident type
   */
  async hardDeleteIncidentType(id: string): Promise<void> {
    await oemClient.delete(`/incident-types/${id}`);
  }
}

export default new IncidentTypeService();
