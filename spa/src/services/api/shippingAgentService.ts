import httpClient from '../http/httpClient';
import API_CONFIG from '../config/api.config';
import {
  ShippingAgentOrganization,
  ShippingAgentOrganizationFilters,
  CreateShippingAgentOrganizationDto,
  CreateShippingAgentRepresentativeDto,
  ShippingAgentRepresentative,
  UpdateShippingAgentRepresentativeDto,
} from '@/types/shippingAgent.types';

class ShippingAgentService {
  async getOrganizations(
    filters?: ShippingAgentOrganizationFilters
  ): Promise<ShippingAgentOrganization[]> {
    const params: Record<string, string> = {};
    if (filters?.legalName?.trim()) params.legalName = filters.legalName.trim();
    if (filters?.alternativeName?.trim()) params.alternativeName = filters.alternativeName.trim();
    if (filters?.taxNumber?.trim()) params.taxNumber = filters.taxNumber.trim();

    const hasParams = Object.keys(params).length > 0;
    return httpClient.get<ShippingAgentOrganization[]>(
      API_CONFIG.ENDPOINTS.SHIPPING_AGENT_ORGANIZATIONS,
      hasParams ? params : undefined
    );
  }

  async createOrganization(
    payload: CreateShippingAgentOrganizationDto
  ): Promise<ShippingAgentOrganization> {
    return httpClient.post<ShippingAgentOrganization>(
      API_CONFIG.ENDPOINTS.SHIPPING_AGENT_ORGANIZATIONS,
      payload
    );
  }

  async addRepresentativeToOrganization(
    organizationId: string,
    representative: CreateShippingAgentRepresentativeDto
  ): Promise<void> {
    return httpClient.post<void>(
      `${API_CONFIG.ENDPOINTS.SHIPPING_AGENT_ORGANIZATIONS}/${organizationId}/representatives`,
      representative
    );
  }

  async getRepresentatives(): Promise<ShippingAgentRepresentative[]> {
    return httpClient.get<ShippingAgentRepresentative[]>(
      API_CONFIG.ENDPOINTS.SHIPPING_AGENT_REPRESENTATIVES
    );
  }

  async updateRepresentative(
    representativeId: string,
    representative: UpdateShippingAgentRepresentativeDto
  ): Promise<void> {
    const payload = { ...representative, id: representativeId };
    return httpClient.put<void>(
      `${API_CONFIG.ENDPOINTS.SHIPPING_AGENT_REPRESENTATIVES}/${representativeId}`,
      payload
    );
  }

  async deactivateRepresentative(representativeId: string): Promise<void> {
    return httpClient.patch<void>(
      `${API_CONFIG.ENDPOINTS.SHIPPING_AGENT_REPRESENTATIVES}/${representativeId}/deactivate`
    );
  }

  async reactivateRepresentative(representativeId: string): Promise<void> {
    return httpClient.patch<void>(
      `${API_CONFIG.ENDPOINTS.SHIPPING_AGENT_REPRESENTATIVES}/${representativeId}/reactivate`
    );
  }
}

export const shippingAgentService = new ShippingAgentService();
export default shippingAgentService;
