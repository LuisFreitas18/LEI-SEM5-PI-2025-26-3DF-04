/**
 * DockPortView Definitions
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

export interface Credentials {
    citizenId: string;
    email: string;
    nationality: string;
    phoneNumber: string;
}

export interface ShippingAgentRepresentativeFromVisit {
    active: boolean;
    credential: Credentials;
    id: string;
    name: string;
    organizationId?: string;
    vesselVisits?: VesselVisit[];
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

export interface CreatingShippingAgentRepresentativeDto {
    name: string;
    citizenId: string;
    nacionality: string;
    email: string;
    phoneNumber: string;
}

export interface ShippingAgentOrganization {
    id: string;
    legalName: string;
    alternativeName?: string;
    address: string;
    taxNumber: string;
    representatives: ShippingAgentRepresentative[];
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

export enum StorageTypeEnum {
    Yard = 'Yard',
    Warehouse = 'Warehouse',
    Empty = ''
}

export interface StorageArea {
    id: string;
    areaId: string;
    maxCapacityTEU: number;
    currentOccupancyTEU: number;
    location: string;
    storageType: StorageTypeEnum;
    docks?: Dock[];
}

export enum ResourceStatusEnum {
    Active = 'Active',
    Inactive = 'Inactive',
    Maintenance = 'Maintenance',
    Empty = ''
}

export interface ResourceType {
    isMovable: boolean;
    movableType: string;
    staticType: string;
}

export interface Resource {
    id: string;
    code: string;
    description: string;
    typeName: string;
    type: ResourceType;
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
    numberOfContainers: number;
    isDangerousCargo: boolean;
    cargoType: CargoTypeEnum;
}

export interface DecisionLogs {
    timestamp: Date;
    decisionStatus: VisitStatusEnum;
    officerId: string;
}

export interface VesselVisit {
    id: string;
    visitId: string;
    eta: Date;
    etd: Date;
    visitStatus : VisitStatusEnum;
    rejectionReason?: string;
    decisionLogs?: DecisionLogs[];
    cargoManifestLoading?: CargoManifest;
    cargoManifestUnloading?: CargoManifest;
    vessel: Vessel;
    dock?: Dock;
    staffMembers: StaffMember[];
    resources?: Resource[];
    shippingAgentRepresentative: ShippingAgentRepresentativeFromVisit;
    createdAt: Date;
    isDeleted: boolean;
    deletedAt?: Date;
}

export interface DockPortView {
    id: string;
    dockName: string;
    dockLocation: string;
    length: number;
    depth: number;
    maxDraft: number;

    storageAreas: StorageArea[];
    vesselTypes: VesselType[];
    fixedResources: Resource[];
    vesselVisits: VesselVisit[];
}
