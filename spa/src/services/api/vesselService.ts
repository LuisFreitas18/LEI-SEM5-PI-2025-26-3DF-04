import httpClient from '../http/httpClient';
import API_CONFIG from '../config/api.config';
import { CreatingVesselDto, Vessel, VesselType } from '@/types/vessel.types';

/**
 * Vessel Service
 * Handles all vessel-related API calls
 */
class VesselService {
  /**
   * Get all vessels
   */
  async getAllVessels(): Promise<Vessel[]> {
    return httpClient.get<Vessel[]>(API_CONFIG.ENDPOINTS.VESSELS);
  }

  /**
   * Get vessel by ID
   */
  async getVesselById(id: string): Promise<Vessel> {
    return httpClient.get<Vessel>(`${API_CONFIG.ENDPOINTS.VESSELS}/${id}`);
  }

  /**
   * Create new vessel
   */
  async createVessel(vessel: Partial<CreatingVesselDto>): Promise<Vessel> {
    return httpClient.post<Vessel>(API_CONFIG.ENDPOINTS.VESSELS, vessel);
  }

  /**
   * Update vessel
   */
  async updateVessel(id: string, vessel: Partial<CreatingVesselDto>): Promise<Vessel> {
    return httpClient.put<Vessel>(`${API_CONFIG.ENDPOINTS.VESSELS}/${id}`, vessel);
  }

  /**
   * Delete vessel
   */
  async deleteVessel(id: string): Promise<Vessel> {
    return httpClient.delete<Vessel>(`${API_CONFIG.ENDPOINTS.VESSELS}/${id}`);
  }

  /**
   * Get all vessel types
   */
  async getAllVesselTypes(): Promise<VesselType[]> {
    return httpClient.get<VesselType[]>(API_CONFIG.ENDPOINTS.VESSEL_TYPES);
  }

}

export const vesselService = new VesselService();
export default vesselService;
