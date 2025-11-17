import httpClient from '../../../../services/http/httpClient';
import { API_CONFIG } from '../../../../services/config/api.config';
import { DockPortView} from '../../types/dockPortView.types';

const PORT_VIEW_SUFFIX = '/port-view';

class DockPortViewService {

  /**
   * Get all docks 
   */
  async getAllDocks(): Promise<DockPortView[]> {
    return httpClient.get<DockPortView[]>(`${API_CONFIG.ENDPOINTS.DOCKS}${PORT_VIEW_SUFFIX}`);
  }

  /**
   * Get dock by ID
   */
  async getDockById(id: string): Promise<DockPortView> {
    return httpClient.get<DockPortView>(`${API_CONFIG.ENDPOINTS.DOCKS}${PORT_VIEW_SUFFIX}/${id}`);
  }
}

export const dockPortViewService = new DockPortViewService();
export default dockPortViewService;
