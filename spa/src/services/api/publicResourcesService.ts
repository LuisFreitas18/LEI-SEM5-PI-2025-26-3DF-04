import httpClient from '../http/httpClient';
import API_CONFIG from '../config/api.config';
import { PublicResourceFile } from '@/types/publicResource.types';

class PublicResourcesService {
  async list(): Promise<PublicResourceFile[]> {
    return httpClient.get<PublicResourceFile[]>(API_CONFIG.ENDPOINTS.PUBLIC_RESOURCES);
  }

  async download(fileName: string): Promise<{ blob: Blob; fileName: string; contentType: string }> {
    const axios = httpClient.getAxiosInstance();
    const safeName = encodeURIComponent(fileName);
    const response = await axios.get(`${API_CONFIG.ENDPOINTS.PUBLIC_RESOURCES}/${safeName}`, {
      responseType: 'blob',
    });

    const contentType = response.headers['content-type'] || 'application/octet-stream';
    return { blob: response.data, fileName, contentType };
  }

  async upload(file: File): Promise<PublicResourceFile> {
    const formData = new FormData();
    formData.append('file', file);

    const axios = httpClient.getAxiosInstance();
    const response = await axios.post<PublicResourceFile>(
      API_CONFIG.ENDPOINTS.PUBLIC_RESOURCES,
      formData,
      {
        headers: {
          // Let the browser set the boundary for multipart
          'Content-Type': undefined as any,
        },
      }
    );

    return response.data;
  }

  async delete(fileName: string): Promise<void> {
    const safeName = encodeURIComponent(fileName);
    await httpClient.delete<void>(`${API_CONFIG.ENDPOINTS.PUBLIC_RESOURCES}/${safeName}`);
  }
}

export const publicResourcesService = new PublicResourcesService();
export default publicResourcesService;
