import httpClient from '../http/httpClient';
import API_CONFIG from '../config/api.config';
import { StorageArea, CreatingStorageAreaWithDocksDto, Dock } from '@/types/storageArea.types';

interface StorageAreaFilters {
  areaId?: string;
}

/**
 * StorageArea Service
 * Handles all storageArea-related API calls
 */
class StorageAreaService {
  /**
   * Get all storageAreas
   */
  async getAllStorageAreas(filters?: StorageAreaFilters): Promise<StorageArea[]> {
    // Removes fields empty/undefined
    const params: any = {};
    if (filters?.areaId?.trim()) params.areaId = filters.areaId.trim();
    
    return httpClient.get<StorageArea[]>(
      API_CONFIG.ENDPOINTS.STORAGE_AREAS, 
      Object.keys(params).length > 0 ? params : undefined
    );
  }

  /**
   * Get storageArea by ID
   */
  async getStorageAreaById(id: string): Promise<StorageArea> {
    return httpClient.get<StorageArea>(`${API_CONFIG.ENDPOINTS.STORAGE_AREAS}/${id}`);
  }

  /**
   * Create new storageArea
   */
  async createStorageArea(storageArea: Partial<CreatingStorageAreaWithDocksDto>): Promise<StorageArea> {
    return httpClient.post<StorageArea>(API_CONFIG.ENDPOINTS.STORAGE_AREAS, storageArea);
  }

  /**
   * Update storageArea
   */
  async updateStorageArea(id: string, storageArea: Partial<CreatingStorageAreaWithDocksDto>): Promise<StorageArea> {
    return httpClient.put<StorageArea>(`${API_CONFIG.ENDPOINTS.STORAGE_AREAS}/${id}`, storageArea);
  }

  /**
   * Delete storageArea
   */
  async deleteStorageArea(id: string): Promise<StorageArea> {
    return httpClient.delete<StorageArea>(`${API_CONFIG.ENDPOINTS.STORAGE_AREAS}/${id}`);
  }

  /**
   * Get all storageArea types
   */
  async getAllDocks(): Promise<Dock[]> {
    return httpClient.get<Dock[]>(API_CONFIG.ENDPOINTS.DOCKS);
  }

}

export const storageAreaService = new StorageAreaService();
export default storageAreaService;