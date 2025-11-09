import httpClient from '../http/httpClient';
import API_CONFIG from '../config/api.config';
import { Qualification, CreatingQualificationDto, UpdateQualificationDto } from '@/types/qualification.types';

/**
 * Qualification Service
 * Handles all qualification-related API calls
 * Aligned with QualificationsController
 */
class QualificationService {
  /**
   * Get all qualifications
   * Optionally filter by search term
   */
  async getAllQualifications(search?: string): Promise<Qualification[]> {
    const params = search ? { search } : undefined;
    return httpClient.get<Qualification[]>(API_CONFIG.ENDPOINTS.QUALIFICATIONS, params);
  }

  /**
   * Search qualifications by term
   */
  async searchQualifications(search: string): Promise<Qualification[]> {
    return httpClient.get<Qualification[]>(API_CONFIG.ENDPOINTS.QUALIFICATIONS, { search });
  }

  /**
   * Get qualification by code
   */
  async getQualificationByCode(code: string): Promise<Qualification> {
    return httpClient.get<Qualification>(`${API_CONFIG.ENDPOINTS.QUALIFICATIONS}/${code}`);
  }

  /**
   * Create new qualification
   */
  async createQualification(qualification: CreatingQualificationDto): Promise<Qualification> {
    console.log('🌐 Service: Creating qualification', qualification);
    console.log('🌐 URL:', API_CONFIG.ENDPOINTS.QUALIFICATIONS);
    const result = await httpClient.post<Qualification>(API_CONFIG.ENDPOINTS.QUALIFICATIONS, qualification);
    console.log('🌐 Service: Create result', result);
    return result;
  }

  /**
   * Update qualification by code
   */
  async updateQualification(code: string, qualification: UpdateQualificationDto): Promise<Qualification> {
    return httpClient.put<Qualification>(`${API_CONFIG.ENDPOINTS.QUALIFICATIONS}/${code}`, qualification);
  }

  /**
   * Delete qualification by code
   */
  async deleteQualification(code: string): Promise<void> {
    return httpClient.delete<void>(`${API_CONFIG.ENDPOINTS.QUALIFICATIONS}/${code}`);
  }
}

export const qualificationService = new QualificationService();
export default qualificationService;
