/**
 * Dock Definitions
 */

export interface Dock {
    id: string;
    dockName: string;
    dockLocation: string;
    lenght: number;
    depth: number;
    maxDraft: number;
    storageAreas: string[];
    vesselTypes: string[];
    vesselVisits: string[];
}

export interface CreatingDockDto {
    dockName: string;
    dockLocation: string;
    lenght: number;
    depth: number;
    maxDraft: number;
    storageAreas?: string[];
    vesselTypes?: string[];
}

export interface SearchDock {
    name?: string;
    location?: string;
    vesselTypeName?: string;
}

export interface UpdateDockDto {
    id: string;
    dockName: string;
    lenght: number;
    depth: number;
    maxDraft: number;
    storageAreas: string[];
    vesselTypes: string[];
    vesselVisits: string[];
}
