import httpClient from '../http/httpClient';
import API_CONFIG from '../config/api.config';
import { VesselVisit, CreatingVesselVisitDto, UpdateVesselVisitDto, ApproveVesselVisitDto, RejectVesselVisitDto, Vessel, Dock, StaffMember, Resource, ShippingAgentRepresentative, CreatingShippingAgentRepresentativeDto, ShippingAgentOrganization } from '@/types/vesselVisit.types';

interface VesselVisitFilters {
    vesselId?: string;
    status?: string;
    representative?: string;
    eta?: Date;
    etd?: Date;
    includeDeleted?: boolean;
    onlyDeleted?: boolean;
}

/**
 * VesselVisit Service
 * Handles all vesselVisit-related API calls
 */
class VesselVisitService {

    /**
   * Get all vesselVisits (Shipping Agent Representative, Port Authority Officer)
   */
    // Suporta filtros opcionais via query string (ex: ?vessel=vesselId&status=status&representative=shippingAgentRepresentativeId&eta=etaTime&etd=etdTime&includeDeleted=true&onlyDeleted=true)
    async getAllVesselVisits(filters?: VesselVisitFilters): Promise<VesselVisit[]> {
        // Removes fields empty/undefined
        const params: any = {};
        if (filters?.vesselId?.trim()) params.vessel = filters.vesselId.trim();
        if (filters?.status?.trim()) params.status = filters.status.trim();
        if (filters?.representative?.trim()) params.representative = filters.representative.trim();
        // Convert Date objects to ISO string format for query parameters
        if (filters?.eta) params.eta = new Date(filters.eta).toISOString();
        if (filters?.etd) params.etd = new Date(filters.etd).toISOString();
        if (filters?.includeDeleted !== undefined) params.includeDeleted = filters.includeDeleted;
        if (filters?.onlyDeleted !== undefined) params.onlyDeleted = filters.onlyDeleted;

        return httpClient.get<VesselVisit[]>(
            API_CONFIG.ENDPOINTS.VESSEL_VISITS,
            Object.keys(params).length > 0 ? params : undefined
        );
    }

    /**
     * Get vesselVisit by ID (Shipping Agent Representative, Port Authority Officer)
     */
    async getVesselVisitById(id: string): Promise<VesselVisit> {
        return httpClient.get<VesselVisit>(`${API_CONFIG.ENDPOINTS.VESSEL_VISITS}/${id}`);
    }

    /**
     * Get vesselVisits by Representative's Organization (Shipping Agent Representative, Port Authority Officer)
     */
    async getVesselVisitByRepresentativesOrganization(representativeId: string, filters?: VesselVisitFilters): Promise<VesselVisit[]> {
        // Removes fields empty/undefined
        const params: any = {};
        if (filters?.vesselId?.trim()) params.vessel = filters.vesselId.trim();
        if (filters?.status?.trim()) params.status = filters.status.trim();
        if (filters?.representative?.trim()) params.representative = filters.representative.trim();
        // Convert Date objects to ISO string format for query parameters
        if (filters?.eta) params.eta = new Date(filters.eta).toISOString();
        if (filters?.etd) params.etd = new Date(filters.etd).toISOString();
        if (filters?.includeDeleted !== undefined) params.includeDeleted = filters.includeDeleted;
        if (filters?.onlyDeleted !== undefined) params.onlyDeleted = filters.onlyDeleted;

        return httpClient.get<VesselVisit[]>(`${API_CONFIG.ENDPOINTS.VESSEL_VISITS}/by-representatives-organization/${representativeId}`, 
            Object.keys(params).length > 0 ? params : undefined
        );
    }

    /**
     * Create new vesselVisit (Shipping Agent Representative)
     */
    async createVesselVisit(vesselVisit: Partial<CreatingVesselVisitDto>): Promise<VesselVisit> {
        // Clean up undefined values - backend expects null or valid objects
        const cleanedData = {
            ...vesselVisit,
            // Convert Date objects or datetime-local strings to ISO strings
            eta: vesselVisit.eta instanceof Date ? vesselVisit.eta.toISOString() : (vesselVisit.eta ? new Date(vesselVisit.eta).toISOString() : vesselVisit.eta),
            etd: vesselVisit.etd instanceof Date ? vesselVisit.etd.toISOString() : (vesselVisit.etd ? new Date(vesselVisit.etd).toISOString() : vesselVisit.etd),
            cargoManifestLoading: vesselVisit.cargoManifestLoading || null,
            cargoManifestUnloading: vesselVisit.cargoManifestUnloading || null,
            staffMemberIds: vesselVisit.staffMemberIds || [],
            resourceIds: vesselVisit.resourceIds || []
        };
//        console.log('🔍 Service sending data:', cleanedData);
        return httpClient.post<VesselVisit>(API_CONFIG.ENDPOINTS.VESSEL_VISITS, cleanedData);
    }

