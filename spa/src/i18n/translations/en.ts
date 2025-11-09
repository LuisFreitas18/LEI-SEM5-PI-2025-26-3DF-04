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
