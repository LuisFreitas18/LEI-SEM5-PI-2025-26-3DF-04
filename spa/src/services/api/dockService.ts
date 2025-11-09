import httpClient from '../http/httpClient';
import { API_CONFIG } from '../config/api.config';
import { Dock, CreatingDockDto, SearchDock } from '@/types/dock.types';

class DockService {
  /**
   * Get all docks with optional filters
   */
  async getAllDocks(filters?: SearchDock): Promise<Dock[]> {
    const params: Record<string, string> = {};
    
    if (filters?.name?.trim()) {
      params.name = filters.name.trim();
    }
    if (filters?.location?.trim()) {
      params.location = filters.location.trim();
    }
    if (filters?.vesselTypeName?.trim()) {
      params.vesselTypeName = filters.vesselTypeName.trim();
    }
    
    return httpClient.get<Dock[]>(
      API_CONFIG.ENDPOINTS.DOCKS,
      Object.keys(params).length > 0 ? params : undefined
    );
  }

  /**
   * Get dock by ID
   */
  async getDockById(id: string): Promise<Dock> {
    return httpClient.get<Dock>(`${API_CONFIG.ENDPOINTS.DOCKS}/${id}`);
  }

  /**
   * Create new dock
   */
  async createDock(dock: CreatingDockDto): Promise<Dock> {
    return httpClient.post<Dock>(API_CONFIG.ENDPOINTS.DOCKS, dock);
  }

  /**
   * Atualizar doca existente
   */
  async updateDock(id: string, dock: Dock): Promise<Dock> {
    return httpClient.put<Dock>(`${API_CONFIG.ENDPOINTS.DOCKS}/${id}`, dock);
  }

  /**
   * Apagar doca (hard delete)
   */
  async deleteDock(id: string): Promise<Dock> {
    return httpClient.delete<Dock>(`${API_CONFIG.ENDPOINTS.DOCKS}/${id}/hard`);
  }
}

export const dockService = new DockService();
export default dockService;