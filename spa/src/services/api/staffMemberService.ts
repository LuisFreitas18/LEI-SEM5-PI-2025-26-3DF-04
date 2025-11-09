import httpClient from '../http/httpClient';
import API_CONFIG from '../config/api.config';
import { StaffMember, CreatingStaffMemberDto, EditingStaffMemberDto, PatchingStaffMemberDto } from '@/types/staffMember.types';

/**
 * Staff Member Service
 * Handles all staff member-related API calls
 * Aligned with StaffMembersController
 */
class StaffMemberService {
  /**
   * Get all staff members
   * Optionally filter by various criteria
   */
  async getAllStaffMembers(filters?: {
    id?: string;
    name?: string;
    status?: string;
    qualification?: string;
    qualifications?: string;
    matchAll?: boolean;
    shortName?: string;
  }): Promise<StaffMember[]> {
    const params = filters || undefined;
    return httpClient.get<StaffMember[]>(API_CONFIG.ENDPOINTS.STAFF_MEMBERS, params);
  }

  /**
   * Search staff members by short name (legacy)
   */
  async searchStaffMembers(shortName: string): Promise<StaffMember[]> {
    return httpClient.get<StaffMember[]>(API_CONFIG.ENDPOINTS.STAFF_MEMBERS, { shortName });
  }

  /**
   * Search by multiple qualifications
   */
  async searchByQualifications(qualifications: string[], matchAll: boolean = false): Promise<StaffMember[]> {
    return httpClient.get<StaffMember[]>(API_CONFIG.ENDPOINTS.STAFF_MEMBERS, {
      qualifications: qualifications.join(','),
      matchAll
    });
  }

  /**
   * Get staff member by ID
   */
  async getStaffMemberById(id: string): Promise<StaffMember> {
    return httpClient.get<StaffMember>(`${API_CONFIG.ENDPOINTS.STAFF_MEMBERS}/${id}`);
  }

  /**
   * Create new staff member
   */
  async createStaffMember(staffMember: CreatingStaffMemberDto): Promise<StaffMember> {
    console.log('🌐 Service: Creating staff member', staffMember);
    const result = await httpClient.post<StaffMember>(API_CONFIG.ENDPOINTS.STAFF_MEMBERS, staffMember);
    console.log('🌐 Service: Create result', result);
    return result;
  }

  /**
   * Update staff member (full update)
   */
  async updateStaffMember(id: string, staffMember: EditingStaffMemberDto): Promise<StaffMember> {
    return httpClient.put<StaffMember>(`${API_CONFIG.ENDPOINTS.STAFF_MEMBERS}/${id}`, staffMember);
  }

  /**
   * Patch staff member (partial update)
   */
  async patchStaffMember(id: string, changes: PatchingStaffMemberDto): Promise<StaffMember> {
    return httpClient.patch<StaffMember>(`${API_CONFIG.ENDPOINTS.STAFF_MEMBERS}/${id}`, changes);
  }

  /**
   * Add qualification to staff member
   */
  async addQualification(id: string, qualificationCode: string): Promise<StaffMember> {
    return httpClient.post<StaffMember>(
      `${API_CONFIG.ENDPOINTS.STAFF_MEMBERS}/${id}/qualifications/${qualificationCode}`,
      {}
    );
  }

  /**
   * Remove qualification from staff member
   */
  async removeQualification(id: string, qualificationCode: string): Promise<StaffMember> {
    return httpClient.delete<StaffMember>(
      `${API_CONFIG.ENDPOINTS.STAFF_MEMBERS}/${id}/qualifications/${qualificationCode}`
    );
  }

  /**
   * Delete staff member
   */
  async deleteStaffMember(id: string): Promise<void> {
    return httpClient.delete<void>(`${API_CONFIG.ENDPOINTS.STAFF_MEMBERS}/${id}`);
  }
}

export const staffMemberService = new StaffMemberService();
export default staffMemberService;
