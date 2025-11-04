/**
 * Vessel Type Definitions
 */

export interface VesselType {
  id: string;
  code: string;
  name: string;
  description?: string;
}

export interface Vessel {
  id: string;
  name: string;
  imoNumber: string;
  callSign: string;
  vesselTypeId: string;
  capacity?: number;
  length?: number;
  width?: number;
  draft?: number;
}

export interface CreateVesselDto {
  name: string;
  imoNumber: string;
  callSign: string;
  vesselTypeId: string;
  capacity?: number;
  length?: number;
  width?: number;
  draft?: number;
}

export interface UpdateVesselDto {
  name?: string;
  imoNumber?: string;
  callSign?: string;
  vesselTypeId?: string;
  capacity?: number;
  length?: number;
  width?: number;
  draft?: number;
}
