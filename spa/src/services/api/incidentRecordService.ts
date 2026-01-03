/**
 * US 4.1.13 - Incident Record Service
 * Handles API calls for incident records management
 */

import axios from 'axios';
import vesselVisitService from './vesselVisitService';
import { VesselVisitExecution } from './vesselVisitExecutionService';
import { httpClient } from '../http/httpClient';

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

export enum IncidentStatus {
  Active = 'Active',
  Resolved = 'Resolved'
}

export enum SeverityLevel {
  Minor = 'Minor',
  Major = 'Major',
  Critical = 'Critical'
}

export interface IncidentType {
  id: string;
  code: string;
  name: string;
  isParent: boolean;
  parentIncidentTypeId?: string;
  parentIncidentTypeCode?: string;
  isDeleted?: boolean;
  deletedAt?: Date;
}

export interface IncidentRecord {
  id: string;
  incidentStatus: IncidentStatus;
  severityLevel: SeverityLevel;
  description: string;
  startTime: string; // ISO date string
  endTime?: string; // ISO date string
  durationMinutes?: number;
  responsibleSystemUser: string;
  incidentType: IncidentType | string; // Populated or ObjectId
  vesselVisitExecutions?: string[]; // Array of VVE IDs
  isDeleted?: boolean;
  deletedAt?: Date;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateIncidentRecordRequest {
  incidentStatus?: IncidentStatus;
  severityLevel: SeverityLevel;
  description: string;
  startTime: string;
  endTime?: string;
  responsibleSystemUser: string;
  incidentType: string; // IncidentType ID
  vesselVisitExecutions?: string[]; // VVE IDs
}

export interface UpdateIncidentRecordRequest {
  incidentStatus?: IncidentStatus;
  severityLevel?: SeverityLevel;
  description?: string;
  startTime?: string;
  endTime?: string;
  responsibleSystemUser?: string;
  incidentType?: string;
  vesselVisitExecutions?: string[];
}

export interface GetIncidentRecordsFilters {
  vesselVisitExecutionId?: string;
  startDate?: string;
  endDate?: string;
  severityLevel?: SeverityLevel;
  incidentStatus?: IncidentStatus;
}

export interface IncidentRecordsResponse {
  success: boolean;
  data: IncidentRecord[];
}

export interface IncidentRecordResponse {
  success: boolean;
  data: IncidentRecord;
  message?: string;
}

// ===== SERVICE METHODS =====

class IncidentRecordService {
  /**
   * Get all incident records (including soft-deleted)
   */
  async getAllIncidentRecords(): Promise<IncidentRecord[]> {
    const response = await oemClient.get<{ incidentRecords: IncidentRecord[] }>('/incident-records/all');
    return response.data.incidentRecords;
  }

  /**
   * Get all non-deleted incident records
   */
  async getIncidentRecords(): Promise<IncidentRecord[]> {
    const response = await oemClient.get<IncidentRecordsResponse>('/incident-records');
    return response.data.data;
  }

  /**
   * Get incident records with filters
   * Note: Backend doesn't have native filter endpoint yet, so we filter client-side
   */
  async getIncidentRecordsWithFilters(filters: GetIncidentRecordsFilters): Promise<IncidentRecord[]> {
    const allRecords = await this.getIncidentRecords();

    let filtered = allRecords;

    // Filter by VVE
    if (filters.vesselVisitExecutionId) {
      filtered = filtered.filter(record => {
        if (!record.vesselVisitExecutions) return false;
        // Handle both string IDs and objects with .id property
        const vveIds = (record.vesselVisitExecutions as Array<string | { id: string }>).map((vve: string | { id: string }) =>
          typeof vve === 'string' ? vve : vve.id
        );
        return vveIds.includes(filters.vesselVisitExecutionId!);
      });
    }

    // Filter by status
    if (filters.incidentStatus) {
      filtered = filtered.filter(record => record.incidentStatus === filters.incidentStatus);
    }

    // Filter by severity
    if (filters.severityLevel) {
      filtered = filtered.filter(record => record.severityLevel === filters.severityLevel);
    }

    // Filter by date range
    if (filters.startDate) {
      filtered = filtered.filter(record =>
        new Date(record.startTime) >= new Date(filters.startDate!)
      );
    }

    if (filters.endDate) {
      filtered = filtered.filter(record =>
        new Date(record.startTime) <= new Date(filters.endDate!)
      );
    }

    return filtered;
  }

  /**
   * Get soft-deleted incident records
   */
  async getSoftDeletedIncidentRecords(): Promise<IncidentRecord[]> {
    const response = await oemClient.get<IncidentRecordsResponse>('/incident-records/deleted');
    return response.data.data;
  }

