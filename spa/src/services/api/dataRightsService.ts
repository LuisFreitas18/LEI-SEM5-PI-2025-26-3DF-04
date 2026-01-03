import httpClient from '../http/httpClient';

export interface DataRightsRequest {
  id: string;
  userExternalId: string;
  userEmail: string;
  requestType: 'Access' | 'Rectification' | 'Erasure';
  status: 'Pending' | 'InReview' | 'Completed' | 'Rejected';
  details?: string;
  responseMessage?: string;
  exportFormat?: string;
  requestDate: string;
  completionDate?: string;
}

export interface CreateDataRightsRequestDto {
  requestType: 'Access' | 'Rectification' | 'Erasure';
  details?: string;
  exportFormat?: 'JSON' | 'PDF';
}

export interface UserPersonalData {
  exportDate: string;
  exportFormat: string;
  userInfo: {
    externalUserId: string;
    email: string;
    name: string;
    roles: string[];
    status: string;
    registrationDate?: string;
    lastLoginDate?: string;
  };
  privacyAcceptances: Array<{
    policyVersion: string;
    acceptanceDate: string;
    ipAddress?: string;
  }>;
  dataRightsRequests: DataRightsRequest[];
  systemUsage: {
    totalLogins: number;
    lastActivityDate?: string;
    preferredLanguage: string;
  };
}

class DataRightsService {
  async getMyRequests(): Promise<DataRightsRequest[]> {
    const response = await httpClient.get<{ success: boolean; data: DataRightsRequest[] }>('/api/DataRights/my-requests');
    return response.data;
  }

  async createRequest(dto: CreateDataRightsRequestDto): Promise<{ success: boolean; message: string; data: DataRightsRequest }> {
    const response = await httpClient.post<{ success: boolean; message: string; data: DataRightsRequest }>('/api/DataRights/request', dto);
    return response;
  }

  async exportMyData(format: 'JSON' | 'PDF' = 'JSON'): Promise<UserPersonalData> {
    const response = await httpClient.get<UserPersonalData>(`/api/DataRights/export-my-data?format=${format}`);
    return response;
  }

  async getAllRequests(): Promise<DataRightsRequest[]> {
    const response = await httpClient.get<{ success: boolean; data: DataRightsRequest[] }>('/api/DataRights/all');
    return response.data;
  }

  // Admin: Mark request as in review
  async markAsInReview(requestId: string): Promise<DataRightsRequest> {
    const response = await httpClient.put<DataRightsRequest>(`/api/DataRights/${requestId}/review`);
    return response;
  }

  // Admin: Complete request with response message
  async completeRequest(requestId: string, responseMessage: string): Promise<DataRightsRequest> {
    const response = await httpClient.put<DataRightsRequest>(`/api/DataRights/${requestId}/complete`, {
      responseMessage
    });
    return response;
  }

  // Admin: Reject request with reason
  async rejectRequest(requestId: string, reason: string): Promise<DataRightsRequest> {
    const response = await httpClient.put<DataRightsRequest>(`/api/DataRights/${requestId}/reject`, {
      reason
    });
    return response;
  }

  // Admin: Get single request details
  async getRequestById(requestId: string): Promise<DataRightsRequest> {
    const response = await httpClient.get<DataRightsRequest>(`/api/DataRights/${requestId}`);
    return response;
  }

  downloadJSON(data: UserPersonalData, filename: string = 'my-personal-data.json') {
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}

export default new DataRightsService();
