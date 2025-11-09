import httpClient from '../http/httpClient';
import { API_CONFIG } from '../config/api.config';
import { VesselType, CreatingVesselTypeDto, VesselTypeFilters } from '@/types/vesselType.types';

class VesselTypeService {
  /**
   * Get all vessel types with optional filters
   */
  async getAllVesselTypes(filters?: VesselTypeFilters): Promise<VesselType[]> {
    const params: Record<string, string> = {};
    
    if (filters?.vesselTypeName?.trim()) {
      params.vesselTypeName = filters.vesselTypeName.trim();
    }
    if (filters?.vesselTypeDescription?.trim()) {
      params.vesselTypeDescription = filters.vesselTypeDescription.trim();
    }
    
    return httpClient.get<VesselType[]>(
      API_CONFIG.ENDPOINTS.VESSEL_TYPES,
      Object.keys(params).length > 0 ? params : undefined
    );
  }

  /**
   * Get vessel type by ID
   */
  async getVesselTypeById(id: string): Promise<VesselType> {
    return httpClient.get<VesselType>(`${API_CONFIG.ENDPOINTS.VESSEL_TYPES}/${id}`);
  }

  /**
   * Create new vessel type
   */
  async createVesselType(vesselType: CreatingVesselTypeDto): Promise<VesselType> {
    return httpClient.post<VesselType>(API_CONFIG.ENDPOINTS.VESSEL_TYPES, vesselType);
  }

  /**
   * Update existing vessel type
   */
  async updateVesselType(id: string, vesselType: VesselType): Promise<VesselType> {
    return httpClient.put<VesselType>(`${API_CONFIG.ENDPOINTS.VESSEL_TYPES}/${id}`, vesselType);
  }

  /**
   * Delete vessel type (hard delete)
   */
  async deleteVesselType(id: string): Promise<VesselType> {
    return httpClient.delete<VesselType>(`${API_CONFIG.ENDPOINTS.VESSEL_TYPES}/${id}/hard`);
  }
}

export const vesselTypeService = new VesselTypeService();
export default vesselTypeService;