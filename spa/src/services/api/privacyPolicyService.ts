import { httpClient } from '../http/httpClient';

export interface PrivacyPolicyDto {
  id: string;
  version: string;
  content: string;
  effectiveDate: string;
  createdBy: string;
  createdAt: string;
  isActive: boolean;
}

export interface CreatePrivacyPolicyDto {
  version: string;
  content: string;
  effectiveDate: string;
}

export interface PolicyAcceptanceStatusDto {
  hasAccepted: boolean;
  activePolicyId: string | null;
  activePolicyVersion: string | null;
  acceptedAt: string | null;
}

const privacyPolicyService = {
  getCurrentPolicy: async (): Promise<PrivacyPolicyDto | null> => {
    try {
      const response = await httpClient.get<PrivacyPolicyDto>('/api/PrivacyPolicy/current');
      return response;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  },

  getHistory: async (): Promise<PrivacyPolicyDto[]> => {
    return await httpClient.get<PrivacyPolicyDto[]>('/api/PrivacyPolicy/history');
  },

  createPolicy: async (dto: CreatePrivacyPolicyDto): Promise<PrivacyPolicyDto> => {
    return await httpClient.post<PrivacyPolicyDto>('/api/PrivacyPolicy', dto);
  },

  checkAcceptance: async (): Promise<PolicyAcceptanceStatusDto> => {
    return await httpClient.get<PolicyAcceptanceStatusDto>('/api/PrivacyPolicy/check-acceptance');
  },

  acceptPolicy: async (policyId: string): Promise<void> => {
    await httpClient.post<void>('/api/PrivacyPolicy/accept', {
      privacyPolicyId: policyId
    });
  }
};

export default privacyPolicyService;
