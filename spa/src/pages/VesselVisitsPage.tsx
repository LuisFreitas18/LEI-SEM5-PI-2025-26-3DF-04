import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { vesselVisitService } from '@/services';
import { VesselVisit, CreatingVesselVisitDto, UpdateVesselVisitDto, VisitStatusEnum, Vessel, Dock, StaffMember, Resource, CargoTypeEnum } from '@/types/vesselVisit.types';
import { useAuth } from '@/contexts/AuthContext';
import './VesselVisitsPage.css';

/**
 * VesselVisits Page
 * Displays and manages vessel visits
 * Role-based permissions:
 * - ShippingAgentRepresentative: Create, Edit (InProgress only), Remove
 * - PortAuthorityOfficer: Approve, Reject
 * - Administrator: Full access
 */

const VesselVisitsPage = () => {
  const { hasRole, user } = useAuth();
  const { t } = useTranslation();

  // Role based permissions
  const isPortOfficer = hasRole('PortAuthorityOfficer');
  const isShippingAgent = hasRole('ShippingAgentRepresentative');
  const isAdmin = hasRole('Administrator');

  const canCreate = isShippingAgent || isAdmin;
  const canEdit = isShippingAgent || isAdmin;
  const canApprove = isPortOfficer || isAdmin;
  const canReject = isPortOfficer || isAdmin;
  const canDelete = isPortOfficer || isAdmin;

  // State management
  const [vesselVisits, setVesselVisits] = useState<VesselVisit[]>([]);
  const [vessels, setVessels] = useState<Vessel[]>([]);
  const [docks, setDocks] = useState<Dock[]>([]);
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [shippingAgentRepresentatives, setShippingAgentRepresentatives] = useState<any[]>([]);
  const [shippingAgentOrganizations, setShippingAgentOrganizations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingVisit, setEditingVisit] = useState<VesselVisit | null>(null);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [showResourcesModal, setShowResourcesModal] = useState(false);
  const [showCargoLoadingModal, setShowCargoLoadingModal] = useState(false);
  const [showCargoUnloadingModal, setShowCargoUnloadingModal] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState<VesselVisit | null>(null);
  const [selectedDock, setSelectedDock] = useState<string>('');
  const [rejectionReason, setRejectionReason] = useState<string>('');
  const [searchFilters, setSearchFilters] = useState({
    vesselId: '',
    status: '',
    representative: '',
    eta: undefined as Date | undefined,
    etd: undefined as Date | undefined,
    includeDeleted: false,
    onlyDeleted: false,
    viewOrganizationVisits: false,
  });

  // Cargo manifest state for modals
  const [cargoManifestForm, setCargoManifestForm] = useState({
    numberOfContainers: 0,
    isDangerousCargo: false,
    cargoType: CargoTypeEnum.General,
    containerISO: [] as string[]
  });
  const [tempContainerISO, setTempContainerISO] = useState('');

  const [formData, setFormData] = useState<CreatingVesselVisitDto>({
    visitId: '',
    eta: '',
    etd: '',
    cargoManifestLoading: null,
    cargoManifestUnloading: null,
    vesselId: '',
    staffMemberIds: [],
    resourceIds: [],
    shippingAgentRepresentativeId: ''
  });

  const [updateFormData, setUpdateFormData] = useState<UpdateVesselVisitDto>({
    visitId: '',
    eta: '',
    etd: '',
    visitStatus: VisitStatusEnum.InProgress,
    rejectionReason: '',
    decisionLogs: [],
    cargoManifestLoading: null,
    cargoManifestUnloading: undefined,
    vesselId: '',
    dockId: '',
    staffMemberIds: [],
    resourceIds: [],
    shippingAgentRepresentativeId: ''
  });

  useEffect(() => {
    const initializeData = async () => {
      try {
        // ✅ Load dependencies first (in parallel)
        await Promise.all([
          loadVessels(),
          loadDocks(),
          loadStaffMembers(),
          loadResources(),
          loadShippingAgentRepresentatives(),
          loadShippingAgentOrganizations()
        ]);

        await loadVesselVisits();
      } catch (err) {
        console.error('❌ Error loading initial data:', err);
        setError('Failed to load initial data');
      }
    };

    initializeData();
  }, []);

  // Separate effect to initialize representative after data is loaded
  useEffect(() => {
    const initializeRepresentative = async () => {
      if (shippingAgentRepresentatives.length > 0 && user?.profile?.email) {
        const rep = await getShippingAgentRepresentativeFromSession();
        if (rep?.id) {
          setFormData(prev => ({
            ...prev,
            shippingAgentRepresentativeId: rep.id
          }));
        }
      }
    };

    initializeRepresentative();
  }, [shippingAgentRepresentatives, user?.profile?.email]);

  const loadVesselVisits = async (filters?: any) => {
    try {
      setLoading(true);
      setError(null);
      // Default: exclude deleted visits unless explicitly requested
      const filtersWithDefault = {
        includeDeleted: false,
        ...filters
      };
      const data = await vesselVisitService.getAllVesselVisits(filtersWithDefault);
      setVesselVisits(data);
      console.log('Loaded vessel visits:', data);
    } catch (err: any) {
      setError('Failed to load vessel visits');
      console.error('Error loading vessel visits:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadVessels = async () => {
    try {
      const data = await vesselVisitService.getAllVessels();
      setVessels(data);
    } catch (err) {
      console.error('Error loading vessels:', err);
    }
  };

  const loadDocks = async () => {
    try {
      const data = await vesselVisitService.getAllDocks();
      setDocks(data);
    } catch (err) {
      console.error('Error loading docks:', err);
    }
  };

  const loadStaffMembers = async () => {
    try {
      const data = await vesselVisitService.getAllStaffMembers();
      setStaffMembers(data);
    } catch (err) {
      console.error('Error loading staff members:', err);
    }
  };

  const loadResources = async () => {
    try {
      const data = await vesselVisitService.getAllResources();
      setResources(data);
    } catch (err) {
      console.error('Error loading resources:', err);
    }
  };

  const loadShippingAgentRepresentatives = async () => {
    try {
      const data = await vesselVisitService.getAllShippingAgentRepresentatives();
      setShippingAgentRepresentatives(data);
    } catch (err) {
      console.error('Error loading shipping agent representatives:', err);
    }
  };

  const loadShippingAgentOrganizations = async () => {
    try {
      const data = await vesselVisitService.getAllShippingAgentOrganizations();
      setShippingAgentOrganizations(data);
    } catch (err) {
      console.error('Error loading shipping agent organizations:', err);
    }
  };

  const getShippingAgentRepresentativeFromSession = async (): Promise<any | null> => {
    try {
      // Validate user session
      if (!user?.profile?.email) {
        console.error('❌ No user email found in session');
        setError('User session not found. Please login again.');
        return null;
      }

      // Check if representatives are loaded
      if (!shippingAgentRepresentatives || shippingAgentRepresentatives.length === 0) {
        console.warn('⚠️ Representatives not loaded yet, skipping search');
        return null;
      }

      // Search for existing representative
      let repIdGotFromEmail = null;

      for (const rep of shippingAgentRepresentatives) {
        if (rep.email === user.profile.email) {
          repIdGotFromEmail = rep.id;
          break;
        }
      }

      if (repIdGotFromEmail) {
        console.log('✅ Shipping agent representative found:', repIdGotFromEmail, user.profile.email);
        return repIdGotFromEmail;
      }

      // Representative not found
      if (isShippingAgent) {
        console.warn('⚠️ Representative not found for email:', user.profile.email);
        setError('You are not registered as a Representative within an Organization. Please contact a port authority for assistance.');
      }

      return null;


      /*
      console.warn('⚠️ No shipping agent representative found for user:', user.profile.email);
      console.log(`🔄 Attempting to create new representative with email ${user.profile.email}...`);

      const newRepresentative = {
        name: user.profile.name || 'New Representative',
        citizenId: `TEMP-${Date.now()}`,
        nacionality: 'Portugal',
        email: user.profile.email,
        phoneNumber: 'not-provided'
      };

      const createdRep = await vesselVisitService.createShippingAgentRepresentative(newRepresentative);

      console.log('✅ Representative created successfully:', createdRep);
      setShippingAgentRepresentatives(prev => [...prev, createdRep]);
      setSuccessMessage('Shipping agent representative created successfully!');

      return createdRep;
      */

    } catch (err: any) {
      console.error('❌ Error in getShippingAgentRepresentativeFromSession:', err);
      const errorMessage = err.response?.data?.Message || err.response?.data?.message ||
        'Failed to get or create shipping agent representative';
      setError(errorMessage);
      return null;
    }
  };

  const getShippingAgentOrganizationByRepresentative = (shippingAgentRepresentativeId: string): any | null => {
    try {
      if (!shippingAgentRepresentativeId || shippingAgentRepresentativeId.trim() === '') {
        console.warn('⚠️ Invalid representative ID provided');
        return null;
      }

      if (!shippingAgentOrganizations || shippingAgentOrganizations.length === 0) {
        console.warn('⚠️ Organizations not loaded yet, skipping search');
        return null;
      }

      // Handle both string and object IDs
      const normalizedRepId = typeof shippingAgentRepresentativeId === 'object' &&
        (shippingAgentRepresentativeId as any)?.value
        ? (shippingAgentRepresentativeId as any).value
        : shippingAgentRepresentativeId;

      // Search for organization
      const organization = shippingAgentOrganizations.find(org => {
        if (!org.representatives || !Array.isArray(org.representatives)) {
          return false;
        }

        return org.representatives.some((rep: any) => {
          const repId = typeof rep.id === 'object' && rep.id?.value ? rep.id.value : rep.id;
          return repId === normalizedRepId;
        });
      });

      if (organization) {
        //        console.log('✅ Organization found for representative:', organization);
        return organization;
      }

      console.warn('⚠️ No organization found for representative ID:', normalizedRepId);
      return null;

    } catch (err) {
      console.error('❌ Error in getShippingAgentOrganizationByRepresentative:', err);
      return null;
    }
  };

  const handleSearch = async () => {
    const filters: any = {};
    if (searchFilters.vesselId) filters.vesselId = searchFilters.vesselId;
    if (searchFilters.status) {
      switch (searchFilters.status) {
        case 'InProgress':
          filters.status = VisitStatusEnum.InProgress;
          break;
        case 'Submitted':
          filters.status = VisitStatusEnum.Submitted;
          break;
        case 'Approved':
          filters.status = VisitStatusEnum.Approved;
          break;
        case 'Rejected':
          filters.status = VisitStatusEnum.Rejected;
          break;
        default:
          break;
      }
    }
    if (searchFilters.representative) filters.representative = searchFilters.representative;
    if (searchFilters.eta) filters.eta = searchFilters.eta;
    if (searchFilters.etd) filters.etd = searchFilters.etd;
    if (searchFilters.includeDeleted) filters.includeDeleted = searchFilters.includeDeleted;
    if (searchFilters.onlyDeleted) filters.onlyDeleted = searchFilters.onlyDeleted;

    let vId = null
    for (const vessel of vessels) {
      if (vessel.vesselName === searchFilters.vesselId) {
        vId = vessel.id;
        break;
      }
    }

    if (vId) {
      //      console.log('🔍 Found vessel ID for search:', vId, 'for', searchFilters.vesselId);
      filters.vesselId = vId;
    }

    const representativeId = shippingAgentRepresentatives.find(rep => {
      const repName = typeof rep.email === 'object' && rep.email?.value ? rep.email.value : rep.email;
      return repName === searchFilters.representative.trim();
    })?.id;

    if (representativeId) {
      filters.representative = representativeId;
    }

    // Check if should search by organization visits
    if (searchFilters.viewOrganizationVisits && representativeId) {
      try {
        setLoading(true);
        setError(null);
        const data = await vesselVisitService.getVesselVisitByRepresentativesOrganization(representativeId, filters);
        setVesselVisits(data);
        console.log('Loaded organization vessel visits:', data);
      } catch (err: any) {
        setError('Failed to load organization vessel visits');
        console.error('Error loading organization vessel visits:', err);
      } finally {
        setLoading(false);
      }
      return;
    }

    if (Object.keys(filters).length === 0) {
      loadVesselVisits();
    } else {
      loadVesselVisits(filters);
    }
  };

  const handleClearSearch = () => {
    setSearchFilters({ vesselId: '', status: '', representative: '', eta: undefined, etd: undefined, includeDeleted: false, onlyDeleted: false, viewOrganizationVisits: false });
    loadVesselVisits();
  };

  const handleFilterChange = (field: string, value: string | boolean) => {
    // Handle datetime-local inputs for ETA and ETD
    if (field === 'eta' || field === 'etd') {
      setSearchFilters(prev => ({
        ...prev,
        [field]: value ? new Date(value as string) : undefined
      }));
    } else {
      setSearchFilters(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  // Form handlers
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (editingVisit) {
      setUpdateFormData(prev => ({
        ...prev,
        [name]: value
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (editingVisit) {
      setUpdateFormData(prev => ({
        ...prev,
        [name]: value
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    try {
      if (editingVisit) {
        // Automatically set status to InProgress when editing
        const normalizedVesselId = typeof updateFormData.vesselId === 'object' && (updateFormData.vesselId as any)?.value
          ? (updateFormData.vesselId as any).value
          : updateFormData.vesselId;
        
        const normalizedRepId = typeof updateFormData.shippingAgentRepresentativeId === 'object' && (updateFormData.shippingAgentRepresentativeId as any)?.value
          ? (updateFormData.shippingAgentRepresentativeId as any).value
          : updateFormData.shippingAgentRepresentativeId;
        
        // Handle dockId: convert empty string to undefined
        const normalizedDockId = updateFormData.dockId && updateFormData.dockId.trim() !== '' 
          ? updateFormData.dockId 
          : undefined;
        
        const updateData = {
          ...updateFormData,
          visitStatus: VisitStatusEnum.InProgress,
          vesselId: normalizedVesselId,
          dockId: normalizedDockId,
          shippingAgentRepresentativeId: normalizedRepId,
          rejectionReason: ''
        };

        console.log('📤 Updating vessel visit with data:', updateData);
        await vesselVisitService.updateVesselVisit(editingVisit.id, updateData);
        setSuccessMessage(`Vessel visit "${updateFormData.visitId}" updated successfully!`);
      } else {

        const repId = await getShippingAgentRepresentativeFromSession();
        formData.shippingAgentRepresentativeId = repId || '';

        // Validate shippingAgentRepresentativeId for non-admin users
        if (!formData.shippingAgentRepresentativeId) {
          setError('To create a vessel visit you must be registered as a Shipping Agent Representative and within an Organization.');
          return;
        }

//        console.log('📤 Creating vessel visit with data:', formData);
        await vesselVisitService.createVesselVisit(formData);
        setSuccessMessage(`Vessel visit "${formData.visitId}" created successfully!`);
      }

      setShowForm(false);
      setEditingVisit(null);
      resetForm();
      await loadVesselVisits();
    } catch (err: any) {
      const errorMessage = err.response?.data?.Message || err.response?.data?.message ||
        err.message || `Failed to ${editingVisit ? 'update' : 'create'} vessel visit.`;
      setError(errorMessage);
    }
  };

  const handleEdit = (visit: VesselVisit) => {
    if (!canEdit || (visit.visitStatus !== VisitStatusEnum.InProgress && visit.visitStatus !== VisitStatusEnum.Rejected)) return;

    // Check if user can edit this specific visit
    if (!canEditVisit(visit)) {
      setError('You can only edit vessel visits from your organization.');
      return;
    }

    setEditingVisit(visit);
    // Use updateFormData for editing, automatically set status to InProgress

    // Normalize IDs to strings (handle both string and object with value property)
    const normalizeId = (id: any): string => {
      if (!id) return '';
      return typeof id === 'object' && id?.value ? id.value : id;
    };

    setUpdateFormData({
      visitId: visit.visitId,
      eta: visit.eta,
      etd: visit.etd,
      visitStatus: VisitStatusEnum.InProgress,
      rejectionReason: '',
      decisionLogs: visit.decisionLogs || [],
      cargoManifestLoading: visit.cargoManifestLoading,
      cargoManifestUnloading: visit.cargoManifestUnloading,
      vesselId: normalizeId(visit.vessel?.id),
      dockId: normalizeId(visit.dock?.id),
      staffMemberIds: visit.staffMembers?.map(s => normalizeId(s.id)) || [],
      resourceIds: visit.resources?.map(r => normalizeId(r.id)) || [],
      shippingAgentRepresentativeId: normalizeId(visit.shippingAgentRepresentative?.id)
    });
    setShowForm(true);
    setError(null);
  };

  const handleApprove = (visit: VesselVisit) => {
    if (!canApprove || (visit.visitStatus !== VisitStatusEnum.InProgress && visit.visitStatus !== VisitStatusEnum.Rejected)) return;

    setSelectedVisit(visit);

    if (!selectedDock) {
      setSelectedDock('');
    }
    setShowApproveModal(true);
  };

  const confirmApprove = async () => {
    console.log('🔍 Debugging approval:', {
      selectedVisit: selectedVisit?.visitId,
      selectedDock: selectedDock,
      selectedDockType: typeof selectedDock
    });

    if (!selectedVisit) {
      setError('No visit selected');
      return;
    }

    if (!selectedDock || selectedDock.trim() === '') {
      setError('Please select a dock');
      return;
    }

    try {
      const approvalData = {
        dockId: selectedDock.trim(),
        officerId: user?.profile?.email || ''
      };

      console.log('📤 Sending approval data:', approvalData);

      await vesselVisitService.approveVesselVisit(selectedVisit.id, approvalData);
      setSuccessMessage(`Vessel visit "${selectedVisit.visitId}" approved successfully!`);

      setShowApproveModal(false);
      setSelectedVisit(null);
      setSelectedDock('');
      await loadVesselVisits();
    } catch (err: any) {
      console.error('❌ Approval error:', err);
      setError(err.response?.data?.Message || 'Failed to approve vessel visit');
    }
  };

  const handleReject = (visit: VesselVisit) => {
    if (!canReject || (visit.visitStatus !== VisitStatusEnum.InProgress && visit.visitStatus !== VisitStatusEnum.Approved)) return;

    setSelectedVisit(visit);
    setRejectionReason('');
    setShowRejectModal(true);
  };

  const confirmReject = async () => {
    if (!selectedVisit || !rejectionReason.trim()) {
      setError('Please provide a rejection reason');
      return;
    }

    try {
      await vesselVisitService.rejectVesselVisit(selectedVisit.id, {
        rejectionReason: rejectionReason,
        officerId: user?.profile?.email || ''
      });
      setSuccessMessage(`Vessel visit "${selectedVisit.visitId}" rejected.`);
      setShowRejectModal(false);
      setSelectedVisit(null);
      setRejectionReason('');
      await loadVesselVisits();
    } catch (err: any) {
      setError(err.response?.data?.Message || 'Failed to reject vessel visit');
    }
  };

  const handleDelete = async (visit: VesselVisit) => {
    if (!canDelete) return;

    // If already deleted, restore it
    if (visit.isDeleted) {
      if (!window.confirm(`Are you sure you want to restore vessel visit "${visit.visitId}"?`)) {
        return;
      }

      try {
        await vesselVisitService.restoreVesselVisit(visit.id);
        setSuccessMessage(`Vessel visit "${visit.visitId}" restored successfully!`);
        await loadVesselVisits();
      } catch (err: any) {
        setError(err.response?.data?.Message || 'Failed to restore vessel visit');
      }
      return;
    }

    // Otherwise, soft delete it
    if (!window.confirm(t('vesselVisits.confirmRemove', { visitId: visit.visitId }))) {
      return;
    }

    try {
      await vesselVisitService.softDeleteVesselVisit(visit.id);
      setSuccessMessage(`Vessel visit "${visit.visitId}" cancelled successfully!`);
      await loadVesselVisits();
    } catch (err: any) {
      setError(err.response?.data?.Message || 'Failed to remove vessel visit');
    }
  };

  const resetForm = async () => {
    var repId = await getShippingAgentRepresentativeFromSession();

    setFormData({
      visitId: '',
      eta: '',
      etd: '',
      cargoManifestLoading: undefined,
      cargoManifestUnloading: undefined,
      vesselId: '',
      staffMemberIds: [],
      resourceIds: [],
      shippingAgentRepresentativeId: repId || ''
    });
    setUpdateFormData({
      visitId: '',
      eta: '',
      etd: '',
      visitStatus: VisitStatusEnum.InProgress,
      rejectionReason: '',
      decisionLogs: [],
      cargoManifestLoading: undefined,
      cargoManifestUnloading: undefined,
      vesselId: '',
      dockId: '',
      staffMemberIds: [],
      resourceIds: [],
      shippingAgentRepresentativeId: ''
    });
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingVisit(null);
    resetForm();
    setError(null);
    setSuccessMessage(null);
  };

  // Helper functions
  const canEditVisit = (visit: VesselVisit): boolean => {
    // Admin can edit all visits
    if (isAdmin) return true;
    
    // Non-shipping agents cannot edit
    if (!isShippingAgent) return false;
    
    // Get current user's representative ID
    const currentUserRepId = shippingAgentRepresentatives.find(rep => 
      rep.email === user?.profile?.email
    )?.id;

    if (!currentUserRepId) return false;

    // Get current user's organization
    const currentUserOrganization = getShippingAgentOrganizationByRepresentative(currentUserRepId);
    
    // Get visit's representative ID
    const visitRepresentativeId = typeof visit.shippingAgentRepresentative?.id === 'object' && 
      (visit.shippingAgentRepresentative.id as any)?.value 
      ? (visit.shippingAgentRepresentative.id as any).value 
      : visit.shippingAgentRepresentative?.id;

    // Get visit's organization
    const visitOrganization = getShippingAgentOrganizationByRepresentative(visitRepresentativeId);

    // Can edit if same organization
    if (currentUserOrganization && visitOrganization) {
      const currentOrgId = typeof currentUserOrganization.id === 'object' && 
        (currentUserOrganization.id as any)?.value 
        ? (currentUserOrganization.id as any).value 
        : currentUserOrganization.id;
      
      const visitOrgId = typeof visitOrganization.id === 'object' && 
        (visitOrganization.id as any)?.value 
        ? (visitOrganization.id as any).value 
        : visitOrganization.id;

      return currentOrgId === visitOrgId;
    }

    // Fallback: can edit own visits
    return visitRepresentativeId === currentUserRepId;
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadgeClass = (status: VisitStatusEnum) => {
    switch (status) {
      case VisitStatusEnum.Approved: return 'status-approved';
      case VisitStatusEnum.Rejected: return 'status-rejected';
      case VisitStatusEnum.InProgress: return 'status-inprogress';
      default: return '';
    }
  };

  const handleStaffToggle = (staffId: string) => {
    if (editingVisit) {
      setUpdateFormData(prev => {
        const currentStaffIds = prev.staffMemberIds || [];
        const isSelected = currentStaffIds.includes(staffId);

        if (isSelected) {
          return {
            ...prev,
            staffMemberIds: currentStaffIds.filter(id => id !== staffId)
          };
        } else {
          return {
            ...prev,
            staffMemberIds: [...currentStaffIds, staffId]
          };
        }
      });
    } else {
      setFormData(prev => {
        const currentStaffIds = prev.staffMemberIds || [];
        const isSelected = currentStaffIds.includes(staffId);

        if (isSelected) {
          return {
            ...prev,
            staffMemberIds: currentStaffIds.filter(id => id !== staffId)
          };
        } else {
          return {
            ...prev,
            staffMemberIds: [...currentStaffIds, staffId]
          };
        }
      });
    }
  };

  const handleResourceToggle = (resourceId: string) => {
    if (editingVisit) {
      setUpdateFormData(prev => {
        const currentResourceIds = prev.resourceIds || [];
        const isSelected = currentResourceIds.includes(resourceId);

        if (isSelected) {
          return {
            ...prev,
            resourceIds: currentResourceIds.filter(id => id !== resourceId)
          };
        } else {
          return {
            ...prev,
            resourceIds: [...currentResourceIds, resourceId]
          };
        }
      });
    } else {
      setFormData(prev => {
        const currentResourceIds = prev.resourceIds || [];
        const isSelected = currentResourceIds.includes(resourceId);

        if (isSelected) {
          return {
            ...prev,
            resourceIds: currentResourceIds.filter(id => id !== resourceId)
          };
        } else {
          return {
            ...prev,
            resourceIds: [...currentResourceIds, resourceId]
          };
        }
      });
    }
  };

  // Cargo Manifest Handlers
  const openCargoLoadingModal = () => {
    const currentData = editingVisit ? updateFormData : formData;
    const cargoData = currentData.cargoManifestLoading;

    if (cargoData && typeof cargoData === 'object') {
      const cargo = cargoData as any;
//      console.log('📦 Loading existing cargo into modal:', cargo);
      const containerISO = cargo.containerISO || [];
      setCargoManifestForm({
        numberOfContainers: containerISO.length,
        isDangerousCargo: cargo.isDangerousCargo || false,
        cargoType: cargo.cargoType || CargoTypeEnum.General,
        containerISO: containerISO
      });
    } else {
      console.log('📦 No existing cargo found, using defaults');
      setCargoManifestForm({
        numberOfContainers: 0,
        isDangerousCargo: false,
        cargoType: CargoTypeEnum.General,
        containerISO: []
      });
    }
    setTempContainerISO('');
    setShowCargoLoadingModal(true);
  };

  const openCargoUnloadingModal = () => {
    const currentData = editingVisit ? updateFormData : formData;
    const cargoData = currentData.cargoManifestUnloading;

    if (cargoData && typeof cargoData === 'object') {
      const cargo = cargoData as any;
//      console.log('📤 Loading existing cargo into modal:', cargo);
      const containerISO = cargo.containerISO || [];
      setCargoManifestForm({
        numberOfContainers: containerISO.length,
        isDangerousCargo: cargo.isDangerousCargo || false,
        cargoType: cargo.cargoType || CargoTypeEnum.General,
        containerISO: containerISO
      });
    } else {
      console.log('📤 No existing cargo found, using defaults');
      setCargoManifestForm({
        numberOfContainers: 0,
        isDangerousCargo: false,
        cargoType: CargoTypeEnum.General,
        containerISO: []
      });
    }
    setTempContainerISO('');
    setShowCargoUnloadingModal(true);
  };

  const handleAddContainerISO = () => {
    if (tempContainerISO.trim()) {
      setCargoManifestForm(prev => {
        const newContainerISO = [...prev.containerISO, tempContainerISO.trim()];
        return {
          ...prev,
          containerISO: newContainerISO,
          numberOfContainers: newContainerISO.length
        };
      });
      setTempContainerISO('');
    }
  };

  const handleRemoveContainerISO = (index: number) => {
    setCargoManifestForm(prev => {
      const newContainerISO = prev.containerISO.filter((_, idx) => idx !== index);
      return {
        ...prev,
        containerISO: newContainerISO,
        numberOfContainers: newContainerISO.length
      };
    });
  };

  const handleSaveCargoLoading = () => {
    // Allow saving empty cargo manifest (clearing all containers)
    const cargoData = cargoManifestForm.containerISO.length === 0 
      ? null 
      : cargoManifestForm as any;

    if (editingVisit) {
      setUpdateFormData(prev => ({
        ...prev,
        cargoManifestLoading: cargoData
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        cargoManifestLoading: cargoData
      }));
    }

    setShowCargoLoadingModal(false);
    setSuccessMessage(cargoData ? 'Cargo loading manifest saved successfully' : 'Cargo loading manifest cleared');
  };

  const handleSaveCargoUnloading = () => {
    // Allow saving empty cargo manifest (clearing all containers)
    const cargoData = cargoManifestForm.containerISO.length === 0 
      ? null 
      : cargoManifestForm as any;

    if (editingVisit) {
      setUpdateFormData(prev => ({
        ...prev,
        cargoManifestUnloading: cargoData
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        cargoManifestUnloading: cargoData
      }));
    }

    setShowCargoUnloadingModal(false);
    setSuccessMessage(cargoData ? 'Cargo unloading manifest saved successfully' : 'Cargo unloading manifest cleared');
  };

  const handleClearCargoLoading = () => {
    // Reset form to initial state without closing modal
    setCargoManifestForm({
      numberOfContainers: 0,
      isDangerousCargo: false,
      cargoType: CargoTypeEnum.General,
      containerISO: []
    });
    setTempContainerISO('');
    setSuccessMessage('Cargo loading manifest fields cleared');
  };

  const handleClearCargoUnloading = () => {
    // Reset form to initial state without closing modal
    setCargoManifestForm({
      numberOfContainers: 0,
      isDangerousCargo: false,
      cargoType: CargoTypeEnum.General,
      containerISO: []
    });
    setTempContainerISO('');
    setSuccessMessage('Cargo unloading manifest fields cleared');
  };

  if (loading) {
    return <div className="loading">{t('common.loading')}</div>;
  }

  return (
    <div className="vessel-visits-page">
      <div className="page-header">
        <h1>📅 {t('vesselVisits.title')}</h1>
      </div>

      {error && <div className="error-message">{error}</div>}
      {successMessage && <div className="success-message">{successMessage}</div>}

      {/* Search Section */}
      <div className="vessel-visits-header">
        <div className="search-section">
          <div className="search-section-header">
            <h3>{t('vesselVisits.searchPlaceholder')}</h3>
            {canCreate && !showForm && (
              <button className="btn-primary" onClick={() => setShowForm(true)}>
                + {t('vesselVisits.newVisit')}
              </button>
            )}
          </div>

          <div className="search-filters">
            <div className="filter-group">
              <label htmlFor="search-vesselId">{t('vessels.name')}</label>
              <input
                type="text"
                id="search-vesselId"
                placeholder={t('vesselVisits.searchByVessel')}
                value={searchFilters.vesselId}
                onChange={(e) => handleFilterChange('vesselId', e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>

            <div className="filter-group">
              <label htmlFor="search-status">{t('staffMembers.status')}</label>
              <select
                id="search-status"
                value={searchFilters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
              >
                <option value="">{t('vesselVisits.allStatus')}</option>
                <option value="InProgress">{t('vesselVisits.inProgress')}</option>
                <option value="Approved">{t('vesselVisits.approved')}</option>
                <option value="Rejected">{t('vesselVisits.rejected')}</option>
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="search-representative">{t('vesselVisits.representativeEmail')}</label>
              <input
                type="text"
                id="search-representative"
                placeholder={t('vesselVisits.searchByRepresentative')}
                value={searchFilters.representative}
                onChange={(e) => handleFilterChange('representative', e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
          </div>

          <div className="search-filters">
            <div className="filter-group">
              <label htmlFor="search-eta">{t('vesselVisits.eta')}</label>
              <input
                type="datetime-local"
                id="search-eta"
                value={searchFilters.eta ? new Date(searchFilters.eta).toISOString().slice(0, 16) : ''}
                onChange={(e) => handleFilterChange('eta', e.target.value)}
              />
            </div>

            <div className="filter-group">
              <label htmlFor="search-etd">{t('vesselVisits.etd')}</label>
              <input
                type="datetime-local"
                id="search-etd"
                value={searchFilters.etd ? new Date(searchFilters.etd).toISOString().slice(0, 16) : ''}
                onChange={(e) => handleFilterChange('etd', e.target.value)}
              />
            </div>
          </div>

          {/* Removed Visits Options - Only Port Authority and Admin can enable */}
          <div className="search-filters">
            <div className="filter-group">
              <label htmlFor="search-includeDeleted">
                <input
                  type="checkbox"
                  id="search-includeDeleted"
                  checked={searchFilters.includeDeleted}
                  onChange={(e) => handleFilterChange('includeDeleted', e.target.checked)}
                  disabled={!isPortOfficer && !isAdmin}
                  className={!isPortOfficer && !isAdmin ? 'checkbox-disabled' : ''}
                  style={{ marginRight: '0.5rem', cursor: !isPortOfficer && !isAdmin ? 'not-allowed' : 'pointer' }}
                />
                {t('vesselVisits.includeRemoved')}
              </label>
              <span className="field-hint">
                {!isPortOfficer && !isAdmin ? `🚫 ${t('vesselVisits.onlyPortAuthority')}` : t('vesselVisits.includeRemoved')}
              </span>
            </div>

            <div className="filter-group">
              <label htmlFor="search-onlyDeleted">
                <input
                  type="checkbox"
                  id="search-onlyDeleted"
                  checked={searchFilters.onlyDeleted}
                  onChange={(e) => handleFilterChange('onlyDeleted', e.target.checked)}
                  disabled={!isPortOfficer && !isAdmin}
                  className={!isPortOfficer && !isAdmin ? 'checkbox-disabled' : ''}
                  style={{ marginRight: '0.5rem', cursor: !isPortOfficer && !isAdmin ? 'not-allowed' : 'pointer' }}
                />
                {t('vesselVisits.onlyRemoved')}
              </label>
              <span className="field-hint">
                {!isPortOfficer && !isAdmin ? `🚫 ${t('vesselVisits.onlyPortAuthority')}` : t('vesselVisits.onlyRemoved')}
              </span>
            </div>

            <div className="filter-group">
              <label htmlFor="search-viewOrganizationVisits">
                <input
                  type="checkbox"
                  id="search-viewOrganizationVisits"
                  checked={searchFilters.viewOrganizationVisits}
                  onChange={(e) => handleFilterChange('viewOrganizationVisits', e.target.checked)}
                  disabled={!searchFilters.representative.trim()}
                  style={{ marginRight: '0.5rem', cursor: !searchFilters.representative.trim() ? 'not-allowed' : 'pointer' }}
                />
                {t('vesselVisits.viewOrganizationVisits')}
              </label>
              <span className="field-hint">
                {!searchFilters.representative.trim() ? `⚠️ ${t('vesselVisits.enterRepresentativeFirst')}` : t('vesselVisits.representativeOrganization')}
              </span>
            </div>
          </div>

          <div className="search-actions">
            <button className="btn-search" onClick={handleSearch}>
              {t('common.search')}
            </button>
            {(searchFilters.vesselId || searchFilters.status || searchFilters.representative || searchFilters.eta || searchFilters.etd || searchFilters.includeDeleted || searchFilters.onlyDeleted || searchFilters.viewOrganizationVisits) && (
              <button className="btn-clear" onClick={handleClearSearch}>
                {t('vesselVisits.clearAll')}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Form Section */}
      {showForm && (
        <div className="vessel-visit-form-container">
          <h2 style={{ color: '#00c3ff' }}>
            {editingVisit ? t('vesselVisits.editVisit') : t('vesselVisits.newVisit')}
          </h2>
          <form onSubmit={handleSubmit} className="vessel-visit-form">

            {/* Top Row: Visit ID, ETA, ETD */}
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="visitId">{t('vesselVisits.visitId')} *</label>
                <input
                  type="text"
                  id="visitId"
                  name="visitId"
                  value={editingVisit ? updateFormData.visitId : formData.visitId}
                  onChange={handleInputChange}
                  required
                  disabled={!!editingVisit}
                  placeholder="e.g., VV-2024-001"
                  maxLength={50}
                />
                <small className="field-hint">{t('vesselVisits.visitIdHint')}</small>
              </div>

              <div className="form-group">
                <label htmlFor="eta">{t('vesselVisits.etaLabel')} *</label>
                <input
                  type="datetime-local"
                  id="eta"
                  name="eta"
                  value={editingVisit
                    ? (updateFormData.eta ? new Date(updateFormData.eta).toISOString().slice(0, 16) : '')
                    : (formData.eta ? new Date(formData.eta).toISOString().slice(0, 16) : '')
                  }
                  onChange={handleInputChange}
                  required
                />
                <small className="field-hint">{t('vesselVisits.etaHint')}</small>
              </div>

              <div className="form-group">
                <label htmlFor="etd">{t('vesselVisits.etdLabel')} *</label>
                <input
                  type="datetime-local"
                  id="etd"
                  name="etd"
                  value={editingVisit
                    ? (updateFormData.etd ? new Date(updateFormData.etd).toISOString().slice(0, 16) : '')
                    : (formData.etd ? new Date(formData.etd).toISOString().slice(0, 16) : '')
                  }
                  onChange={handleInputChange}
                  required
                />
                <small className="field-hint">{t('vesselVisits.etdHint')}</small>
              </div>
            </div>

            {/* Middle Row: Vessel, Staff, Resources */}
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="vesselId">{t('vesselVisits.vessel')} *</label>
                <select
                  id="vesselId"
                  name="vesselId"
                  value={editingVisit ? updateFormData.vesselId : formData.vesselId}
                  onChange={handleSelectChange}
                  required
                >
                  <option value="">{t('vesselVisits.selectVessel')}</option>
                  {vessels.map(v => {
                    const vesselId = typeof v.id === 'object' && (v.id as any)?.value 
                      ? (v.id as any).value 
                      : v.id;
                    return (
                      <option key={vesselId} value={vesselId}>
                        {v.vesselName} ({v.imoNumber})
                      </option>
                    );
                  })}
                </select>
                <small className="field-hint">{t('vesselVisits.vesselHint')}</small>
              </div>

              <div className="form-group">
                <label htmlFor="staff">{t('vesselVisits.staffMembers')}</label>
                <div className="list-input-container">
                  <div className="list-display">
                    <span className={
                      editingVisit
                        ? (!updateFormData.staffMemberIds || updateFormData.staffMemberIds.length === 0 ? 'placeholder-text' : 'count-text')
                        : (!formData.staffMemberIds || formData.staffMemberIds.length === 0 ? 'placeholder-text' : 'count-text')
                    }>
                      {editingVisit
                        ? (!updateFormData.staffMemberIds || updateFormData.staffMemberIds.length === 0
                          ? t('vesselVisits.noStaffAssigned')
                          : t('vesselVisits.staffSelected', { count: updateFormData.staffMemberIds.length }))
                        : (!formData.staffMemberIds || formData.staffMemberIds.length === 0
                          ? t('vesselVisits.noStaffAssigned')
                          : t('vesselVisits.staffSelected', { count: formData.staffMemberIds.length }))
                      }
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn-small"
                    onClick={() => setShowStaffModal(true)}
                  >
                    {t('vesselVisits.selectStaff')}
                  </button>
                </div>
                <small className="field-hint">{t('vesselVisits.staffHint')}</small>
              </div>

              <div className="form-group">
                <label htmlFor="resources">{t('vesselVisits.resources')}</label>
                <div className="list-input-container">
                  <div className="list-display">
                    <span className={
                      editingVisit
                        ? (!updateFormData.resourceIds || updateFormData.resourceIds.length === 0 ? 'placeholder-text' : 'count-text')
                        : (!formData.resourceIds || formData.resourceIds.length === 0 ? 'placeholder-text' : 'count-text')
                    }>
                      {editingVisit
                        ? (!updateFormData.resourceIds || updateFormData.resourceIds.length === 0
                          ? t('vesselVisits.noResourcesAssigned')
                          : t('vesselVisits.resourcesSelected', { count: updateFormData.resourceIds.length }))
                        : (!formData.resourceIds || formData.resourceIds.length === 0
                          ? t('vesselVisits.noResourcesAssigned')
                          : t('vesselVisits.resourcesSelected', { count: formData.resourceIds.length }))
                      }
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn-small"
                    onClick={() => setShowResourcesModal(true)}
                  >
                    {t('vesselVisits.selectResources')}
                  </button>
                </div>
                <small className="field-hint">{t('vesselVisits.resourcesHint')}</small>
              </div>
            </div>

            {/* Cargo Manifests Row */}
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="cargoLoading">{t('vesselVisits.cargoLoading')}</label>
                <div className="list-input-container">
                  <div className="list-display">
                    <span className={
                      editingVisit
                        ? ((!updateFormData.cargoManifestLoading || (Array.isArray(updateFormData.cargoManifestLoading) && updateFormData.cargoManifestLoading.length === 0)) ? 'placeholder-text' : 'count-text')
                        : ((!formData.cargoManifestLoading || (Array.isArray(formData.cargoManifestLoading) && formData.cargoManifestLoading.length === 0)) ? 'placeholder-text' : 'count-text')
                    }>
                      {(() => {
                        const currentData = editingVisit ? updateFormData : formData;
                        const cargoData = currentData.cargoManifestLoading;

                        // Handle both array format [cargo] and object format cargo
                        let cargo = null;
                        if (Array.isArray(cargoData) && cargoData.length > 0) {
                          cargo = cargoData[0];
                        } else if (cargoData && typeof cargoData === 'object' && !Array.isArray(cargoData)) {
                          cargo = cargoData;
                        }

                        if (cargo && typeof cargo === 'object') {
                          const c = cargo as any;
                          const containers = c.numberOfContainers || 0;
                          const type = c.cargoType || 'Unknown';
                          const isDangerous = c.isDangerousCargo ? '⚠️' : '';
                          const isoCount = c.containerISO?.length || 0;
                          return `📦 ${containers} containers • ${type} ${isDangerous} • ${isoCount} ISO codes`;
                        }
                        return t('vesselVisits.noCargoToLoad');
                      })()}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn-small"
                    onClick={openCargoLoadingModal}
                  >
                    {t('vesselVisits.configureLoading')}
                  </button>
                </div>
                <small className="field-hint">{t('vesselVisits.cargoLoadingHint')}</small>
              </div>

              <div className="form-group">
                <label htmlFor="cargoUnloading">{t('vesselVisits.cargoUnloading')}</label>
                <div className="list-input-container">
                  <div className="list-display">
                    <span className={
                      editingVisit
                        ? ((!updateFormData.cargoManifestUnloading || (Array.isArray(updateFormData.cargoManifestUnloading) && updateFormData.cargoManifestUnloading.length === 0)) ? 'placeholder-text' : 'count-text')
                        : ((!formData.cargoManifestUnloading || (Array.isArray(formData.cargoManifestUnloading) && formData.cargoManifestUnloading.length === 0)) ? 'placeholder-text' : 'count-text')
                    }>
                      {(() => {
                        const currentData = editingVisit ? updateFormData : formData;
                        const cargoData = currentData.cargoManifestUnloading;

                        // Handle both array format [cargo] and object format cargo
                        let cargo = null;
                        if (Array.isArray(cargoData) && cargoData.length > 0) {
                          cargo = cargoData[0];
                        } else if (cargoData && typeof cargoData === 'object' && !Array.isArray(cargoData)) {
                          cargo = cargoData;
                        }

                        if (cargo && typeof cargo === 'object') {
                          const c = cargo as any;
                          const containers = c.numberOfContainers || 0;
                          const type = c.cargoType || 'Unknown';
                          const isDangerous = c.isDangerousCargo ? '⚠️' : '';
                          const isoCount = c.containerISO?.length || 0;
                          return `📤 ${containers} containers • ${type} ${isDangerous} • ${isoCount} ISO codes`;
                        }
                        return t('vesselVisits.noCargoToUnload');
                      })()}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn-small"
                    onClick={openCargoUnloadingModal}
                  >
                    {t('vesselVisits.configureUnloading')}
                  </button>
                </div>
                <small className="field-hint">{t('vesselVisits.cargoUnloadingHint')}</small>
              </div>
            </div>

            {/* Form Actions */}
            <div className="form-actions">
              <button type="submit" className="btn-primary">
                {editingVisit ? t('common.update') : t('common.create')} {t('home.features.vesselVisits.title').replace('Visits', 'Visit')}
              </button>
              <button type="button" className="btn-secondary" onClick={handleCancel}>
                {t('common.cancel')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Grid Section */}
      {vesselVisits.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🚢</div>
          <h3>{t('vesselVisits.noVisitsFound')}</h3>
          <p>{canCreate ? t('vesselVisits.createFirstVisit') : t('vesselVisits.noVisitsAvailable')}</p>
        </div>
      ) : (
        <div className="vessel-visits-grid">
          {vesselVisits.map((visit) => {
            // Normalize ID to string to avoid duplicate object keys
            const visitKey = typeof visit.id === 'object' && (visit.id as any)?.value 
              ? (visit.id as any).value 
              : visit.id;
            
            return (
              <div key={visitKey} className={`visit-card ${visit.visitStatus.toLowerCase()} ${visit.isDeleted ? 'deleted-visit' : ''}`}>
                {/* Card Header */}
                <div className="card-header">
                <div className="visit-info">
                  <div className="visit-avatar">
                    {visit.isDeleted ? '🗑️' : '🚢'}
                  </div>
                  <div className="visit-details">
                    <h3 className="visit-id">{visit.visitId}</h3>
                    <p className="vessel-name">{visit.vessel?.vesselName || 'Unknown Vessel'}</p>
                  </div>
                </div>

                <div className="status-and-created">
                  {visit.isDeleted ? (
                    <span className="status-badge status-removed">
                      🗑️ {t('vesselVisits.removed')}
                    </span>
                  ) : (
                    <span className={`status-badge ${getStatusBadgeClass(visit.visitStatus)}`}>
                      {visit.visitStatus === VisitStatusEnum.InProgress && '🔄'}
                      {visit.visitStatus === VisitStatusEnum.Approved && '✅'}
                      {visit.visitStatus === VisitStatusEnum.Rejected && '❌'}
                      {' '}
                      {visit.visitStatus === VisitStatusEnum.InProgress ? t('vesselVisits.inProgress') : 
                       visit.visitStatus === VisitStatusEnum.Approved ? t('vesselVisits.approved') :
                       visit.visitStatus === VisitStatusEnum.Rejected ? t('vesselVisits.rejected') : visit.visitStatus}
                    </span>
                  )}

                  <span className="created-at">
                    Created: {formatDate(visit.createdAt)}
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="card-body">
                {/* Deleted At - Only for removed visits */}
                {visit.isDeleted && visit.deletedAt && (
                  <div className="info-row" style={{ borderLeft: '3px solid #f44336', background: 'rgba(244, 67, 54, 0.1)' }}>
                    <div className="info-icon">🗑️</div>
                    <div className="info-content">
                      <label>{t('vesselVisits.removedAt')}</label>
                      <span className="datetime" style={{ color: '#f44336', fontWeight: 600 }}>
                        {formatDate(visit.deletedAt)}
                      </span>
                    </div>
                  </div>
                )}

                {/* ETA & ETD */}
                <div className="info-row">
                  <div className="info-icon">📅</div>
                  <div className="info-content">
                    <label>{t('vesselVisits.arrivalDeparture')}</label>
                    <span className="datetime">
                      <strong>ETA:</strong> {formatDate(visit.eta)}
                    </span>
                    <span className="datetime">
                      <strong>ETD:</strong> {formatDate(visit.etd)}
                    </span>
                  </div>
                </div>

                {/* Vessel Info */}
                <div className="info-row">
                  <div className="info-icon">⚓</div>
                  <div className="info-content">
                    <label>{t('vesselVisits.vesselDetails')}</label>
                    <span>
                      {visit.vessel?.vesselName
                        ? (typeof visit.vessel.vesselName === 'object' && (visit.vessel.vesselName as any)?.value
                          ? (visit.vessel.vesselName as any).value
                          : visit.vessel.vesselName)
                        : 'N/A'}
                    </span>
                    <small className="vessel-imo">
                      IMO: {visit.vessel?.imoNumber
                        ? (typeof visit.vessel.imoNumber === 'object' && (visit.vessel.imoNumber as any)?.value
                          ? (visit.vessel.imoNumber as any).value
                          : visit.vessel.imoNumber)
                        : 'N/A'}
                    </small>
                  </div>
                </div>

                {/* Dock */}
                <div className="info-row">
                  <div className="info-icon">🏗️</div>
                  <div className="info-content">
                    <label>Assigned Dock</label>
                    <span>
                      {visit.dock?.dockName
                        ? (typeof visit.dock.dockName === 'object' && (visit.dock.dockName as any)?.value
                          ? (visit.dock.dockName as any).value
                          : visit.dock.dockName)
                        : 'Not assigned yet'}
                    </span>
                    {visit.dock && visit.dock.docklocation && (
                      <small className="dock-location">
                        {typeof visit.dock.docklocation === 'object' && (visit.dock.docklocation as any)?.value
                          ? (visit.dock.docklocation as any).value
                          : visit.dock.docklocation}
                      </small>
                    )}
                  </div>
                </div>

                {/* Staff Members - Always visible */}
                <div className="info-row">
                  <div className="info-icon">👷</div>
                  <div className="info-content">
                    <label>Staff Members</label>
                    {visit.staffMembers && visit.staffMembers.length > 0 ? (
                      <div className="compact-list">
                        {visit.staffMembers.map((staff, idx) => {
                          const staffKey = typeof staff.id === 'object' && (staff.id as any)?.value 
                            ? (staff.id as any).value 
                            : staff.id || idx;
                          return (
                            <span key={staffKey} className="compact-item">
                              {typeof staff.shortName === 'object' && (staff.shortName as any)?.value ? (staff.shortName as any).value : staff.shortName}
                            </span>
                          );
                        })}
                      </div>
                    ) : (
                      <span className="empty-value">No staff assigned</span>
                    )}
                  </div>
                </div>

                {/* Resources - Always visible */}
                <div className="info-row">
                  <div className="info-icon">🔧</div>
                  <div className="info-content">
                    <label>Resources</label>
                    {visit.resources && visit.resources.length > 0 ? (
                      <div className="compact-list">
                        {visit.resources.map((resource, idx) => {
                          const resourceKey = typeof resource.id === 'object' && (resource.id as any)?.value 
                            ? (resource.id as any).value 
                            : resource.id || idx;
                          return (
                            <span key={resourceKey} className="compact-item">
                              {typeof resource.code === 'object' && (resource.code as any)?.value ? (resource.code as any).value : resource.code}
                            </span>
                          );
                        })}
                      </div>
                    ) : (
                      <span className="empty-value">No resources assigned</span>
                    )}
                  </div>
                </div>

                {/* Cargo Loading */}
                <div className="info-row">
                  <div className="info-icon">📦</div>
                  <div className="info-content">
                    <label>{t('vesselVisits.cargoLoading').replace(' (Optional)', '')}</label>
                    {visit.cargoManifestLoading && (visit.cargoManifestLoading as any)?.numberOfContainers > 0 ? (
                      <div className="cargo-badge-container">
                        <div className="cargo-badge">
                          📦 {(visit.cargoManifestLoading as any).numberOfContainers} container{(visit.cargoManifestLoading as any).numberOfContainers > 1 ? 's' : ''} • {(visit.cargoManifestLoading as any).cargoType}
                        </div>
                        <div className="cargo-tooltip">
                          <div className="cargo-tooltip-header">
                            <strong>📦 Loading Manifest</strong>
                          </div>
                          <div className="cargo-tooltip-content">
                            <div className="cargo-info-item">
                              <span className="cargo-label">Cargo Type:</span>
                              <span className="cargo-value">{(visit.cargoManifestLoading as any).cargoType}</span>
                            </div>
                            <div className="cargo-info-item">
                              <span className="cargo-label">Containers:</span>
                              <span className="cargo-value">{(visit.cargoManifestLoading as any).numberOfContainers}</span>
                            </div>
                            <div className="cargo-info-item">
                              <span className="cargo-label">Dangerous:</span>
                              <span className="cargo-value">{(visit.cargoManifestLoading as any).isDangerousCargo ? '⚠️ Yes' : '✅ No'}</span>
                            </div>
                            {(visit.cargoManifestLoading as any).containerISO && (visit.cargoManifestLoading as any).containerISO.length > 0 && (
                              <div className="cargo-container-list">
                                {(visit.cargoManifestLoading as any).containerISO.slice(0, 8).map((container: string, idx: number) => (
                                  <div key={idx} className="cargo-container-item">
                                    <span className="container-number">#{idx + 1}</span>
                                    <span className="container-iso">{container}</span>
                                  </div>
                                ))}
                                {(visit.cargoManifestLoading as any).containerISO.length > 8 && (
                                  <div className="more-containers">+{(visit.cargoManifestLoading as any).containerISO.length - 8} more</div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <span className="empty-value">{t('vesselVisits.noCargoToLoad')}</span>
                    )}
                  </div>
                </div>

                {/* Cargo Unloading */}
                <div className="info-row">
                  <div className="info-icon">📤</div>
                  <div className="info-content">
                    <label>{t('vesselVisits.cargoUnloading').replace(' (Optional)', '')}</label>
                    {visit.cargoManifestUnloading && (visit.cargoManifestUnloading as any)?.numberOfContainers > 0 ? (
                      <div className="cargo-badge-container">
                        <div className="cargo-badge">
                          📤 {(visit.cargoManifestUnloading as any).numberOfContainers} container{(visit.cargoManifestUnloading as any).numberOfContainers > 1 ? 's' : ''} • {(visit.cargoManifestUnloading as any).cargoType}
                        </div>
                        <div className="cargo-tooltip">
                          <div className="cargo-tooltip-header">
                            <strong>📤 Unloading Manifest</strong>
                          </div>
                          <div className="cargo-tooltip-content">
                            <div className="cargo-info-item">
                              <span className="cargo-label">Cargo Type:</span>
                              <span className="cargo-value">{(visit.cargoManifestUnloading as any).cargoType}</span>
                            </div>
                            <div className="cargo-info-item">
                              <span className="cargo-label">Containers:</span>
                              <span className="cargo-value">{(visit.cargoManifestUnloading as any).numberOfContainers}</span>
                            </div>
                            <div className="cargo-info-item">
                              <span className="cargo-label">Dangerous:</span>
                              <span className="cargo-value">{(visit.cargoManifestUnloading as any).isDangerousCargo ? '⚠️ Yes' : '✅ No'}</span>
                            </div>
                            {(visit.cargoManifestUnloading as any).containerISO && (visit.cargoManifestUnloading as any).containerISO.length > 0 && (
                              <div className="cargo-container-list">
                                {(visit.cargoManifestUnloading as any).containerISO.slice(0, 8).map((container: string, idx: number) => (
                                  <div key={idx} className="cargo-container-item">
                                    <span className="container-number">#{idx + 1}</span>
                                    <span className="container-iso">{container}</span>
                                  </div>
                                ))}
                                {(visit.cargoManifestUnloading as any).containerISO.length > 8 && (
                                  <div className="more-containers">+{(visit.cargoManifestUnloading as any).containerISO.length - 8} more</div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <span className="empty-value">{t('vesselVisits.noCargoToUnload')}</span>
                    )}
                  </div>
                </div>

                {/* Decision Logs */}
                <div className="info-row">
                  <div className="info-icon">📋</div>
                  <div className="info-content">
                    <label>{t('vesselVisits.decisionLogs')}</label>
                    {visit.decisionLogs && visit.decisionLogs.length > 0 ? (
                      <div className="cargo-badge-container">
                        <div className="cargo-badge">
                          📋 {t('vesselVisits.decisionsLogged', { count: visit.decisionLogs.length })}
                        </div>
                        <div className="cargo-tooltip">
                          <div className="cargo-tooltip-header">
                            <strong>📋 {t('vesselVisits.decisionHistory')}</strong>
                          </div>
                          <div className="cargo-tooltip-content">
                            {visit.decisionLogs.slice(0, 8).map((log: any, idx: number) => (
                              <div key={idx} className="cargo-container-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.25rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', width: '100%' }}>
                                  <span className="container-number">#{idx + 1}</span>
                                  <span className={`status-badge ${log.decisionStatus === VisitStatusEnum.Approved ? 'status-approved' : log.decisionStatus === VisitStatusEnum.Rejected ? 'status-rejected' : 'status-inprogress'}`} style={{ fontSize: '0.75rem', padding: '0.15rem 0.5rem' }}>
                                    {log.decisionStatus}
                                  </span>
                                </div>
                                <div style={{ fontSize: '0.8rem', color: '#999' }}>
                                  <strong>Officer:</strong> {log.officerId}
                                </div>
                                <div style={{ fontSize: '0.75rem', color: '#666' }}>
                                  {new Date(log.timestamp).toLocaleString('en-GB', {
                                    day: '2-digit',
                                    month: '2-digit',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </div>
                              </div>
                            ))}
                            {visit.decisionLogs.length > 8 && (
                              <div className="more-containers">+{visit.decisionLogs.length - 8} more</div>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <span className="empty-value">{t('vesselVisits.noDecisionsRecorded')}</span>
                    )}
                  </div>
                </div>

                {/* Rejection Reason (if rejected) */}
                {visit.visitStatus === VisitStatusEnum.Rejected && visit.rejectionReason && (
                  <div className="info-row rejection">
                    <div className="info-icon">⚠️</div>
                    <div className="info-content">
                      <label>{t('vesselVisits.rejectionReason')}</label>
                      <span className="rejection-text">{visit.rejectionReason}</span>
                    </div>
                  </div>
                )}

                {/* Shipping Agent */}
                <div className="info-row">
                  <div className="info-icon">🏢</div>
                  <div className="info-content">
                    <label>{t('vesselVisits.shippingAgent')}</label>
                    {visit.shippingAgentRepresentative ? (
                      <>
                        <span>
                          {(() => {
                            const name = typeof visit.shippingAgentRepresentative.name === 'object' && (visit.shippingAgentRepresentative.name as any)?.value
                              ? (visit.shippingAgentRepresentative.name as any).value
                              : visit.shippingAgentRepresentative.name;

                            let email = 'no-email';
                            if (visit.shippingAgentRepresentative.credential?.email) {
                              email = typeof visit.shippingAgentRepresentative.credential.email === 'object' && (visit.shippingAgentRepresentative.credential.email as any)?.value
                                ? (visit.shippingAgentRepresentative.credential.email as any).value
                                : visit.shippingAgentRepresentative.credential.email;
                            } else if ((visit.shippingAgentRepresentative as any).email) {
                              // Fallback to direct email property if credential doesn't exist
                              email = typeof (visit.shippingAgentRepresentative as any).email === 'object' && ((visit.shippingAgentRepresentative as any).email as any)?.value
                                ? ((visit.shippingAgentRepresentative as any).email as any).value
                                : (visit.shippingAgentRepresentative as any).email;
                            }

                            return `${name || 'N/A'} - ${email}`;
                          })()}
                        </span>
                        <small>
                          {(() => {
                            const repId = typeof visit.shippingAgentRepresentative.id === 'object' && (visit.shippingAgentRepresentative.id as any)?.value
                              ? (visit.shippingAgentRepresentative.id as any).value
                              : visit.shippingAgentRepresentative.id;
                            const organization = getShippingAgentOrganizationByRepresentative(repId);
                            if (organization) {
                              const orgName = typeof organization.legalName === 'object' && (organization.legalName as any)?.value
                                ? (organization.legalName as any).value
                                : organization.legalName;
                              return orgName || 'Organization not defined';
                            }
                            return t('vesselVisits.organizationNotDefined');
                          })()}
                        </small>
                      </>
                    ) : (
                      <span className="empty-value">{t('vesselVisits.noShippingAgent')}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Card Actions */}
              <div className="card-actions">
                {/* Edit - Shipping Agent only, InProgress / Rejected */}
                <button
                  className={`btn-action btn-edit ${!canEdit || visit.isDeleted || (visit.visitStatus !== VisitStatusEnum.InProgress && visit.visitStatus !== VisitStatusEnum.Rejected) || !canEditVisit(visit) ? 'btn-disabled' : ''}`}
                  onClick={() => handleEdit(visit)}
                  disabled={!canEdit || visit.isDeleted || (visit.visitStatus !== VisitStatusEnum.InProgress && visit.visitStatus !== VisitStatusEnum.Rejected) || !canEditVisit(visit)}
                  title={!canEdit ? t('vesselVisits.noPermission') : 
                    visit.isDeleted ? t('vesselVisits.cannotEditRemoved') : 
                    (visit.visitStatus !== VisitStatusEnum.InProgress && visit.visitStatus !== VisitStatusEnum.Rejected) ? t('vesselVisits.canOnlyEditInProgress') :
                    !canEditVisit(visit) ? 'You can only edit vessel visits from your organization' : 
                    t('vesselVisits.editVisitTooltip')}
                >
                  <span>✏️</span> {t('vesselVisits.edit')}
                </button>

                {/* Approve - Port Officer only, InProgress / Rejected */}
                <button
                  className={`btn-action btn-approve ${!canApprove || visit.isDeleted || (visit.visitStatus !== VisitStatusEnum.InProgress && visit.visitStatus !== VisitStatusEnum.Rejected) ? 'btn-disabled' : ''}`}
                  onClick={() => handleApprove(visit)}
                  disabled={!canApprove || visit.isDeleted || (visit.visitStatus !== VisitStatusEnum.InProgress && visit.visitStatus !== VisitStatusEnum.Rejected)}
                  title={!canApprove ? t('vesselVisits.noPermission') : visit.isDeleted ? t('vesselVisits.cannotApproveRemoved') : (visit.visitStatus !== VisitStatusEnum.InProgress && visit.visitStatus !== VisitStatusEnum.Rejected) ? t('vesselVisits.canOnlyApprove') : t('vesselVisits.approveVisit')}
                >
                  <span>✅</span> {t('vesselVisits.approve')}
                </button>

                {/* Reject - Port Officer only, InProgress only */}
                <button
                  className={`btn-action btn-reject ${!canReject || visit.isDeleted || (visit.visitStatus !== VisitStatusEnum.InProgress && visit.visitStatus !== VisitStatusEnum.Approved) ? 'btn-disabled' : ''}`}
                  onClick={() => handleReject(visit)}
                  disabled={!canReject || visit.isDeleted || (visit.visitStatus !== VisitStatusEnum.InProgress && visit.visitStatus !== VisitStatusEnum.Approved)}
                  title={!canReject ? t('vesselVisits.noPermission') : visit.isDeleted ? t('vesselVisits.cannotRejectRemoved') : visit.visitStatus !== VisitStatusEnum.InProgress ? t('vesselVisits.canOnlyRejectInProgress') : t('vesselVisits.rejectVisit')}
                >
                  <span>❌</span> {t('vesselVisits.reject')}
                </button>

                {/* Delete/Restore - Port Officer only */}
                <button
                  className={`btn-action ${visit.isDeleted ? 'btn-restore' : 'btn-delete'} ${!canDelete ? 'btn-disabled' : ''}`}
                  onClick={() => handleDelete(visit)}
                  disabled={!canDelete}
                  title={!canDelete ? t('vesselVisits.noPermission') : visit.isDeleted ? t('vesselVisits.restoreVisit') : t('vesselVisits.removeVisit')}
                >
                  <span>{visit.isDeleted ? '♻️' : '🗑️'}</span> {visit.isDeleted ? t('vesselVisits.restore') : t('vesselVisits.remove')}
                </button>
              </div>
            </div>
            );
          })}
        </div>
      )}

      {/* Staff Modal */}
      {showStaffModal && (
        <div className="modal-overlay" onClick={() => setShowStaffModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>{t('vesselVisits.selectStaffMembers')}</h3>

            {staffMembers.length === 0 ? (
              <p className="empty-list">{t('vesselVisits.noStaffAvailable')}</p>
            ) : (
              <div className="checkbox-list">
                {staffMembers.map((staff) => {
                  const staffKey = typeof staff.id === 'object' && (staff.id as any)?.value 
                    ? (staff.id as any).value 
                    : staff.id;
                  const staffIdNormalized = typeof staff.id === 'object' && (staff.id as any)?.value 
                    ? (staff.id as any).value 
                    : staff.id;
                  return (
                    <label key={staffKey} className="checkbox-item">
                      <input
                        type="checkbox"
                        checked={
                          editingVisit
                            ? (updateFormData.staffMemberIds?.includes(staffIdNormalized) || false)
                            : (formData.staffMemberIds?.includes(staffIdNormalized) || false)
                        }
                        onChange={() => handleStaffToggle(staffIdNormalized)}
                      />
                    <div className="checkbox-content">
                      <strong>👷 {staff.shortName}</strong>
                      <p>{staff.email} • {staff.phone}</p>
                    </div>
                  </label>
                  );
                })}
              </div>
            )}

            <div className="modal-summary">
              <strong>{t('vesselVisits.selectedStaff', { count: editingVisit ? (updateFormData.staffMemberIds?.length || 0) : (formData.staffMemberIds?.length || 0) })}</strong>
            </div>

            <div className="modal-actions">
              <button className="btn-primary" onClick={() => setShowStaffModal(false)}>
                {t('common.done')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Resources Modal */}
      {showResourcesModal && (
        <div className="modal-overlay" onClick={() => setShowResourcesModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>{t('vesselVisits.selectResourcesTitle')}</h3>

            {resources.length === 0 ? (
              <p className="empty-list">{t('vesselVisits.noResourcesAvailable')}</p>
            ) : (
              <div className="checkbox-list">
                {resources.map((resource) => {
                  const resourceKey = typeof resource.id === 'object' && (resource.id as any)?.value 
                    ? (resource.id as any).value 
                    : resource.id;
                  const resourceIdNormalized = typeof resource.id === 'object' && (resource.id as any)?.value 
                    ? (resource.id as any).value 
                    : resource.id;
                  return (
                    <label key={resourceKey} className="checkbox-item">
                      <input
                        type="checkbox"
                        checked={
                          editingVisit
                            ? (updateFormData.resourceIds?.includes(resourceIdNormalized) || false)
                            : (formData.resourceIds?.includes(resourceIdNormalized) || false)
                        }
                      onChange={() => handleResourceToggle(resource.id)}
                    />
                    <div className="checkbox-content">
                      <strong>🔧 {resource.code}</strong>
                      <p>{resource.description} • {t('staffMembers.status')}: {resource.status}</p>
                    </div>
                  </label>
                  );
                })}
              </div>
            )}

            <div className="modal-summary">
              <strong>{t('vesselVisits.selectedResources', { count: editingVisit ? (updateFormData.resourceIds?.length || 0) : (formData.resourceIds?.length || 0) })}</strong>
            </div>

            <div className="modal-actions">
              <button className="btn-primary" onClick={() => setShowResourcesModal(false)}>
                {t('common.done')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Approve Modal */}
      {showApproveModal && (
        <div className="modal-overlay" onClick={() => setShowApproveModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>✅ {t('vesselVisits.approveVisitTitle')}</h3>
            <p><strong>{t('vesselVisits.visitId')}:</strong> {selectedVisit?.visitId}</p>
            <p><strong>{t('vesselVisits.vessel')}:</strong> {selectedVisit?.vessel?.vesselName}</p>

            <div className="form-group">
              <label htmlFor="approvalDock">{t('vesselVisits.assignDock')} *</label>
              <select
                id="approvalDock"
                value={selectedDock}
                onChange={(e) => setSelectedDock(e.target.value)}
                required
              >
                <option value="">{t('vesselVisits.selectDock')}</option>
                {docks.map(dock => (
                  <option key={dock.id} value={dock.id}>
                    {dock.dockName} - {dock.docklocation} ({dock.length}m × {dock.depth}m)
                  </option>
                ))}
              </select>
            </div>

            <div className="modal-actions">
              <button className="btn-primary" onClick={confirmApprove}>
                {t('vesselVisits.confirmApproval')}
              </button>
              <button className="btn-secondary" onClick={() => setShowApproveModal(false)}>
                {t('common.cancel')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="modal-overlay" onClick={() => setShowRejectModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>❌ {t('vesselVisits.rejectVisitTitle')}</h3>
            <p><strong>{t('vesselVisits.visitId')}:</strong> {selectedVisit?.visitId}</p>
            <p><strong>{t('vesselVisits.vessel')}:</strong> {selectedVisit?.vessel?.vesselName}</p>

            <div className="form-group">
              <label htmlFor="rejectionReason">{t('vesselVisits.rejectionReasonRequired')} *</label>
              <textarea
                id="rejectionReason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder={t('vesselVisits.rejectionPlaceholder')}
                rows={5}
                required
              />
            </div>

            <div className="modal-actions">
              <button className="btn-danger" onClick={confirmReject}>
                {t('vesselVisits.confirmRejection')}
              </button>
              <button className="btn-secondary" onClick={() => setShowRejectModal(false)}>
                {t('common.cancel')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cargo Loading Modal */}
      {showCargoLoadingModal && (
        <div className="modal-overlay" onClick={() => setShowCargoLoadingModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <h3>📦 {t('vesselVisits.configureCargoLoading')}</h3>

            <div className="form-group">
              <label htmlFor="numberOfContainers">{t('vesselVisits.numberOfContainers')}</label>
              <input
                type="number"
                id="numberOfContainers"
                value={cargoManifestForm.numberOfContainers}
                readOnly
                disabled
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  cursor: 'not-allowed',
                  color: '#4CAF50',
                  fontWeight: 'bold'
                }}
              />
              <small className="field-hint">{t('vesselVisits.autoCalculatedHint')}</small>
            </div>

            <div className="form-group">
              <label htmlFor="cargoType">{t('vesselVisits.cargoType')} *</label>
              <select
                id="cargoType"
                value={cargoManifestForm.cargoType}
                onChange={(e) => setCargoManifestForm(prev => ({ ...prev, cargoType: e.target.value as CargoTypeEnum }))}
                required
              >
                <option value={CargoTypeEnum.General}>{t('vesselVisits.general')}</option>
                <option value={CargoTypeEnum.Refrigerated}>{t('vesselVisits.refrigerated')}</option>
                <option value={CargoTypeEnum.Hazardous}>{t('vesselVisits.hazardous')}</option>
                <option value={CargoTypeEnum.Oversized}>{t('vesselVisits.oversized')}</option>
              </select>
            </div>

            <div className="form-group">
              <label>
                <input
                  style={{ margin: '1rem 0rem 1rem 0.5rem' }}
                  type="checkbox"
                  checked={cargoManifestForm.isDangerousCargo}
                  onChange={(e) => setCargoManifestForm(prev => ({ ...prev, isDangerousCargo: e.target.checked }))}
                />
                <span style={{ margin: '1rem 0rem 1rem 0.5rem' }}>⚠️ {t('vesselVisits.dangerousCargo')}</span>
              </label>
            </div>

            <div className="form-group">
              <label htmlFor="containerISO">{t('vesselVisits.containerISO')} *</label>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                <input
                  type="text"
                  id="containerISO"
                  value={tempContainerISO}
                  onChange={(e) => setTempContainerISO(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddContainerISO())}
                  placeholder={t('vesselVisits.containerISOPlaceholder')}
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  className="btn-small"
                  onClick={handleAddContainerISO}
                >
                  {t('vesselVisits.add')}
                </button>
              </div>

              {cargoManifestForm.containerISO.length > 0 && (
                <div style={{
                  maxHeight: '200px',
                  overflowY: 'auto',
                  border: '2px solid var(--input-border)',
                  borderRadius: '8px',
                  padding: '0.5rem',
                  background: 'var(--input-bg)'
                }}>
                  {cargoManifestForm.containerISO.map((iso, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.5rem',
                        marginBottom: '0.25rem',
                        background: 'rgba(66, 153, 225, 0.1)',
                        borderRadius: '6px'
                      }}
                    >
                      <span>#{idx + 1}: {iso}</span>
                      <button
                        type="button"
                        className="btn-small btn-danger"
                        onClick={() => handleRemoveContainerISO(idx)}
                        style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem' }}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <small className="field-hint">
                {t('vesselVisits.totalContainers', { count: cargoManifestForm.containerISO.length, total: cargoManifestForm.numberOfContainers })}
              </small>
            </div>

            <div className="modal-actions">
              <button
                className="btn-primary"
                onClick={handleSaveCargoLoading}
              >
                {t('vesselVisits.saveLoadingManifest')}
              </button>
              <button className="btn-danger" onClick={handleClearCargoLoading}>
                {t('vesselVisits.clearManifest')}
              </button>
              <button className="btn-secondary" onClick={() => setShowCargoLoadingModal(false)}>
                {t('common.cancel')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cargo Unloading Modal */}
      {showCargoUnloadingModal && (
        <div className="modal-overlay" onClick={() => setShowCargoUnloadingModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <h3>📤 {t('vesselVisits.configureCargoUnloading')}</h3>

            <div className="form-group">
              <label htmlFor="numberOfContainersUnload">{t('vesselVisits.numberOfContainers')}</label>
              <input
                type="number"
                id="numberOfContainersUnload"
                value={cargoManifestForm.numberOfContainers}
                readOnly
                disabled
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  cursor: 'not-allowed',
                  color: '#4CAF50',
                  fontWeight: 'bold'
                }}
              />
              <small className="field-hint">{t('vesselVisits.autoCalculatedHint')}</small>
            </div>

            <div className="form-group">
              <label htmlFor="cargoTypeUnload">{t('vesselVisits.cargoType')} *</label>
              <select
                id="cargoTypeUnload"
                value={cargoManifestForm.cargoType}
                onChange={(e) => setCargoManifestForm(prev => ({ ...prev, cargoType: e.target.value as CargoTypeEnum }))}
                required
              >
                <option value={CargoTypeEnum.General}>{t('vesselVisits.general')}</option>
                <option value={CargoTypeEnum.Refrigerated}>{t('vesselVisits.refrigerated')}</option>
                <option value={CargoTypeEnum.Hazardous}>{t('vesselVisits.hazardous')}</option>
                <option value={CargoTypeEnum.Oversized}>{t('vesselVisits.oversized')}</option>
              </select>
            </div>

            <div className="form-group">
              <label>
                <input
                  style={{ margin: '1rem 0rem 1rem 0.5rem' }}
                  type="checkbox"
                  checked={cargoManifestForm.isDangerousCargo}
                  onChange={(e) => setCargoManifestForm(prev => ({ ...prev, isDangerousCargo: e.target.checked }))}
                />
                <span style={{ margin: '1rem 0rem 1rem 0.5rem' }}>⚠️ {t('vesselVisits.dangerousCargo')}</span>
              </label>
            </div>

            <div className="form-group">
              <label htmlFor="containerISOUnload">{t('vesselVisits.containerISO')} *</label>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                <input
                  type="text"
                  id="containerISOUnload"
                  value={tempContainerISO}
                  onChange={(e) => setTempContainerISO(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddContainerISO())}
                  placeholder={t('vesselVisits.containerISOPlaceholder')}
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  className="btn-small"
                  onClick={handleAddContainerISO}
                >
                  {t('vesselVisits.add')}
                </button>
              </div>

              {cargoManifestForm.containerISO.length > 0 && (
                <div style={{
                  maxHeight: '200px',
                  overflowY: 'auto',
                  border: '2px solid var(--input-border)',
                  borderRadius: '8px',
                  padding: '0.5rem',
                  background: 'var(--input-bg)'
                }}>
                  {cargoManifestForm.containerISO.map((iso, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.5rem',
                        marginBottom: '0.25rem',
                        background: 'rgba(66, 153, 225, 0.1)',
                        borderRadius: '6px'
                      }}
                    >
                      <span>#{idx + 1}: {iso}</span>
                      <button
                        type="button"
                        className="btn-small btn-danger"
                        onClick={() => handleRemoveContainerISO(idx)}
                        style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem' }}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <small className="field-hint">
                Total containers added: {cargoManifestForm.containerISO.length} / {cargoManifestForm.numberOfContainers}
              </small>
            </div>

            <div className="modal-actions">
              <button
                className="btn-primary"
                onClick={handleSaveCargoUnloading}
              >
                {t('vesselVisits.saveUnloadingManifest')}
              </button>
              <button className="btn-danger" onClick={handleClearCargoUnloading}>
                {t('vesselVisits.clearManifest')}
              </button>
              <button className="btn-secondary" onClick={() => setShowCargoUnloadingModal(false)}>
                {t('common.cancel')}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="summary">
        {t('vesselVisits.totalVisits', { count: vesselVisits.length })}
      </div>
    </div>
  );
};

export default VesselVisitsPage;
