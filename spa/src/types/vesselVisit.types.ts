/**
 * VesselVisit Type Definitions
 */

export interface Qualification {
  code: string;
  name: string;
}

export interface StaffMember {
    id: string;
    shortName: string;
    email: string;
    phone: string;
    startDay: number | string; 
    endDay: number | string;
    startHour: string; 
    endHour: string;
    status: string; 
    auditTimestamp?: string;
    auditReason?: string;
    vesselVisitIds: string[];
    qualifications: Qualification[];
}

export interface ShippingAgentRepresentative {
    id: string;
    name: string;
    citizenId: string;
    nacionality: string;
    email: string;
    phoneNumber: string;
    active: boolean;
}

export interface Dock {
    id: string;
    dockName: string;
    docklocation: string;
    length: number;
    depth: number;
    maxDraft: number;
    storageAreaIds: string[];
    vesselTypeIds: string[];
    vesselVisitsIds?: string[];
}

export enum ResourceStatusEnum {
    Active = 'Active',
    Inactive = 'Inactive',
    Maintenance = 'Maintenance',
    Empty = ''
}

export interface Resource {
    id: string;
    code: string;
    description: string;
    typeName: string;
    isMovable: boolean;
    craneContainersPerHour?: number;
    truckContainersPerTrip?: number;
    TruckAverageSpeedPerHour?: number;
    status: ResourceStatusEnum;
    setupTimeSeconds: number;
    formattedSetupTime: string;
    requiredQualificationCodes: string[];
    assignedDockId?: string;
    vesselVisitIds?: string[];
    assignedDockDisplay: string;
}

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
  safetyCrew?: VesselPersonnel[];
  vesselType: VesselType;
  vesselVisits?: any[];
}

// Vessel Visit Enums and Interfaces

export enum VisitStatusEnum {
    InProgress = 'InProgress',
    Submitted = 'Submitted',
    Approved = 'Approved',
    Rejected = 'Rejected',
    Empty = ''
}

export enum CargoTypeEnum {
    Refrigerated = 'Refrigerated',
    General = 'General',
    Hazardous = 'Hazardous',
    Oversized = 'Oversized',
    Empty = ''
} 

export interface CargoManifest {
    containerIso: string[];
    unmberOfContainers: number;
    isDangerousCargo: boolean;
    cargoType: CargoTypeEnum;
}

export interface VesselVisit {
    id: string;
    visitId: string;
    eta: Date;
    etd: Date;
    visitStatus : VisitStatusEnum;
    rejectionReason?: string;
    decisionLogs?: string[];
    cargoManifestLoading?: string[];
    cargoManifestUnloading?: string[];
    vessel: Vessel;
    dock?: Dock;
    staffMembers: StaffMember[];
    resources?: Resource[];
    shippingAgentRepresentative: ShippingAgentRepresentative;
    isDeleted: boolean;
    deletedAt?: Date;
}

export interface CreatingVesselVisitDto {
    visitId: string;
    eta: Date;
    etd: Date;
    cargoManifestLoading?: string[];
    cargoManifestUnloading?: string[];
    vesselId : string;
    staffMemberIds?: string[];
    resourceIds?: string[];
    shippingAgentRepresentativeId: string;
}

export interface UpdateVesselVisitDto {
    visitId: string;
    eta: Date;
    etd: Date;
    visitStatus : VisitStatusEnum;
    rejectionReason?: string;
    decisionLogs?: string[];
    cargoManifestLoading?: string[];
    cargoManifestUnloading?: string[];
    vesselId : string;
    dockId?: string;
    staffMemberIds?: string[];
    resourceIds?: string[];
    shippingAgentRepresentative: ShippingAgentRepresentative;
}

export interface ApproveVesselVisitDto {
    dockId: string;
    officerId: string;
}

export interface RejectVesselVisitDto {
    rejectionReason: string;
    officerId: string;
}