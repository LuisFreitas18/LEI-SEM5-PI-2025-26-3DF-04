/**
 * API Configuration
 * Central configuration for API endpoints and settings
 */

// Resolve API base URL at runtime so the deployed SPA automatically talks to the VM host
const resolveBaseUrl = () => {
  const envBase = import.meta.env.VITE_API_BASE_URL;

  // If no env set, fall back to current host on port 5000 (or localhost in SSR)
  if (!envBase) {
    return typeof window !== 'undefined'
      ? `${window.location.protocol}//${window.location.hostname}:5000`
      : 'http://localhost:5000';
  }

  // If the env base points to localhost but we're running on a remote host (e.g., 10.9.51.206),
  // prefer the current host to avoid calling the user's own machine.
  if (typeof window !== 'undefined') {
    try {
      const envHost = new URL(envBase).hostname;
      const currentHost = window.location.hostname;
      const isLocalEnvHost = envHost === 'localhost' || envHost === '127.0.0.1';
      const isLocalCurrentHost = currentHost === 'localhost' || currentHost === '127.0.0.1';

      if (isLocalEnvHost && !isLocalCurrentHost) {
        return `${window.location.protocol}//${currentHost}:5000`;
      }
    } catch {
      // If parsing fails, just use the raw env value
    }
  }

  return envBase;
};

export const API_CONFIG = {
  BASE_URL: resolveBaseUrl(),
  TIMEOUT: 30000, // 30 seconds
  ENDPOINTS: {
    // Vessel Management
    VESSELS: '/api/vessels',
    VESSEL_TYPES: '/api/vesseltypes',
    
    // Dock Management
    DOCKS: '/api/docks',
    
    // Storage Area Management
    STORAGE_AREAS: '/api/storageareas',
    
    // Shipping Agent Management
    SHIPPING_AGENTS: '/api/shippingagents',
    
    // Staff Management
    STAFF_MEMBERS: '/api/staffmembers',
    
    // Resource Management
    RESOURCES: '/api/resources',
    
    // Qualification Management
    QUALIFICATIONS: '/api/qualifications',
    
    // Vessel Visit Management
    VESSEL_VISITS: '/api/vesselvisits',

    // Complementary Tasks
    COMPLEMENTARY_TASKS: '/api/complementarytasks',

    // Shipping Agent Representatives
    SHIPPING_AGENT_REPRESENTATIVES: '/api/shippingagentrepresentatives',

    // Shipping Agent Organizations
    SHIPPING_AGENT_ORGANIZATIONS: '/api/shippingagentorganizations',
    
    // Public Resources
    PUBLIC_RESOURCES: '/api/public-resources',

    // User Management
    USERS: '/api/users',
    USER_ACTIVATE: '/api/users/activate',
  }
} as const;

export default API_CONFIG;