  /**
   * Get incident record by ID
   */
  async getIncidentRecordById(id: string): Promise<IncidentRecord> {
    const response = await oemClient.get<IncidentRecordResponse>(`/incident-records/${id}`);
    return response.data.data;
  }

  /**
   * Create a new incident record
   */
  async createIncidentRecord(data: CreateIncidentRecordRequest): Promise<IncidentRecord> {
    const response = await oemClient.post<IncidentRecordResponse>('/incident-records', data);
    return response.data.data;
  }

  /**
   * Update an existing incident record
   */
  async updateIncidentRecord(id: string, data: UpdateIncidentRecordRequest): Promise<IncidentRecord> {
    const response = await oemClient.put<IncidentRecordResponse>(`/incident-records/${id}`, data);
    return response.data.data;
  }

  /**
   * Resolve an incident (set endTime to now and calculate duration)
   */
  async resolveIncident(id: string): Promise<IncidentRecord> {
    const incident = await this.getIncidentRecordById(id);

    const endTime = new Date().toISOString();
    const startTime = new Date(incident.startTime);
    const durationMinutes = Math.floor((new Date(endTime).getTime() - startTime.getTime()) / (1000 * 60));

    const response = await oemClient.put<IncidentRecordResponse>(`/incident-records/${id}`, {
      incidentStatus: IncidentStatus.Resolved,
      endTime,
      durationMinutes
    });

    return response.data.data;
  }

  /**
   * Soft delete an incident record
   */
  async softDeleteIncidentRecord(id: string): Promise<void> {
    await oemClient.delete(`/incident-records/soft/${id}`);
  }

  /**
   * Permanently delete an incident record
   */
  async hardDeleteIncidentRecord(id: string): Promise<void> {
    await oemClient.delete(`/incident-records/${id}`);
  }

  /**
   * Get all incident types (for dropdown)
   */
  async getIncidentTypes(): Promise<IncidentType[]> {
    const response = await oemClient.get<{ incidentTypes: IncidentType[] }>('/incident-types/all');
    return response.data.incidentTypes;
  }

  /**
   * Associate VVEs with an incident
   */
  async associateVVEs(incidentId: string, vveIds: string[]): Promise<IncidentRecord> {
    // Get current incident
    const incident = await this.getIncidentRecordById(incidentId);

    // Merge existing VVEs with new ones (avoid duplicates)
    const currentVVEs = Array.isArray(incident.vesselVisitExecutions)
      ? (incident.vesselVisitExecutions as Array<string | { id: string }>).map((vve: string | { id: string }) => typeof vve === 'string' ? vve : vve.id)
      : [];
    const uniqueVVEs = Array.from(new Set([...currentVVEs, ...vveIds]));

    const response = await oemClient.put<IncidentRecordResponse>(`/incident-records/${incidentId}`, {
      incidentTypeId: typeof incident.incidentType === 'string' ? incident.incidentType : incident.incidentType.id,
      severityLevel: incident.severityLevel,
      description: incident.description,
      startTime: incident.startTime,
      endTime: incident.endTime,
      vesselVisitExecutions: uniqueVVEs
    });

    return response.data.data;
  }

  /**
   * Detach a VVE from an incident
   */
  async detachVVE(incidentId: string, vveId: string): Promise<IncidentRecord> {
    const incident = await this.getIncidentRecordById(incidentId);

    const currentVVEs = Array.isArray(incident.vesselVisitExecutions)
      ? (incident.vesselVisitExecutions as Array<string | { id: string }>).map((vve: string | { id: string }) => typeof vve === 'string' ? vve : vve.id)
      : [];
    const updatedVVEs = currentVVEs.filter(id => id !== vveId);

    const response = await oemClient.put<IncidentRecordResponse>(`/incident-records/${incidentId}`, {
      incidentTypeId: typeof incident.incidentType === 'string' ? incident.incidentType : incident.incidentType.id,
      severityLevel: incident.severityLevel,
      description: incident.description,
      startTime: incident.startTime,
      endTime: incident.endTime,
      vesselVisitExecutions: updatedVVEs
    });

    return response.data.data;
  }

  async getMapWithIdToVisitConversion(): Promise<Map<string, string>> {
    const vveOEM = await oemClient.get<{ vesselVisitExecutions: VesselVisitExecution[] }>('/vessel-visit-executions/all');
    const vvNET = await vesselVisitService.getAllVesselVisits();

    const map = new Map<string, string>();

    for (const vve of vveOEM.data.vesselVisitExecutions) {
      for (const vv of vvNET) {
        if (vve.vesselVisitId == vv.id) {
          map.set(vve.id || vve.id, vv.visitId);
          console.log('Mapping VVE ID OEM', vve.id || vve.id, 'to Visit ID .NET', vv.visitId);
        }
      }
    }
    return map;
  }

}

export default new IncidentRecordService();
