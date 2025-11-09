/**
 * StorageArea Type Definitions
 */

export enum StorageTypeEnum {
    Yard = 'Yard',
    Warehouse = 'Warehouse',
    Empty = ''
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

export interface StorageArea {
    id: string;
    areaId: string;
    maxCapacityTEU: number;
    currentOccupancyTEU: number;
    location: string;
    storageType: StorageTypeEnum;
    docks?: Dock[];
}

export interface CreatingStorageAreaWithDocksDto {
    areaId: string;
    maxCapacityTEU: number;
    currentOccupancyTEU: number;
    location: string;
    storageType: StorageTypeEnum;
    dockIds?: string[];
}