    /**
     * Update vesselVisit (Shipping Agent Representative)
     */
    async updateVesselVisit(id: string, vesselVisit: Partial<UpdateVesselVisitDto>): Promise<VesselVisit> {
        // Clean up undefined values - backend expects null or valid objects
        const cleanedData = {
            ...vesselVisit,
            // Convert Date objects or datetime-local strings to ISO strings
            eta: vesselVisit.eta instanceof Date ? vesselVisit.eta.toISOString() : (vesselVisit.eta ? new Date(vesselVisit.eta).toISOString() : vesselVisit.eta),
            etd: vesselVisit.etd instanceof Date ? vesselVisit.etd.toISOString() : (vesselVisit.etd ? new Date(vesselVisit.etd).toISOString() : vesselVisit.etd),
            cargoManifestLoading: vesselVisit.cargoManifestLoading || null,
            cargoManifestUnloading: vesselVisit.cargoManifestUnloading || null,
            dockId: vesselVisit.dockId || null,
            staffMemberIds: vesselVisit.staffMemberIds || [],
            resourceIds: vesselVisit.resourceIds || []
        };
        return httpClient.put<VesselVisit>(`${API_CONFIG.ENDPOINTS.VESSEL_VISITS}/${id}`, cleanedData);
    }

    /**
     * Approve vesselVisit (Port Authority Officer)
     */
    async approveVesselVisit(id: string, approveData: ApproveVesselVisitDto): Promise<VesselVisit> {
        return httpClient.post<VesselVisit>(`${API_CONFIG.ENDPOINTS.VESSEL_VISITS}/${id}/approve`, approveData);
    }

    /**
     * Reject vesselVisit (Port Authority Officer)
     */
    async rejectVesselVisit(id: string, rejectData: RejectVesselVisitDto): Promise<VesselVisit> {
        return httpClient.post<VesselVisit>(`${API_CONFIG.ENDPOINTS.VESSEL_VISITS}/${id}/reject`, rejectData);
    }

    /**
     * Hard Delete vesselVisit (Administrator only)
     */
    async hardDeleteVesselVisit(id: string): Promise<VesselVisit> {
        return httpClient.delete<VesselVisit>(`${API_CONFIG.ENDPOINTS.VESSEL_VISITS}/${id}/hard`);
    }

    /**
     * Soft Delete vesselVisit (Port Authority Officer)
     */
    async softDeleteVesselVisit(id: string): Promise<VesselVisit> {
        return httpClient.delete<VesselVisit>(`${API_CONFIG.ENDPOINTS.VESSEL_VISITS}/${id}/soft`);
    }

    /**
     * Restore vesselVisit (Port Authority Officer)
     */
    async restoreVesselVisit(id: string): Promise<VesselVisit> {
        return httpClient.patch<VesselVisit>(`${API_CONFIG.ENDPOINTS.VESSEL_VISITS}/${id}/restore`);
    }



    /**
   * Get all vesselVisit
   */
    async getAllVessels(): Promise<Vessel[]> {
        return httpClient.get<Vessel[]>(API_CONFIG.ENDPOINTS.VESSELS);
    }

    /**
     * Get all docks
     */
    async getAllDocks(): Promise<Dock[]> {
        return httpClient.get<Dock[]>(API_CONFIG.ENDPOINTS.DOCKS);
    }

    /**
     * Get all staff members
     */
    async getAllStaffMembers(): Promise<StaffMember[]> {
        return httpClient.get<StaffMember[]>(API_CONFIG.ENDPOINTS.STAFF_MEMBERS);
    }

    /**
     * Get all resources
     */
    async getAllResources(): Promise<Resource[]> {
        return httpClient.get<Resource[]>(API_CONFIG.ENDPOINTS.RESOURCES);
    }

    /**
     * Get all shipping agent representatives
     */
    async getAllShippingAgentRepresentatives(): Promise<ShippingAgentRepresentative[]> {
        return httpClient.get<ShippingAgentRepresentative[]>(API_CONFIG.ENDPOINTS.SHIPPING_AGENT_REPRESENTATIVES);
    }

    /**
     * Create new shipping agent representative
     */
    async createShippingAgentRepresentative(representative: Partial<CreatingShippingAgentRepresentativeDto>): Promise<ShippingAgentRepresentative> {
        return httpClient.post<ShippingAgentRepresentative>(API_CONFIG.ENDPOINTS.SHIPPING_AGENT_REPRESENTATIVES, representative);
    }

    /**
     * Get all shipping agent organizations
     */
    async getAllShippingAgentOrganizations(): Promise<ShippingAgentOrganization[]> {
        return httpClient.get<ShippingAgentOrganization[]>(API_CONFIG.ENDPOINTS.SHIPPING_AGENT_ORGANIZATIONS);
    }

}

export const vesselVisitService = new VesselVisitService();
export default vesselVisitService;