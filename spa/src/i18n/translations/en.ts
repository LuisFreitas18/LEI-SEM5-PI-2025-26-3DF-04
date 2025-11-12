export const en = {
  translation: {
    // Navigation
    nav: {
      home: 'Home',
      vesselTypes: 'Vessel Types',
      vessels: 'Vessels',
      docks: 'Docks',
      storageAreas: 'Storage Areas',
      qualifications: 'Qualifications',
      staff: 'Staff Members',
      resources: 'Resources',
      scheduling: 'Scheduling',
      login: 'Login',
      logout: 'Logout',
    },
    // Common
    common: {
      search: 'Search',
      clear: 'Clear',
      create: 'Create',
      edit: 'Edit',
      delete: 'Delete',
      cancel: 'Cancel',
      save: 'Save',
      update: 'Update',
      loading: 'Loading...',
      noData: 'No data found',
      confirm: 'Confirm',
      addNew: 'Add New',
      close: 'Close',
      done: 'Done',
    },
    // Home Page
    home: {
      title: 'Welcome to Port Management System',
      subtitle: 'A comprehensive solution for managing port operations, vessel types, vessels, docks, and storage areas.',
      features: {
        vesselTypes: {
          title: 'Vessel Types Management',
          description: 'Create, update, and delete vessel types with detailed descriptions.',
        },
        vessels: {
          title: 'Vessel Management',
          description: 'Track and manage vessels and respective vessel types.',
        },
        vesselVisits: {
          title: 'Vessel Visits Management',
          description: 'Track and manage vessel visits, see dates, statuses, and other details.',
        },
        docks: {
          title: 'Dock Management',
          description: 'Organize and monitor dock allocations and availability.',
        },
        storage: {
          title: 'Storage Areas',
          description: 'Manage storage areas and optimize space utilization.',
        },
        qualifications: {
          title: 'Qualifications',
          description: 'Manage staff qualifications, certifications, and validity periods.',
        },
        staffMembers: {
          title: 'Staff Members',
          description: 'Manage team members, work schedules, and their qualifications.',
        },
        resources: {
          title: 'Resource Planning',
          description: 'Track resources and staff assignments.',
        },
      },
    },
    // Qualifications Page
    qualifications: {
      title: 'Qualifications Management',
      addNew: 'Add New Qualification',
      newQualification: 'New Qualification',
      editQualification: 'Edit Qualification',
      code: 'Code',
      name: 'Name',
      actions: 'Actions',
      searchPlaceholder: 'Search qualifications...',
      codeHint: 'Alphanumeric only (letters, numbers, -, _). Max 15 characters. Will be converted to uppercase.',
      nameHint: 'Max 150 characters',
      emptyState: 'No qualifications found.',
      emptyStateWithSearch: 'Try a different search term.',
      emptyStateNoData: 'Add your first qualification to get started.',
      deleteConfirm: 'Are you sure you want to delete qualification "{{code}}"?',
      createSuccess: 'Qualification "{{code}}" created successfully!',
      updateSuccess: 'Qualification "{{code}}" updated successfully!',
      deleteSuccess: 'Qualification "{{code}}" deleted successfully!',
      createError: 'Failed to create qualification.',
      updateError: 'Failed to update qualification.',
      deleteError: 'Failed to delete qualification.',
      loadError: 'Failed to load qualifications. Please try again later.',
    },
    // Staff Members Page
    staffMembers: {
      title: 'Staff Members Management',
      subtitle: 'Manage your team members, their qualifications, and work schedules',
      member: 'Member',
      addNew: 'Add New Member',
      newMember: 'New Staff Member',
      editMember: 'Edit Staff Member',
      searchPlaceholder: 'Search by name...',
      allStatus: 'All Status',
      active: 'Active',
      inactive: 'Inactive',
      available: 'Available',
      unavailable: 'Unavailable',
      applyFilters: 'Apply Filters',
      reset: 'Reset',
      noMembersFound: 'No Staff Members Found',
      tryDifferentFilters: 'Try different filters or search terms.',
      addFirstMember: 'Add your first team member to get started!',
      id: 'ID',
      name: 'Name',
      email: 'Email',
      phone: 'Phone',
      workDays: 'Work Days',
      workHours: 'Work Hours',
      status: 'Status',
      qualifications: 'Qualifications',
      actions: 'Actions',
      edit: 'Edit',
      delete: 'Delete',
      operationalWindow: 'Operational Window',
      shortName: 'Short Name',
      shortNameHint: 'Max 100 characters',
      emailHint: 'Valid email address required',
      phoneHint: 'Contact phone number',
      startDay: 'Start Day',
      endDay: 'End Day',
      startHour: 'Start Hour',
      endHour: 'End Hour',
      noQualifications: 'No qualifications assigned',
      noQualificationsAvailable: 'No qualifications available. Create qualifications first.',
      deleteConfirm: 'Are you sure you want to delete staff member "{{name}}"?',
      createSuccess: 'Staff member "{{name}}" created successfully!',
      updateSuccess: 'Staff member "{{name}}" updated successfully!',
      deleteSuccess: 'Staff member "{{name}}" deleted successfully!',
      createError: 'Failed to create staff member.',
      updateError: 'Failed to update staff member.',
      deleteError: 'Failed to delete staff member.',
      loadError: 'Failed to load staff members. Please try again later.',
      days: {
        sunday: 'Sunday',
        monday: 'Monday',
        tuesday: 'Tuesday',
        wednesday: 'Wednesday',
        thursday: 'Thursday',
        friday: 'Friday',
        saturday: 'Saturday',
      },
    },
    // Vessels Page
    vessels: {
      title: 'Vessels Management',
      addNew: 'Add New Vessel',
      newVessel: 'New Vessel',
      editVessel: 'Edit Vessel',
      searchVessels: 'Search Vessels',
      
      // Fields
      name: 'Name',
      imoNumber: 'IMO Number',
      owner: 'Owner',
      captain: 'Captain',
      crew: 'Crew',
      safetyCrew: 'Safety Crew',
      vesselType: 'Vessel Type',
      actions: 'Actions',
      
      // Placeholders
      namePlaceholder: 'e.g., Atlantic Explorer',
      imoPlaceholder: 'e.g., 9074729',
      ownerPlaceholder: 'e.g., Owner Name',
      captainPlaceholder: 'Click to set captain details',
      searchByName: 'Search by vessel name...',
      searchByIMO: 'Search by IMO number...',
      searchByOwner: 'Search by owner...',
      selectVesselType: 'Select vessel type',
      
      // Hints
      nameHint: 'Max 200 characters',
      imoHint: '7 digits IMO number',
      ownerHint: 'Max 200 characters',
      captainHint: 'Captain name and role required',
      crewHint: 'Add vessel crew members',
      safetyCrewHint: 'Add safety crew members (Optional)',
      vesselTypeHint: 'Required vessel classification',
      
      // Counts
      crewCount: '({{count}} member(s))',
      safetyCrewCount: '({{count}} member(s))',
      totalVessels: 'Total: {{count}} vessel(s)',
      
      // Modal titles
      setCaptain: 'Set Captain',
      manageCrew: 'Manage Crew',
      manageSafetyCrew: 'Manage Safety Crew',
      selectVesselTypeTitle: 'Select Vessel Type',
      
      // Personnel
      personnelName: 'Name',
      personnelRole: 'Role',
      addMember: '+ Add Member',
      currentCrew: 'Current Crew ({{count}})',
      currentSafetyCrew: 'Current Safety Crew ({{count}})',
      noCrew: 'No crew members added',
      noSafetyCrew: 'No safety crew members added',
      
      // Buttons
      search: 'Search',
      clearAll: 'Clear All',
      setCaptainBtn: 'Set Captain',
      manageSafetyCrewBtn: 'Manage Safety Crew',
      selectType: 'Select Type',
      done: 'Done',
      
      // Messages
      failedToLoadVessels: 'Failed to load vessels. Please try again later.',
      errorSelectVesselType: '⚠️ Vessel type is required',
      loadingVesselTypes: 'Loading vessel types...',
      noVesselsFound: 'No vessels found.',
      tryDifferentSearch: 'Try a different search term.',
      addFirstVessel: 'Add your first vessel to get started.',
      
      // Confirmations
      deleteConfirm: 'Are you sure you want to delete vessel "{{name}}"?',
      
      // Success messages
      createSuccess: 'Vessel "{{name}}" created successfully!',
      updateSuccess: 'Vessel "{{name}}" updated successfully!',
      deleteSuccess: 'Vessel "{{id}}" deleted successfully!',
      
      // Error messages
      createError: 'Failed to {{action}} vessel.',
      nameRequired: 'Name is required',
      roleRequired: 'Role is required',
      notSelected: 'Not selected',
      
      // Captain specific
      captainName: 'Captain Name',
      captainRole: 'Captain Role',
      captainRolePlaceholder: 'Captain',
      
      // Crew specific
      crewMemberName: 'Crew Member Name',
      safetyCrewMemberName: 'Safety Crew Member Name',
      rolePlaceholder: 'Role',
      roleOptional: 'Role (optional)',
      
      // Optional labels
      optional: '(Optional)',
    },
    // Resources Page
    resources: {
      title: 'Resources Management',
      subtitle: 'Manage physical resources (cranes, trucks) and their assignments',
      addNew: 'Add New Resource',
      newResource: 'New Resource',
      editResource: 'Edit Resource',
      searchPlaceholder: 'Search by code or description...',
      allKinds: 'All Types',
      allStatus: 'All Status',
      kind: 'Type',
      cranes: 'Cranes',
      trucks: 'Trucks',
      status: 'Status',
      active: 'Active',
      inactive: 'Inactive',
      maintenance: 'Maintenance',
      applyFilters: 'Apply Filters',
      reset: 'Reset',
      noResourcesFound: 'No Resources Found',
      tryDifferentFilters: 'Try different filters or search terms.',
      addFirstResource: 'Add your first resource to get started!',
      
      // Fields
      code: 'Code',
      description: 'Description',
      resourceType: 'Resource Type',
      static: 'Static',
      movable: 'Movable',
      movableType: 'Movable Type',
      capacity: 'Capacity',
      craneCapacity: 'Crane Capacity (containers/hour)',
      craneCapacityHint: 'Number of containers the crane can handle per hour',
      truckCapacity: 'Truck Capacity (containers/trip)',
      truckSpeed: 'Average Speed (km/h)',
      truckSpeedHint: 'Average operational speed',
      setupTime: 'Setup Time',
      setupTimeHint: 'Time in seconds (e.g., 1800 = 30 minutes)',
      assignedDock: 'Assigned Dock',
      assignedDockHint: 'Select a dock for static resources (optional)',
      noDock: 'No dock assigned',
      requiredQualifications: 'Required Qualifications',
      noQualifications: 'None',
      noQualificationsAvailable: 'No qualifications available',
      
      // Hints
      codeHint: 'Alphanumeric only, max 20 characters (e.g., STS_CRANE_01)',
      
      // Actions
      edit: 'Edit',
      delete: 'Delete',
      activate: 'Activate',
      deactivate: 'Deactivate',
      setMaintenance: 'Set Maintenance',
      
      // Messages
      deleteConfirm: 'Are you sure you want to delete resource "{{code}}"?',
      createSuccess: 'Resource "{{code}}" created successfully!',
      updateSuccess: 'Resource "{{code}}" updated successfully!',
      deleteSuccess: 'Resource "{{code}}" deleted successfully!',
      statusChangeSuccess: 'Resource "{{code}}" status changed to {{status}}!',
      createError: 'Failed to create resource.',
      updateError: 'Failed to update resource.',
      deleteError: 'Failed to delete resource.',
      statusChangeError: 'Failed to change resource status.',
      loadError: 'Failed to load resources. Please try again later.',
    },
    // Storage Areas Page
    storageAreas: {
      title: 'Storage Areas Management',
      addNew: 'Add New Storage Area',
      newStorageArea: 'New Storage Area',
      editStorageArea: 'Edit Storage Area',
      searchStorageAreas: 'Search Storage Areas',
      
      // Fields
      areaId: 'Area ID',
      maxCapacityTEU: 'Max Capacity (TEU)',
      currentOccupancyTEU: 'Current Occupancy (TEU)',
      location: 'Location',
      storageType: 'Storage Type',
      docks: 'Docks',
      actions: 'Actions',
      
      // Placeholders
      areaIdPlaceholder: 'e.g., AREA-001',
      maxCapacityTEUPlaceholder: 'e.g., 1000',
      currentOccupancyTEUPlaceholder: 'e.g., 500',
      locationPlaceholder: 'e.g., North Terminal',
      storageTypePlaceholder: 'Select storage type',
      searchByAreaId: 'Search by area ID...',
      
      // Hints
      areaIdHint: 'Max 50 characters',
      maxCapacityTEUHint: 'Maximum capacity in TEU',
      currentOccupancyTEUHint: 'Current occupancy in TEU',
      locationHint: 'Physical location of the storage area',
      storageTypeHint: 'Type of storage (Yard/Warehouse)',
      docksHint: 'Select associated docks',
      
      // Storage Types
      yard: 'Yard',
      warehouse: 'Warehouse',
      selectStorageType: 'Select Storage Type',
      yardDescription: 'Open outdoor storage area for containers',
      warehouseDescription: 'Covered indoor storage facility',
      
      // Docks
      selectDocks: 'Select Docks',
      noDocks: 'No docks assigned',
      noDocksAvailable: 'No docks available',
      noDocksAssigned: 'No docks assigned',
      manageDocks: 'Manage Docks',
      selectedDocks: 'Selected Docks',
      
      // Buttons
      search: 'Search',
      clearAll: 'Clear All',
      selectType: 'Select Type',
      
      // Messages
      failedToLoadStorageAreas: 'Failed to load storage areas. Please try again later.',
      noStorageAreasFound: 'No storage areas found.',
      tryDifferentSearch: 'Try a different search term.',
      addFirstStorageArea: 'Add your first storage area to get started.',
      notSelected: 'Not selected',
      
      // Error messages
      errorStorageTypeRequired: '⚠️ Storage Type is required. Please select Yard or Warehouse',
      errorMaxCapacityNegative: '⚠️ Max Capacity must be greater than or equal to 0',
      errorOccupancyNegative: '⚠️ Current Occupancy must be greater than or equal to 0',
      errorOccupancyExceedsCapacity: '⚠️ Current Occupancy cannot exceed Max Capacity',
      
      // Confirmations
      deleteConfirm: 'Are you sure you want to delete storage area "{{name}}"?',
      
      // Success messages
      createSuccess: 'Storage area "{{name}}" created successfully!',
      updateSuccess: 'Storage area "{{name}}" updated successfully!',
      deleteSuccess: 'Storage area "{{name}}" deleted successfully!',
      
      // Totals
      totalStorageAreas: 'Total: {{count}} storage area(s)',
    },
    // Login Page
    login: {
      subtitle: 'Please sign in to continue',
      button: 'Sign in with Keycloak',
      loading: 'Loading...',
      feature1: 'Secure authentication with Keycloak',
      feature2: 'Manage vessels and port operations',
      feature3: 'Real-time data synchronization',
    },
    // Footer
    footer: {
      copyright: '© 2025 Port Management System. All rights reserved.',
    },
  },
};
