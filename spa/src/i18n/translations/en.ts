import { fail } from "assert";
import { error } from "console";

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
          description: 'Track and manage vessels, vessel types, and visits efficiently.',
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
