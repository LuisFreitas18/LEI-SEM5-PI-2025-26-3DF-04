import API_CONFIG from './config/api.config';
import httpClient from './http/httpClient';
import { AssignUserPayload, InternalUser } from '@/types/user';

export const usersService = {
  fetchAll: async () => {
    console.log('🔍 Fetching all users from:', API_CONFIG.ENDPOINTS.USERS);
    const response = await httpClient.get<InternalUser[]>(API_CONFIG.ENDPOINTS.USERS);
    console.log('✅ Users fetched:', response);
    return response;
  },
  assignRoles: (payload: AssignUserPayload) =>
    httpClient.post<InternalUser>(`${API_CONFIG.ENDPOINTS.USERS}/assign`, payload),
  resendActivation: (userId: string) =>
    httpClient.post<InternalUser>(`${API_CONFIG.ENDPOINTS.USERS}/${encodeURIComponent(userId)}/resend-activation`),
  activate: (token: string) =>
    httpClient.post<InternalUser>(API_CONFIG.ENDPOINTS.USER_ACTIVATE, { token }),
  manualActivate: (userId: string) =>
    httpClient.post<InternalUser>(`${API_CONFIG.ENDPOINTS.USERS}/activate-manual/${encodeURIComponent(userId)}`),
};

export default usersService;
