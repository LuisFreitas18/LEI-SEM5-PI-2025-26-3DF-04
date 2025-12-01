/**
 * Resource Type Definitions
 * Aligned with backend Domain Model
 */

export interface Resource {
  id: string;
  code: string;
  description: string;
  typeName: string; // "STS_Crane", "YardCrane", "Truck"
  isMovable: boolean;
  craneContainersPerHour: number | null;
  truckContainersPerTrip: number | null;
  truckAverageSpeedPerHour: number | null;
  status: ResourceStatus;
  setupTimeSeconds: number;
  formattedSetupTime: string;
  requiredQualifications: string[]; // Array of qualification codes
  assignedDockId: string | null;
  vesselVisitIds: string[];
  assignedDockDisplay: string;
}

export enum ResourceStatus {
  Unknown = 'Unknown',
  Active = 'Active',
  Inactive = 'Inactive',
  Maintenance = 'Maintenance',
}

export const ResourceStatusLabels = {
  [ResourceStatus.Unknown]: 'Unknown',
  [ResourceStatus.Active]: 'Active',
  [ResourceStatus.Inactive]: 'Inactive',
  [ResourceStatus.Maintenance]: 'Maintenance',
};

export interface CreatingResourceDto {
  code: string;
  description: string;
  isMovable: boolean;
  staticType?: string | null; // "STS_Crane" for fixed resources
  movableType?: string | null; // "YardCrane" or "Truck" for mobile resources
  craneContainersPerHour?: number | null;
  truckContainersPerTrip?: number | null;
  truckAverageSpeedPerHour?: number | null;
  setupTimeSeconds: number;
  assignedDockId?: string | null;
  requiredQualificationCodes?: string[];
}

export interface EditingResourceDto {
  id: string;
  code: string;
  description: string;
  isMovable: boolean;
  staticType?: string | null;
  movableType?: string | null;
  craneContainersPerHour?: number | null;
  truckContainersPerTrip?: number | null;
  truckAverageSpeedPerHour?: number | null;
  setupTimeSeconds: number;
  assignedDockId?: string | null;
  requiredQualificationCodes?: string[];
}

// Resource Type helpers
export const StaticResourceTypes = ['STS_Crane'] as const;
export const MovableResourceTypes = ['YardCrane', 'Truck'] as const;

export type StaticResourceType = typeof StaticResourceTypes[number];
export type MovableResourceType = typeof MovableResourceTypes[number];

export const ResourceTypeLabels = {
  STS_Crane: 'Ship-to-Shore Crane (Static)',
  YardCrane: 'Yard Crane (Mobile)',
  Truck: 'Truck (Mobile)',
};

// Search filters
export interface ResourceFilters {
  search?: string;
  kind?: 'crane' | 'truck';
  status?: ResourceStatus;
}
