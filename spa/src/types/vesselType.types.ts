/**
 * Vessel Type Type Definitions 
 */

export interface OperationalConstraints {
  maxRows: number;
  maxBays: number;
  maxTiers: number;
}

export interface VesselType {
  id: string;
  vesselTypeName: string;
  vesselTypeDescription: string;
  vesselCapacityTEU: number;
  operationalConstraints: OperationalConstraints;
  vessels: string[];  
  docks: string[];    
}

export interface CreatingVesselTypeDto {
  vesselTypeName: string;
  vesselTypeDescription: string;
  vesselCapacityTEU: number;
  operationalConstraints: OperationalConstraints;
}

export interface VesselTypeFilters {
  vesselTypeName?: string;
  vesselTypeDescription?: string;
}

export interface VesselTypeFormData {
  vesselTypeName: string;
  vesselTypeDescription: string;
  vesselCapacityTEU: number | string;
  maxRows: number | string;
  maxBays: number | string;
  maxTiers: number | string;
}