/**
 * Vessel Type Definitions
 */

export interface VesselPersonnel {
  name: string;
  role: string;
}

export interface VesselType {
  id: string;
  vesselTypeName: string;
  vesselTypeDescription: string;
  vesselCapacityTEU: number;
  operationalConstraints: OperationalConstraints;
}

export interface OperationalConstraints {
  maxRows: number;
  maxBays: number;
  maxTiers: number;
}

export interface Vessel {
  id: string;
  vesselName: string;
  imoNumber: string;
  owner: string;
  captain: VesselPersonnel;
  crew: VesselPersonnel[];
  safetyCrew?: VesselPersonnel[]; // Optional
  vesseltype: VesselType;
  vesselTypeId: string;
  vesselVisits?: any[];
}

export interface CreatingVesselDto {
  vesselName: string;
  imoNumber: string;
  owner: string;
  captain: VesselPersonnel;
  crew: VesselPersonnel[];
  safetyCrew?: VesselPersonnel[]; // Optional
  vesselTypeId: string;
}

export interface UpdateVesselDto {
  vesselName?: string;
  imoNumber?: string;
  owner?: string;
  captain?: VesselPersonnel;
  crew?: VesselPersonnel[];
  safetyCrew?: VesselPersonnel[];
  vesselTypeId?: string;
}

// Helper types
export interface CreateVesselPersonnelDto {
  name: string;
  role: string;
}