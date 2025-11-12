import httpClient from '../http/httpClient';
import API_CONFIG from '../config/api.config';
import { Resource, CreatingResourceDto, EditingResourceDto, ResourceFilters } from '@/types/resource.types';

/**
 * Resource Service
 * Handles all resource-related API calls
 * Aligned with ResourcesController
 */
class ResourceService {
  /**
   * Get all resources
   * Optionally filter by search term, kind (crane/truck), and status
   */
  async getAllResources(filters?: ResourceFilters): Promise<Resource[]> {
    const params: any = {};
    
    if (filters?.search) {
      params.search = filters.search;
    }
    if (filters?.kind) {
      params.kind = filters.kind;
    }
    if (filters?.status !== undefined) {
      params.status = filters.status;
    }
    
    return httpClient.get<Resource[]>(API_CONFIG.ENDPOINTS.RESOURCES, Object.keys(params).length > 0 ? params : undefined);
  }

  /**
   * Get resource by code
   */
  async getResourceByCode(code: string): Promise<Resource> {
    return httpClient.get<Resource>(`${API_CONFIG.ENDPOINTS.RESOURCES}/${code}`);
  }

  /**
   * Create new resource
   */
  async createResource(resource: CreatingResourceDto): Promise<Resource> {
    console.log('🌐 Service: Creating resource', resource);
    const result = await httpClient.post<Resource>(API_CONFIG.ENDPOINTS.RESOURCES, resource);
    console.log('🌐 Service: Create result', result);
    return result;
  }

  /**
   * Update resource
   */
  async updateResource(code: string, resource: EditingResourceDto): Promise<Resource> {
    return httpClient.put<Resource>(`${API_CONFIG.ENDPOINTS.RESOURCES}/${code}`, resource);
  }

  /**
   * Activate resource
   */
  async activateResource(code: string): Promise<Resource> {
    return httpClient.patch<Resource>(`${API_CONFIG.ENDPOINTS.RESOURCES}/${code}/activate`, {});
  }

  /**
   * Deactivate resource
   */
  async deactivateResource(code: string): Promise<Resource> {
    return httpClient.patch<Resource>(`${API_CONFIG.ENDPOINTS.RESOURCES}/${code}/deactivate`, {});
  }

  /**
   * Set resource to maintenance
   */
  async setMaintenance(code: string): Promise<Resource> {
    return httpClient.patch<Resource>(`${API_CONFIG.ENDPOINTS.RESOURCES}/${code}/maintenance`, {});
  }

  /**
   * Delete resource
   */
  async deleteResource(code: string): Promise<void> {
    return httpClient.delete<void>(`${API_CONFIG.ENDPOINTS.RESOURCES}/${code}`);
  }

  /**
   * Assign resource to dock
   */
  async assignToDock(code: string, dockId: string): Promise<Resource> {
    return httpClient.patch<Resource>(`${API_CONFIG.ENDPOINTS.RESOURCES}/${code}/assign-dock/${dockId}`, {});
  }

  /**
   * Unassign resource from dock
   */
  async unassignFromDock(code: string): Promise<Resource> {
    return httpClient.patch<Resource>(`${API_CONFIG.ENDPOINTS.RESOURCES}/${code}/unassign-dock`, {});
  }
}

export const resourceService = new ResourceService();
export default resourceService;
