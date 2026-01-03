export const en = {
  translation: {
    // Navigation
    nav: {
      home: 'Home',
      vesselTypes: 'Vessel Types',
      vessels: 'Vessels',
      vesselVisits: 'Vessel Visits',
      shippingAgents: 'Shipping Agents',
      docks: 'Docks',
      storageAreas: 'Storage Areas',
      qualifications: 'Qualifications',
      staff: 'Staff Members',
      resources: 'Resources',
      scheduling: 'Scheduling',
      port3DView: '🌊 3D View',
      incidentRecords: 'Incident Records',
      incidentTypes: 'Incident Types',
      login: 'Login',
      logout: 'Logout',
      users: 'Users',
      dataRights: 'My Data Rights',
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
      title: "Welcome to Port Management System",
      subtitle: "Comprehensive solution for managing port operations, vessels, staff, and resources",
      noPermission: "You do not have permission to access this feature",
      permissionRequired: "Permission Required",
      features: {
        vesselTypes: {
          title: "Vessel Types",
          description: "Manage different types of vessels and their specifications"
        },
        vessels: {
          title: "Vessels",
          description: "Register and manage vessel information"
        },
        shippingAgents: {
          title: "Shipping Agents",
          description: "Manage organizations and their registered representatives"
        },
        docks: {
          title: "Docks",
          description: "Manage port docks and berths"
        },
        storage: {
          title: "Storage Areas",
          description: "Manage cargo storage areas and capacity"
        },
        qualifications: {
          title: "Qualifications",
          description: "Manage staff qualifications and certifications"
        },
        resources: {
          title: "Resources",
          description: "Manage port equipment and resources"
        },
        staff: {
          title: "Staff Members",
          description: "Manage port staff and their assignments"
        },
        vesselVisits: {
          title: "Vessel Visits",
          description: "Manage vessel visits and schedules"
        },
        scheduling: {
          title: "Scheduling",
          description: "Optimize vessel loading/unloading operations using algorithms"
        },
        dockRebalancing: {
          title: "Dock Rebalancing",
          description: "Optimize and rebalance dock assignments"
        },
        operationPlans: {
          title: "Operation Plans",
          description: "Manage and view operation plans"
        },
        vesselVisitExecutions: {
          title: "VV Executions",
          description: "Track vessel visit execution status"
        },
        complementaryTasks: {
          title: "Complementary Tasks",
          description: "Manage complementary operational tasks"
        },
        complementaryTaskCategories: {
          title: "Task Categories",
          description: "Manage complementary task categories catalog"
        },
        incidents: {
          title: "Incident Records",
          description: "Track and manage operational incidents"
        },
        incidentTypes: {
          title: "Incident Types",
          description: "Manage catalog of incident types"
        },
        port3DView: {
          title: "3D Port View",
          description: "Visualize the port environment in 3D"
        },
        publicResources: {
          title: "Public Resources",
          description: "Shared documents for all authenticated users; only admins manage uploads"
        },
        dataRights: {
          title: "My Data Rights",
          description: "Request access, rectification, or deletion of your personal data (GDPR)"
        },
        adminDataRights: {
          title: "GDPR Management",
          description: "Process and manage user data rights requests"
        },
        privacyPolicy: {
          title: "Privacy Policy",
          description: "Manage GDPR privacy policies"
        },
        users: {
          title: "User Access",
          description: "Assign internal roles and send activation links"
        }
      }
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
    // Vessel Visits Page
    vesselVisits: {
      title: 'Vessel Visits Management',
      subtitle: 'Manage vessel visits and schedules',
      addNew: 'New Vessel Visit',
      newVisit: 'New Vessel Visit',
      editVisit: 'Edit Vessel Visit',
      searchPlaceholder: 'Search Vessel Visits',
      
      // Search filters
      searchByVessel: 'Search by Vessel Name...',
      allStatus: 'All Status',
      inProgress: 'In Progress',
      approved: 'Approved',
      rejected: 'Rejected',
      representativeEmail: 'Representative Email',
      searchByRepresentative: 'Search by Representative...',
      eta: 'ETA (Arrival)',
      etd: 'ETD (Departure)',
      includeRemoved: 'Include Removed Visits',
      onlyRemoved: 'Only Removed Visits',
      viewOrganizationVisits: 'View All Representative\'s Organization Visits',
      clearAll: 'Clear All',
      
      // Form fields
      visitId: 'Visit ID',
      visitIdHint: 'Unique identifier for the vessel visit',
      etaLabel: 'Estimated Time of Arrival (ETA)',
      etaHint: 'Expected arrival date and time',
      etdLabel: 'Estimated Time of Departure (ETD)',
      etdHint: 'Expected departure date and time',
      vessel: 'Vessel',
      selectVessel: 'Select Vessel',
      vesselHint: 'Select the vessel for this visit',
      staffMembers: 'Staff Members',
      noStaffAssigned: 'No staff assigned',
      staffSelected: '{{count}} staff member(s) selected',
      selectStaff: 'Select Staff',
      staffHint: 'Assign staff members to this visit',
      resources: 'Resources',
      noResourcesAssigned: 'No resources assigned',
      resourcesSelected: '{{count}} resource(s) selected',
      selectResources: 'Select Resources',
      resourcesHint: 'Assign resources to this visit',
      
      // Cargo manifests
      cargoLoading: 'Cargo Loading (Optional)',
      cargoUnloading: 'Cargo Unloading (Optional)',
      noCargoToLoad: 'No cargo to load',
      noCargoToUnload: 'No cargo to unload',
      configureLoading: 'Configure Loading',
      configureUnloading: 'Configure Unloading',
      cargoLoadingHint: 'Configure cargo manifest for loading operations',
      cargoUnloadingHint: 'Configure cargo manifest for unloading operations',
      
      // Visit details
      arrivalDeparture: 'Arrival & Departure',
      vesselDetails: 'Vessel Details',
      assignedDock: 'Assigned Dock',
      notAssignedYet: 'Not assigned yet',
      decisionLogs: 'Decision Logs',
      noDecisionsRecorded: 'No decisions recorded',
      decisionsLogged: '{{count}} decision(s) logged',
      decisionHistory: 'Decision History',
      rejectionReason: 'Rejection Reason',
      shippingAgent: 'Shipping Agent',
      noShippingAgent: 'No shipping agent assigned',
      organizationNotDefined: 'Organization not defined',
      
      // Status badges
      removed: 'Removed',
      removedAt: 'Removed At',
      
      // Actions
      edit: 'Edit',
      approve: 'Approve',
      reject: 'Reject',
      remove: 'Remove',
      restore: 'Restore',
      
      // Action tooltips
      noPermission: 'No permission',
      cannotEditRemoved: 'Cannot edit removed visits',
      canOnlyEditInProgress: 'Can only edit InProgress or Rejected visits',
      editVisitTooltip: 'Edit visit',
      cannotApproveRemoved: 'Cannot approve removed visits',
      canOnlyApprove: 'Can only approve InProgress or Rejected visits',
      approveVisit: 'Approve visit',
      cannotRejectRemoved: 'Cannot reject removed visits',
      canOnlyRejectInProgress: 'Can only reject InProgress visits',
      rejectVisit: 'Reject visit',
      restoreVisit: 'Restore visit',
      removeVisit: 'Remove visit',
      
      // Modals
      selectStaffMembers: 'Select Staff Members',
      noStaffAvailable: 'No staff members available',
      selectedStaff: 'Selected Staff: {{count}}',
      selectResourcesTitle: 'Select Resources',
      noResourcesAvailable: 'No resources available',
      selectedResources: 'Selected Resources: {{count}}',
      
      // Approval modal
      approveVisitTitle: 'Approve Vessel Visit',
      assignDock: 'Assign Dock',
      selectDock: 'Select a dock',
      confirmApproval: 'Confirm Approval',
      
      // Rejection modal
      rejectVisitTitle: 'Reject Vessel Visit',
      rejectionReasonRequired: 'Rejection Reason',
      rejectionPlaceholder: 'Explain why this visit is being rejected...',
      confirmRejection: 'Confirm Rejection',
      
      // Cargo manifest modals
      configureCargoLoading: 'Configure Cargo Loading Manifest',
      configureCargoUnloading: 'Configure Cargo Unloading Manifest',
      numberOfContainers: 'Number of Containers (Auto-calculated)',
      autoCalculatedHint: 'Automatically set based on the number of Container ISOs added',
      cargoType: 'Cargo Type',
      dangerousCargo: 'Dangerous Cargo',
      containerISO: 'Container ISO Codes',
      containerISOPlaceholder: 'e.g., MSCU1234567',
      add: 'Add',
      totalContainers: 'Total containers added: {{count}} / {{total}}',
      saveLoadingManifest: 'Save Loading Manifest',
      saveUnloadingManifest: 'Save Unloading Manifest',
      clearManifest: 'Clear Manifest',
      
      // Cargo types
      general: 'General',
      refrigerated: 'Refrigerated',
      hazardous: 'Hazardous',
      oversized: 'Oversized',
      
      // Empty states
      noVisitsFound: 'No Vessel Visits Found',
      createFirstVisit: 'Create your first vessel visit to get started!',
      noVisitsAvailable: 'No vessel visits available at the moment.',
      
      // Summary
      totalVisits: 'Total Vessel Visits: {{count}}',
      
      // Messages
      visitCreated: 'Vessel visit created successfully!',
      visitUpdated: 'Vessel visit updated successfully!',
      visitApproved: 'Vessel visit approved successfully!',
      visitRejected: 'Vessel visit rejected successfully!',
      visitRemoved: 'Vessel visit removed successfully!',
      visitRestored: 'Vessel visit restored successfully!',
      cargoLoadingSaved: 'Cargo loading manifest saved successfully',
      cargoLoadingCleared: 'Cargo loading manifest cleared',
      cargoUnloadingSaved: 'Cargo unloading manifest saved successfully',
      cargoUnloadingCleared: 'Cargo unloading manifest cleared',
      cargoLoadingFieldsCleared: 'Cargo loading manifest fields cleared',
      cargoUnloadingFieldsCleared: 'Cargo unloading manifest fields cleared',
      
      // Confirmation
      confirmRemove: 'Are you sure you want to remove vessel visit "{{visitId}}"?',
      
      // Permissions
      onlyPortAuthority: 'Only Port Authority Officers and Administrators can view removed visits',
      enterRepresentativeFirst: 'Enter a representative email first',
      representativeOrganization: 'View all visits from the representative\'s organization'
    },
    // Scheduling Page
    scheduling: {
      title: 'Vessel Scheduling',
      subtitle: 'Optimize vessel loading/unloading operations',
      
      // Vessel Management
      vesselsSection: 'Vessels',
      vesselsCount: 'Vessels ({{count}})',
      selectDate: 'Select Date:',
      loadSample: 'Load Sample Data',
      loadDatabase: 'Load from Database',
      addVessel: 'Add Vessel',
      cancel: 'Cancel',
      clearAll: 'Clear All',
      
      // Vessel Form
      addNewVessel: 'Add New Vessel',
      vesselRef: 'Vessel Reference',
      vesselRefRequired: 'Vessel Reference *',
      vesselRefPlaceholder: 'e.g., V001',
      arrivalTime: 'Arrival Time (hours)',
      arrivalTimeRequired: 'Arrival Time (hours) *',
      arrivalTimePlaceholder: 'e.g., 0',
      departureTime: 'Departure Time (hours)',
      departureTimeRequired: 'Departure Time (hours) *',
      departureTimePlaceholder: 'e.g., 48',
      unloadingTime: 'Unloading Time (hours)',
      unloadingTimeRequired: 'Unloading Time (hours) *',
      unloadingTimePlaceholder: 'e.g., 10',
      loadingTime: 'Loading Time (hours)',
      loadingTimeRequired: 'Loading Time (hours) *',
      loadingTimePlaceholder: 'e.g., 8',
      containers: 'Total Containers',
      containersPlaceholder: 'e.g., 100',
      requiredCranes: 'Required Cranes',
      requiredCranesPlaceholder: 'e.g., 2',
      dock: 'Dock',
      dockPlaceholder: 'e.g., Dock 1',
      staffMember: 'Staff Member',
      staffMemberPlaceholder: 'e.g., John Doe',
      addVesselBtn: 'Add Vessel',
      
      // Vessel Table
      vessel: 'Vessel',
      arrival: 'Arrival',
      departure: 'Departure',
      unloading: 'Unloading',
      loading: 'Loading',
      totalTime: 'Total Time',
      cranesRequired: 'Cranes',
      staff: 'Staff',
      actions: 'Actions',
      hoursShort: 'h',
      delete: 'Delete',
      noVessels: 'No vessels added yet. Add vessels to start scheduling.',
      
      // Algorithm Selection
      algorithmSection: 'Algorithm Selection',
      selectAlgorithm: 'Select Algorithm',
      optimalAlgo: 'Optimal',
      optimalDesc: 'Find the best solution (slow for 10+ vessels)',
      heuristic: 'Heuristic',
      heuristicDesc: 'Fast approximate solution',
      multiCraneAlgo: 'Multi-Crane',
      multiCraneDesc: 'Optimize with multiple cranes',
      selectHeuristic: 'Select Heuristic',
      runScheduling: 'Run Scheduling',
      
      // Heuristics
      eat: 'EAT - Earliest Arrival Time',
      eatDesc: 'Schedule vessels by arrival order',
      edt: 'EDT - Earliest Departure Time',
      edtDesc: 'Prioritize vessels leaving soonest',
      spt: 'SPT - Shortest Processing Time',
      sptDesc: 'Schedule fastest vessels first',
      lpt: 'LPT - Longest Processing Time',
      lptDesc: 'Schedule slowest vessels first',
      fcf: 'FCF - First Come First',
      fcfDesc: 'FIFO scheduling (same as EAT)',
      edd: 'EDD - Earliest Due Date',
      eddDesc: 'Prioritize urgent deadlines (same as EDT)',
      minslack: 'Min Slack',
      minslackDesc: 'Schedule vessels with least time buffer',
      
      // Results
      resultsSection: 'Scheduling Results',
      algorithm: 'Algorithm',
      totalDelay: 'Total Delay',
      computationTime: 'Computation Time',
      schedule: 'Schedule',
      start: 'Start',
      end: 'End',
      delay: 'Delay',
      noResults: 'Run scheduling to see results',
      
      // Multi-Crane Results
      multiCraneResults: 'Multi-Crane Scheduling Results',
      singleCraneSchedule: 'Single-Crane Schedule',
      multiCraneSchedule: 'Multi-Crane Schedule',
      efficiencyGain: 'Efficiency Gain',
      singleCraneDelay: 'Single-Crane Delay',
      multiCraneDelay: 'Multi-Crane Delay',
      craneAllocation: 'Crane Allocation',
      
      // Single Result Section
      schedulingResult: 'Scheduling Result',
      vesselsScheduled: 'Vessels Scheduled',
      order: 'Order',
      startUnloading: 'Start Unloading',
      endLoading: 'End Loading',
      duration: 'Duration',
      status: 'Status',
      delayed: 'Delayed',
      onTime: 'On Time',
      hours: 'hours',
      
      // Heuristics Comparison Section
      heuristicsComparison: 'Heuristics Comparison',
      bestHeuristic: 'Best Heuristic',
      bestDelay: 'Best Delay',
      algorithmsTested: 'Algorithms Tested',
      resultsByHeuristic: 'Results by Heuristic',
      rank: 'Rank',
      heuristicName: 'Heuristic',
      delayHours: 'Delay (hours)',
      timeSeconds: 'Time (seconds)',
      quality: 'Quality',
      
      // Multi-Crane Section
      strategy: 'Strategy',
      delayReduction: 'Delay Reduction',
      efficiencyGainPercent: 'Efficiency Gain',
      totalCraneHours: 'Total Crane-Hours',
      singleVsMultiCrane: 'Single vs Multi-Crane Comparison',
      singleCrane: 'Single-Crane',
      multiCrane: 'Multi-Crane',
      optimal: 'Optimal',
      hasDelays: 'Has Delays',
      noDelays: 'No Delays',
      reducedDelays: 'Reduced Delays',
      craneAllocationDetails: 'Crane Allocation Details',
      cranesUsed: 'Cranes Used',
      crane: 'crane',
      cranes: 'cranes',
      optimizedMultiCraneSchedule: 'Optimized Multi-Crane Schedule',
      startTime: 'Start Time',
      endTime: 'End Time',
      
      // Messages
      loadingMsg: 'Loading...',
      vesselRefRequiredMsg: 'Vessel reference is required',
      departureAfterArrival: 'Departure time must be after arrival time',
      addVesselsFirst: 'Please add vessels before running scheduling',
      sampleDataLoaded: 'Sample data loaded successfully',
      databaseDataLoaded: 'Database vessels loaded',
      vesselsCleared: 'All vessels cleared',
      vesselAdded: 'Vessel added successfully',
      vesselDeleted: 'Vessel deleted',
      optimalComputed: 'Optimal schedule computed in {{time}}s',
      heuristicComputed: 'Heuristic schedule computed in {{time}}s',
      multiCraneImprovement: 'Multi-crane: Delay reduced from {{before}}h to {{after}}h ({{gain}}% improvement)',
      multiCraneNotNeeded: 'Single-crane schedule is optimal - no delays, multi-crane not needed',
      failedToLoad: 'Failed to load {{source}}',
      schedulingError: 'Scheduling failed: {{error}}',
    },
    // Shipping Agent Organizations
    shippingAgents: {
      eyebrow: 'Shipping Agent Ops',
      title: 'Shipping Agent Organizations',
      subtitle: 'Register shipping agent organizations and keep their representatives up to date.',
      totals: {
        organizations: 'Organizations: {{count}}',
        representatives: 'Representatives: {{count}}',
      },
      search: {
        eyebrow: 'Filter',
        title: 'Search organizations',
      },
      fields: {
        legalName: 'Legal Name',
        alternativeName: 'Alternative Name',
        address: 'Address',
        taxNumber: 'Tax Number',
        representatives: 'Representatives',
        repName: 'Representative',
        citizenId: 'Citizen ID',
        nationality: 'Nationality',
        email: 'Email',
        phoneNumber: 'Phone Number',
      },
      placeholders: {
        legalName: 'e.g., Atlantic Agents, SA',
        alternativeName: 'Optional trade name',
        address: 'Registered address',
        taxNumber: 'Unique tax number',
        repName: 'Representative full name',
        citizenId: 'National ID or passport',
        nationality: 'Nationality',
        email: 'email@example.com',
        phoneNumber: '+351 910 000 000',
      },
      labels: {
        optional: 'optional',
      },
      create: {
        eyebrow: 'Create',
        title: 'Register organization',
        subtitle: 'Capture the legal entity and at least one active representative.',
        hint: 'Requires at least one representative',
        repEyebrow: 'Representatives',
        repTitle: 'Add representatives',
        repSubtitle: 'Assign at least one point of contact for the organization.',
        repRequirement: 'Add at least one representative',
        repCount: 'Queued reps: {{count}}',
      },
      actions: {
        addRepresentative: 'Add representative',
        createOrganization: 'Create organization',
        deactivate: 'Deactivate',
        reactivate: 'Reactivate',
      },
      messages: {
        orgCreated: 'Organization "{{name}}" created successfully.',
        repAdded: 'Representative added successfully.',
        repDeactivated: 'Representative deactivated.',
        repReactivated: 'Representative reactivated.',
      },
      errors: {
        loadFailed: 'Failed to load shipping agent organizations.',
        orgFieldsRequired: 'Legal name, address, and tax number are required.',
        repRequired: 'Include at least one representative.',
        repFieldsRequired: 'All representative fields are required.',
        orgCreateFailed: 'Failed to create organization.',
        repCreateFailed: 'Failed to add representative.',
        repUpdateFailed: 'Failed to update representative.',
      },
      list: {
        eyebrow: 'Directory',
        title: 'Organizations',
        description: 'Representatives from these organizations can request vessel visits.',
        empty: 'No organizations found for these filters.',
        noRepresentatives: 'No representatives registered yet.',
      },
      inline: {
        eyebrow: 'Inline add',
        title: 'Add representative to this organization',
        add: 'Add to organization',
      },
      status: {
        active: 'Active',
        inactive: 'Inactive',
      },
    },
    // Public Resources
    publicResources: {
      eyebrow: 'Shared Public Resources',
      title: 'Documents available to all authenticated users',
      description: 'These files are readable by every registered user. Only Administrators can add or remove items.',
      loginTitle: 'Public Resources',
      loginPrompt: 'Sign in to view and download the shared documents.',
      loginButton: 'Sign in',
      uploadLabel: 'Upload (Admin)',
      uploading: 'Uploading...',
      loading: 'Loading...',
      empty: 'No files yet.',
      emptyAdmin: 'Upload the first document to share it.',
      loadError: 'Could not load public resources.',
      downloadError: 'Download failed.',
      uploadError: 'Upload failed.',
      uploadSuccess: 'File uploaded successfully.',
      deleteConfirm: 'Remove "{{name}}"?',
      deleteSuccess: 'File removed.',
      deleteError: 'Failed to remove the file.',
      download: 'Download',
      remove: 'Remove',
    },
    // Login Page
    login: {
      subtitle: 'Please sign in to continue',
      button: 'Sign in with Auth0',
      loading: 'Loading...',
      feature1: 'Secure authentication with Auth0',
      feature2: 'Manage vessels and port operations',
      feature3: 'Real-time data synchronization',
    },
    // Footer
    footer: {
      copyright: '© 2025 Port Management System. All rights reserved.',
    },
    // Incident Types
    incidentTypes: {
      title: 'Incident Types Management',
      subtitle: 'Manage the catalog of incident types with hierarchical structure for standardized classification',
      newButton: 'New Incident Type',
      searchPlaceholder: 'Search by code, name, or description...',
      severity: 'Severity',
      type: 'Type',
      all: 'All',
      minor: 'Minor',
      major: 'Major',
      critical: 'Critical',
      parentTypes: 'Parent Types',
      subtypes: 'Subtypes',
      filterByParent: 'Filter by Parent',
      allParents: 'All Parents',
      reset: 'Reset',
      editTitle: 'Edit Incident Type',
      createTitle: 'Create New Incident Type',
      code: 'Code',
      codePlaceholder: 'T-INC001',
      name: 'Name',
      namePlaceholder: 'Equipment Failure',
      description: 'Description',
      descriptionPlaceholder: 'Detailed description of the incident type...',
      isParentType: 'Is Parent Type (can have subtypes)',
      parentType: 'Parent Type',
      noneParent: 'None (make it a parent type)',
      updateButton: 'Update Incident Type',
      createButton: 'Create Incident Type',
      cancel: 'Cancel',
      noResults: 'No incident types found',
      noResultsHint: 'Try adjusting your filters or create a new incident type',
      parentTypeLabel: 'Parent Type',
      subtypeLabel: 'Subtype',
      parent: 'Parent',
      subtypesLabel: 'Subtypes',
      noSubtypes: 'No subtypes defined',
      edit: 'Edit',
      delete: 'Delete',
      confirmDelete: 'Are you sure you want to delete incident type {{code}}?',
      loading: 'Loading incident types...',
      errorLoad: 'Failed to load incident types',
      errorCreate: 'Failed to create incident type',
      errorUpdate: 'Failed to update incident type',
      errorDelete: 'Failed to delete incident type',
      successCreate: 'Incident Type {{code}} created successfully!',
      successUpdate: 'Incident Type {{code}} updated successfully!',
      successDelete: 'Incident type {{code}} deleted successfully',
    },
  },
};
