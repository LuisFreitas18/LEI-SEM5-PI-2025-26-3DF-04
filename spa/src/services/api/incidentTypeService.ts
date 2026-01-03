/**
 * Incident Type Service
 * Handles API calls for incident types management
 */

import axios from 'axios';

// OEM Backend base URL (Node.js API)
const OEM_BASE_URL = 'http://localhost:5100/api';

// Create a dedicated axios instance for OEM backend
const oemClient = axios.create({
  baseURL: OEM_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add auth token to all requests
oemClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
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
