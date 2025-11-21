/**
 * API Configuration
 * Central configuration for API endpoints and settings
 */

export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000',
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

    // Shipping Agent Representatives
    SHIPPING_AGENT_REPRESENTATIVES: '/api/shippingagentrepresentatives',

    // Shipping Agent Organizations
    SHIPPING_AGENT_ORGANIZATIONS: '/api/shippingagentorganizations',

    // Public Resources (shared documents)
    PUBLIC_RESOURCES: '/api/public-resources',
  }
} as const;

export default API_CONFIG;
