/**
 * SceneObjectFactory - Factory class for creating 3D objects from HTTP data
 * Handles object creation, positioning, and rendering based on DockPortViews JSON response
 * Enhanced with dynamic vessel management and time-based visibility optimization
 */

import * as THREE from 'three';
import { createContainer, createDock, createGround, createResource, createStorageArea, createVessel, createTerrain, createRealisticSky, updateSkyForTime, createTerrainMountain, SunInfo } from '../helpers/sceneHelpers';
import { ObjectManager } from './ObjectManager';
import { PortElementType } from '../types';
import { DockPortView } from '../types/dockPortView.types';

// Cargo colors
const UNLOADING_CARGO_COLOR = 0x800080; // Purple
const LOADING_CARGO_COLOR = 0x00ff00; // Green

// US 4.2.4 - Vessel operational status colors
const VESSEL_STATUS_COLORS = {
  WAITING: 0xffff00,      // Yellow - Waiting
  LOADING: 0x00ff00,      // Green - Loading
  UNLOADING: 0xff6600,    // Orange - Unloading
  BOTH: 0x00ffff,         // Cyan - Loading & Unloading
  APPROVED: 0x0099ff,     // Blue - Approved but not started
  SUBMITTED: 0xaaaaaa,    // Gray - Submitted/Pending
  DEFAULT: 0xffffff       // White - Unknown/Other
};

/**
 * Determine vessel operational status based on vessel visit data
 * US 4.2.4 - Returns status string and color for visual representation
 */
function getVesselOperationalStatus(vesselVisit: any): { status: string; color: number; description: string } {
  const hasLoading = vesselVisit.cargoManifestLoading && vesselVisit.cargoManifestLoading.numberOfContainers > 0;
  const hasUnloading = vesselVisit.cargoManifestUnloading && vesselVisit.cargoManifestUnloading.numberOfContainers > 0;
  const visitStatus = vesselVisit.visitStatus || 'Empty';

  // Determine operational state
  if (hasLoading && hasUnloading) {
    return { 
      status: 'LOADING_AND_UNLOADING', 
      color: VESSEL_STATUS_COLORS.BOTH,
      description: 'Loading & Unloading Operations' 
    };
  } else if (hasLoading) {
    return { 
      status: 'LOADING', 
      color: VESSEL_STATUS_COLORS.LOADING,
      description: 'Loading Cargo' 
    };
  } else if (hasUnloading) {
    return { 
      status: 'UNLOADING', 
      color: VESSEL_STATUS_COLORS.UNLOADING,
      description: 'Unloading Cargo' 
    };
  } else if (visitStatus === 'InProgress') {
    return { 
      status: 'WAITING', 
      color: VESSEL_STATUS_COLORS.WAITING,
      description: 'Waiting / Docked' 
    };
  } else if (visitStatus === 'Approved') {
    return { 
      status: 'APPROVED', 
      color: VESSEL_STATUS_COLORS.APPROVED,
      description: 'Approved - Awaiting Operations' 
    };
  } else if (visitStatus === 'Submitted') {
    return { 
      status: 'SUBMITTED', 
      color: VESSEL_STATUS_COLORS.SUBMITTED,
      description: 'Pending Approval' 
    };
  }

  return { 
    status: 'UNKNOWN', 
    color: VESSEL_STATUS_COLORS.DEFAULT,
    description: 'Status Unknown' 
  };
}

// Position reference variables
const BASE_DISTANCE_BETWEEN_DOCKS = 205;
var next_dock_distance = BASE_DISTANCE_BETWEEN_DOCKS;
const STORAGE_AREA_SIZE = 60; // Base size for storage areas
const STORAGE_GRID_COLS = 3; // Grid columns for storage areas
const RESOURCE_OFFSET = 36; // Distance from dock to fixed resources
const BASE_GROUND_WIDTH = 100; // Base width for ground area
const EXTRA_GROUND_WIDTH = 40; // Extra width for ground area

var currentDockPos = { x: 0, y: 0, z: 0 };


// Types for cached vessel data
interface CachedVesselVisit {
  id: string;
  vesselName: string;
  vesselType: string;
  captain: string;
  owner: string;
  eta: Date;
  etd: Date;
  dockId: string;
  position: { x: number; y: number; z: number };
  isVisible: boolean;
  meshId?: string;
  cargoContainers: {
    loading?: { meshId: string; numberOfContainers: number; isoCodes?: string[] };
    unloading?: { meshId: string; numberOfContainers: number; isoCodes?: string[] };
  };
  assignedResources?: { meshId: string; resourceType: string };
  shippingAgentRepresentative?: string;
  vesselVisitData?: any; // US 4.2.4 - Store full vessel visit data for status determination
}

interface VesselDataCache {
  data: CachedVesselVisit[];
  lastUpdated: Date;
  isValid: boolean;
}

/**
 * Normalizes ISO codes to a clean string array
 */
function normalizeIsoCodes(raw: any): string[] {
  if (Array.isArray(raw)) {
    return raw.filter(Boolean).map((v: any) => String(v));
  }
  if (raw === null || raw === undefined) return [];
  // If backend sends a single code as string, wrap it
  return [String(raw)];
}

/**
 * Factory class for creating 3D scene objects from HTTP data
 * Enhanced with dynamic vessel management and caching
 */
export class SceneObjectFactory {
  private objectManager: ObjectManager;
  private vesselCache: VesselDataCache;

  constructor(objectManager: ObjectManager) {
    this.objectManager = objectManager;
    this.vesselCache = {
      data: [],
      lastUpdated: new Date(0),
      isValid: false
    };
  }

  /**
   * Manually refresh ALL scene data (docks, vessels, etc.) and update the scene
   * This is for when users add new docks, vessel visits, etc.
   */
  async refreshAllSceneData(): Promise<void> {
    console.log('🔄 Refreshing ALL scene data from server...');

    // Get current time from global context
    const { getGlobalTime } = await import('../contexts/TimeContext');
    const currentTime = getGlobalTime();

    // Perform complete refresh (like F5)
    await this.performCompleteRefresh(currentTime);
  }

  /**
   * Create all objects from scene data (typically from HTTP response)
   * Enhanced with optimized vessel management
   */
  async createDockObjectsFromData(dockPortView: DockPortView[], currentTime?: Date): Promise<void> {
    console.log('🏭 SceneObjectFactory: Creating enhanced scene objects...', dockPortView);

    // 1. Create realistic sky first (renders behind everything)
    const sky = createRealisticSky();
    this.objectManager.addObject({
      id: 'sky-realistic',
      type: PortElementType.BACKGROUND,
      mesh: sky,
      metadata: { isSky: true, isRealisticSky: true }
    });

    // 3. Create terrain - closer and more visible
    createTerrain({ x: -750, y: - 0.7, z: 100 }, { x: 0.35, y: 1, z: 50 }, { x: - Math.PI / 2, y: 0, z: 0 }).then((terrainMesh) => {
      if (terrainMesh) {
        this.objectManager.addObject({
          id: 'terrain-background',
          type: PortElementType.TERRAIN,
          mesh: terrainMesh,
          metadata: { isTerrainBackground: true }
        });
      }
    });

    // 4. Create Terrain Mountain
    createTerrainMountain({ x: -1200 , y: -155, z: 0 }, { x: 6500, y: 6000, z: 6000 }, { x: 0, y: Math.PI / 2, z: 0 }).then((terrainMountainMesh) => {
      if (terrainMountainMesh) {
        this.objectManager.addObject({
          id: 'terrain-mountain',
          type: PortElementType.TERRAIN,
          mesh: terrainMountainMesh,
          metadata: { isTerrainMountain: true }
        });
      }
    });

    // Create docks
    await this.createDocksFromData(dockPortView);

    // Initialize vessel data cache from HTTP response (single operation)
    await this.initializeVesselData(dockPortView);

    // Update vessel visibility based on current time (if provided)
    if (currentTime) {
      await this.updateVesselVisibility(currentTime);
    }

    console.log('✅ SceneObjectFactory: All objects created successfully');
  }


  async createDocksFromData(dockPortView: DockPortView[]): Promise<void> {
    console.log('🏗️ Creating docks with enhanced layout...');

    const dockCreationPromises: Promise<void>[] = [];

    for (const dock of dockPortView) {
      console.log(`Creating dock complex: ${dock.dockName} (ID: ${dock.id})`);
      console.log(`  📊 Storage Areas: ${dock.storageAreas.length}, Fixed Resources: ${dock.fixedResources.length}`);

      const dockPromise = this.createDockComplex(dock, currentDockPos);
      dockCreationPromises.push(dockPromise);

      // Update current dock position reference
      currentDockPos = {
        x: currentDockPos.x,
        y: currentDockPos.y,
        z: currentDockPos.z + next_dock_distance
      };
    }

    // Wait for all docks to be created before proceeding
    await Promise.all(dockCreationPromises);
    console.log('✅ All dock complexes created and added to ObjectManager');
  }

  /**
   * Create a complete dock complex with ground, storage areas, and fixed resources
   */
  private async createDockComplex(dock: DockPortView, basePosition: { x: number; y: number; z: number }): Promise<void> {
    const storageCount = dock.storageAreas.length;
    const fixedResourcesCount = dock.fixedResources.filter(resource => !resource.isMovable).length;

    // Calculate how many rows we need based on storage areas and resources
    const storageRows = Math.ceil(storageCount / STORAGE_GRID_COLS);
    const resourceRows = Math.ceil(fixedResourcesCount / 2); // Assume 2 resources per row
    const totalRows = Math.max(storageRows, resourceRows, 1); // At least 1 row

    const additionalRows = Math.max(0, totalRows - 1);
    next_dock_distance = BASE_DISTANCE_BETWEEN_DOCKS + (additionalRows * EXTRA_GROUND_WIDTH);

    console.log(`📐 Ground expansion: storage=${storageCount}, resources=${fixedResourcesCount}, rows=${totalRows}`);

    // 1. Create main dock
    const dockMesh = await createDock(basePosition, { x: 2.3, y: 1.5, z: 2.4 }, { x: 0, y: 0, z: 0 });
    if (dockMesh) {
      this.objectManager.addObject({
        id: dock.id,
        type: PortElementType.GROUND,
        mesh: dockMesh,
        metadata: { dockId: dock.id, 
          dockName: dock.dockName, 
          dockLocation: dock.dockLocation, 
          dockLength: dock.length,
          numberOfAssignedStorageAreas: dock.storageAreas.length,
          numberOfAssignedFixedResources: dock.fixedResources.length
        }
      });
    }

    // 2. Create expanded ground area using Group (GROUND model - yellow in diagram)
    await this.createExpandedGroundGroup(dock, basePosition, additionalRows, totalRows);

    // 3. Create storage areas in grid format (green in diagram)
    await this.createStorageAreasGrid(dock, {x: basePosition.x - 170, y: basePosition.y, z: basePosition.z - 120});

    // 4. Create fixed resources near dock (purple in diagram)  
    await this.createFixedResources(dock, basePosition);
  }

  /**
   * Create expanded ground area using THREE.Group for dynamic Z expansion
   */
  private async createExpandedGroundGroup(dock: DockPortView, basePosition: { x: number; y: number; z: number }, additionalRows: number, totalRows: number): Promise<void> {
    // Create a group to hold multiple ground segments
    const groundGroup = new THREE.Group();

    // Calculate additional rows (extra segments beyond the first)

    console.log(`🟨 Creating ground: 1 base segment (baseWidth) + ${additionalRows} extra segments (extraWidth) for ${totalRows} rows`);

    // 1. Create base ground segment (always exists) - uses BASE_GROUND_WIDTH
    const baseGroundSegment = await createGround(
      { x: 0, y: 0, z: 0 }, // Position relative to group
      { x: 11, y: 0.3, z: BASE_GROUND_WIDTH / 10 },
      { x: 0, y: 0, z: 0 },
      'GROUND',
      'CONCRETE'
    );

    if (baseGroundSegment) {
      baseGroundSegment.position.set(-166, 0, BASE_GROUND_WIDTH / 2 - 20);
      groundGroup.add(baseGroundSegment);
    }

    // 2. Create additional segments for extra rows - uses EXTRA_GROUND_WIDTH
    for (let i = 0; i < additionalRows; i++) {
      const extraSegment = await createGround(
        { x: 0, y: 0, z: 0 },
        { x: 11, y: 0.3, z: EXTRA_GROUND_WIDTH / 10 },
        { x: 0, y: 0, z: 0 },
        'GROUND',
        'CONCRETE'
      );

      if (extraSegment) {
        extraSegment.position.set(
          -166,
          0,
          BASE_GROUND_WIDTH / 2 - 20 + BASE_GROUND_WIDTH + (i * EXTRA_GROUND_WIDTH)
        );
        groundGroup.add(extraSegment);
      }
    }

    // 3. Create street in the surface of the last segment
    const streetSegment = await createGround(
      { x: 0, y: 0, z: 0 },
      { x: 4.2, y: 1, z: 2.25 },
      { x: 0, y: 0, z: 0 },
      'STREET',
    );
    if (streetSegment) {
      streetSegment.position.set(
        -163,
        0.01,
        BASE_GROUND_WIDTH / 2 - 45 + BASE_GROUND_WIDTH + (additionalRows * EXTRA_GROUND_WIDTH)
      );
      groundGroup.add(streetSegment);
    }


    // Position the entire group
    groundGroup.position.set(basePosition.x, basePosition.y, basePosition.z);

    // Add the group to ObjectManager
    this.objectManager.addObject({
      id: `ground-${dock.id}`,
      type: PortElementType.GROUND,
      mesh: groundGroup,
      metadata: {
        dockId: dock.id,
        dockName: dock.dockName,
        elementType: 'expanded-ground-group',
        baseSegments: 1,
        extraSegments: additionalRows,
        totalRows: totalRows,
        baseWidth: BASE_GROUND_WIDTH,
        extraWidth: EXTRA_GROUND_WIDTH,
        numberOfAssignedStorageAreas: dock.storageAreas.length,
        numberOfAssignedFixedResources: dock.fixedResources.length,
        dockLocation: dock.dockLocation,
        dockLength: dock.length
      }
    });

    console.log(`✅ Ground group created for dock: ${dock.dockName} - 1 base + ${additionalRows} extra segments`);
  }

  /**
   * Create storage areas in a 3-column grid
   */
  private async createStorageAreasGrid(dock: DockPortView, basePosition: { x: number; y: number; z: number }): Promise<void> {
    const storageAreas = dock.storageAreas;

    for (let i = 0; i < storageAreas.length; i++) {
      const storageArea = storageAreas[i];
      const row = Math.floor(i / STORAGE_GRID_COLS);
      const col = i % STORAGE_GRID_COLS;

      const storagePosition = {
        // Shift to the right so the first column sits near the right edge of the ground
        x: basePosition.x + (col - 1) * STORAGE_AREA_SIZE,
        y: basePosition.y + 0.5,
        // Move start down the ground so row 0 sits closer to the far/right edge
        z: basePosition.z + BASE_GROUND_WIDTH - 10 + (row * STORAGE_AREA_SIZE)
      };

      const storageType = storageArea.storageType === 'Warehouse' ? 'WAREHOUSE' : 'YARD';
      const storageMesh = await createStorageArea(
        storagePosition,
        { x: 2.4, y: 2.4, z: 2.4 },
        { x: 0, y: 0, z: 0 },
        storageType
      );

      if (storageMesh) {
        this.objectManager.addObject({
          id: storageArea.id,
          type: PortElementType.STORAGE_AREA,
          mesh: storageMesh,
          metadata: {
            dockId: dock.id,
            dockName: dock.dockName,
            storageAreaId: storageArea.areaId,
            storageType: storageArea.storageType,
            maxCapacity: storageArea.maxCapacityTEU,
            currentOccupancy: storageArea.currentOccupancyTEU
          }
        });
        console.log(`🟢 Storage area created: ${storageType} at row=${row}, col=${col}`);
      }
    }
  }

  /**
   * Create fixed resources (cranes) near the dock
   */
  private async createFixedResources(dock: DockPortView, basePosition: { x: number; y: number; z: number }): Promise<void> {
    const fixedResources = dock.fixedResources.filter(resource => !resource.isMovable);

    for (let i = 0; i < fixedResources.length; i++) {
      const resource = fixedResources[i];

      const resourcePosition = {
        x: basePosition.x - 72, // Close to dock on vessel side
        y: basePosition.y + 23,
        z: basePosition.z + 28 + (i * 3) - ((fixedResources.length - 1) * 1.5) + (RESOURCE_OFFSET * i)  // Center multiple resources
      };

      const resourceMesh = await createResource(
        resourcePosition,
        { x: 5.5, y: 5.5, z: 5.5 },
        { x: 0, y: 0, z: 0 },
        'FIXED'
      );

      if (resourceMesh) {
        this.objectManager.addObject({
          id: resource.id,
          type: PortElementType.FIXED_RESOURCE,
          mesh: resourceMesh,
          metadata: {
            dockId: dock.id,
            resourceType: 'fixed',
            resourceCode: resource.code,
            description: resource.description,
            status: resource.status
          }
        });
        console.log(`🟣 Fixed resource created: ${resource.code} (${resource.description})`);
      }
    }
  }

  /**
   * Initialize vessel data from HTTP response (called once per refresh)
   */
  async initializeVesselData(dockPortView: DockPortView[]): Promise<void> {
    console.log('🚢 Initializing vessel data cache from HTTP response...');

    const vesselVisits: CachedVesselVisit[] = [];
    let dockIndex = 0;

    for (const dock of dockPortView) {
      for (const vesselVisit of dock.vesselVisits) {
        const assignedDock = this.objectManager.getObject(dock.id);

        let vesselPosition: { x: number; y: number; z: number };

        if (assignedDock) {
          vesselPosition = {
            x: assignedDock.mesh.position.x,
            y: assignedDock.mesh.position.y + 10,
            z: assignedDock.mesh.position.z + 28
          };
          console.log(`✅ Vessel positioned relative to dock: ${dock.dockName} at ${JSON.stringify(assignedDock.mesh.position)}`);
        } else {
          vesselPosition = {
            x: 15,
            y: 2,
            z: dockIndex * BASE_DISTANCE_BETWEEN_DOCKS
          };
          console.log(`⚠️ Dock not found in ObjectManager, using fallback positioning for vessel: ${vesselVisit.vessel.vesselName}`);
        }

        // Check for cargo manifests
        const hasLoadingCargo = vesselVisit.cargoManifestLoading && vesselVisit.cargoManifestLoading.numberOfContainers > 0;
        const hasUnloadingCargo = vesselVisit.cargoManifestUnloading && vesselVisit.cargoManifestUnloading.numberOfContainers > 0;
        const hasResources = (vesselVisit.resources || []).some(res => res.type.isMovable);

        console.log(`Processing vessel visit: ${vesselVisit.vessel.vesselName} (ID: ${vesselVisit.id}) for dock: ${dock.dockName}, vessel position: ${JSON.stringify(vesselPosition)}`);
        if (hasLoadingCargo) {
          console.log(`  📦 Has loading cargo: ${vesselVisit.cargoManifestLoading!.numberOfContainers} containers (GREEN)`);
        }
        if (hasUnloadingCargo) {
          console.log(`  📦 Has unloading cargo: ${vesselVisit.cargoManifestUnloading!.numberOfContainers} containers (PURPLE)`);
        }
        if (hasResources) {
          console.log(`  ⚙️ Has resources assigned: ${vesselVisit.resources!.length} resources`);
        }

        const cachedVessel: CachedVesselVisit = {
          id: vesselVisit.id,
          vesselName: vesselVisit.vessel.vesselName,
          vesselType: vesselVisit.vessel.vesselType?.toString() || 'Unknown',
          captain: vesselVisit.vessel.captain?.name || 'N/A',
          owner: vesselVisit.vessel.owner || 'Unknown',
          eta: new Date(vesselVisit.eta),
          etd: new Date(vesselVisit.etd),
          dockId: dock.id,
          position: vesselPosition,
          isVisible: false,
          meshId: `vessel-${vesselVisit.id}`,
          vesselVisitData: vesselVisit, // US 4.2.4 - Store complete vessel visit data for status determination
          cargoContainers: {
            loading: hasLoadingCargo ? {
              meshId: `cargo-loading-${vesselVisit.id}`,
              numberOfContainers: vesselVisit.cargoManifestLoading!.numberOfContainers, 
              isoCodes: normalizeIsoCodes(vesselVisit.cargoManifestLoading!.containerIso)
            } : undefined,
            unloading: hasUnloadingCargo ? {
              meshId: `cargo-unloading-${vesselVisit.id}`,
              numberOfContainers: vesselVisit.cargoManifestUnloading!.numberOfContainers,
              isoCodes: normalizeIsoCodes(vesselVisit.cargoManifestUnloading!.containerIso)
            } : undefined
          },
          assignedResources: hasResources ? {
            meshId: `resources-${vesselVisit.id}`,
            resourceType: 'movable',
          } : undefined,
          shippingAgentRepresentative: vesselVisit.shippingAgentRepresentative?.name || undefined,
        };
        vesselVisits.push(cachedVessel);
      }
      dockIndex++;
    }

    this.vesselCache = {
      data: vesselVisits,
      lastUpdated: new Date(),
      isValid: true
    };

    console.log(`✅ Vessel data cache initialized with ${vesselVisits.length} vessels`);
  }

  /**
   * Update vessel visibility based on current time (optimized - no HTTP calls)
   */
  async updateVesselVisibility(currentTime: Date): Promise<void> {
    if (!this.vesselCache.isValid || this.vesselCache.data.length === 0) {
      console.log('⚠️ Vessel cache invalid or empty, skipping visibility update');
      return;
    }

    console.log(`🕐 Updating vessel visibility for time: ${currentTime.toISOString()}`);
    let visibilityChanges = 0;

    for (const cachedVessel of this.vesselCache.data) {
      const shouldBeVisible = currentTime >= cachedVessel.eta && currentTime <= cachedVessel.etd;
      const existingMesh = cachedVessel.meshId ? this.objectManager.getObject(cachedVessel.meshId) : undefined;

      if (shouldBeVisible && !cachedVessel.isVisible) {
        // Show vessel
        await this.showVessel(cachedVessel);
        cachedVessel.isVisible = true;
        visibilityChanges++;
        console.log(`🚢 ✅ Showing vessel: ${cachedVessel.vesselName}`);

      } else if (!shouldBeVisible && (cachedVessel.isVisible || existingMesh)) {
        // Hide vessel even if state flag got out of sync but mesh still exists
        this.hideVessel(cachedVessel);
        cachedVessel.isVisible = false;
        visibilityChanges++;
        console.log(`🚢 ❌ Hiding vessel: ${cachedVessel.vesselName}`);
      }
    }

    if (visibilityChanges > 0) {
      console.log(`🔄 Vessel visibility updated: ${visibilityChanges} changes made`);
    }
  }

  /**
   * Show a vessel in the scene (create mesh if needed)
   */
  private async showVessel(cachedVessel: CachedVesselVisit): Promise<void> {
    // Ensure meshId remains stable across visibility toggles
    cachedVessel.meshId = cachedVessel.meshId ?? `vessel-${cachedVessel.id}`;

    // Check if vessel mesh already exists
    if (this.objectManager.getObject(cachedVessel.meshId!)) {
      console.log(`🚢 Vessel mesh already exists: ${cachedVessel.meshId}`);
      return;
    }

    // Create new vessel mesh
    const vesselMesh = await createVessel(
      cachedVessel.position,
      { x: 0.024, y: 0.0275, z: 0.024 },
      { x: 0, y: Math.PI / 2, z: 0 }
    );

    if (vesselMesh) {
      // US 4.2.4 - Determine operational status and apply visual indicator
      const vesselVisitData = (cachedVessel as any).vesselVisitData || {};
      const statusInfo = getVesselOperationalStatus(vesselVisitData);
      
      console.log(`🎨 Creating status indicator for vessel ${cachedVessel.vesselName}:`, {
        status: statusInfo.status,
        color: statusInfo.color.toString(16),
        description: statusInfo.description
      });
      
      // Create animated status indicator group with MASSIVE visible elements
      const statusGroup = new THREE.Group();
      statusGroup.name = 'statusIndicatorGroup';
      statusGroup.position.set(0, 1200, 0); // Extremely high in the sky
      
      // Create MASSIVE glowing sphere (very visible)
      const sphereGeometry = new THREE.SphereGeometry(240, 32, 32);
      const sphereMaterial = new THREE.MeshBasicMaterial({
        color: statusInfo.color,
        transparent: false // Solid, no transparency issues
      });
      const statusSphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
      statusSphere.name = 'statusSphere';
      statusGroup.add(statusSphere);
      
      // Create MASSIVE cone pointing down (arrow shape)
      const coneGeometry = new THREE.ConeGeometry(200, 480, 32);
      const coneMaterial = new THREE.MeshBasicMaterial({
        color: statusInfo.color,
        transparent: false
      });
      const statusCone = new THREE.Mesh(coneGeometry, coneMaterial);
      statusCone.name = 'statusCone';
      statusCone.position.set(0, -600, 0); // Below sphere with spacing
      statusCone.rotation.x = Math.PI; // Rotate 180° to point DOWN towards sphere
      statusGroup.add(statusCone);
      
      // Create thick cylinder for arrow shaft
      // const cylinderGeometry = new THREE.CylinderGeometry(60, 60, 320, 16);
      const cylinderMaterial = new THREE.MeshBasicMaterial({
        color: statusInfo.color,
        transparent: false
      });
     
      
      // Add VERY BRIGHT point light for glow
      const statusLight = new THREE.PointLight(statusInfo.color, 600, 1200);
      statusLight.name = 'statusLight';
      statusLight.position.set(0, 0, 0);
      statusGroup.add(statusLight);
      
      // Store references for animation
      (statusGroup as any).animationOffset = Math.random() * Math.PI * 2;
      (statusGroup as any).sphereMaterial = sphereMaterial;
      (statusGroup as any).coneMaterial = coneMaterial;
      (statusGroup as any).cylinderMaterial = cylinderMaterial;
      (statusGroup as any).statusLight = statusLight;
      
      vesselMesh.add(statusGroup);
      
      console.log(`✅ Status indicator added to vessel ${cachedVessel.vesselName} at position:`, statusGroup.position);
      console.log(`   - Sphere radius: 240, Cone height: 480, Total children: ${statusGroup.children.length}`);

      this.objectManager.addObject({
        id: cachedVessel.meshId!,
        type: PortElementType.VESSEL,
        mesh: vesselMesh,
        metadata: {
          vesselType: cachedVessel.vesselType,
          vesselName: cachedVessel.vesselName,
          eta: cachedVessel.eta,
          etd: cachedVessel.etd,
          captain: cachedVessel.captain,
          owner: cachedVessel.owner,
          shippingAgentRepresentative: cachedVessel.shippingAgentRepresentative || 'N/A',
          // US 4.2.4 - Add operational status to metadata
          operationalStatus: statusInfo.status,
          operationalStatusDescription: statusInfo.description,
          operationalStatusColor: `#${statusInfo.color.toString(16).padStart(6, '0')}`
        }
      });
    }

    // Create cargo containers if they exist
    await this.createCargoContainers(cachedVessel);
    await this.createAssignedResources(cachedVessel);
  }

  /**
   * Hide a vessel from the scene (remove mesh)
   */
  private hideVessel(cachedVessel: CachedVesselVisit): void {
    console.log(`🗑️ Hiding vessel: ${cachedVessel.vesselName} with cargo and resources:`, {
      loading: cachedVessel.cargoContainers.loading ? 'YES' : 'NO',
      unloading: cachedVessel.cargoContainers.unloading ? 'YES' : 'NO',
      hasResource: cachedVessel.assignedResources ? 'YES' : 'NO'
    });

    // Remove vessel mesh
    if (cachedVessel.meshId && this.objectManager.getObject(cachedVessel.meshId)) {
      this.objectManager.removeObject(cachedVessel.meshId);
      console.log(`✅ Vessel mesh removed: ${cachedVessel.meshId}`);
    } else {
      console.log(`⚠️ Vessel mesh not found: ${cachedVessel.meshId}`);
    }

    // Remove cargo containers FIRST
    this.removeCargoContainers(cachedVessel);
    
    // Remove assigned resources AFTER
    this.removeAssignedResources(cachedVessel);
    
    // Mark vessel as not visible
    cachedVessel.isVisible = false;
    
    console.log(`✅ Vessel ${cachedVessel.vesselName} completely hidden from scene`);
  }

  /**
   * Create cargo containers for a vessel
   */
  private async createCargoContainers(cachedVessel: CachedVesselVisit): Promise<void> {
    const vesselPosition = cachedVessel.position;

    // Create loading cargo (green)
    if (cachedVessel.cargoContainers.loading) {
      const loadingPosition = {
        x: vesselPosition.x - 5,
        y: vesselPosition.y,
        z: vesselPosition.z
      };

      const loadingCargoMesh = await createContainer(
        loadingPosition,
        { x: 0.0265, y: 0.0265, z: 0.0265 },
        { x: 0, y: 0, z: 0 },
        LOADING_CARGO_COLOR
      );

      if (loadingCargoMesh) {
        this.objectManager.addObject({
          id: cachedVessel.cargoContainers.loading.meshId,
          type: PortElementType.CARGO,
          mesh: loadingCargoMesh,
          metadata: {
            cargoType: 'loading',
            vesselId: cachedVessel.id,
            numberOfContainers: cachedVessel.cargoContainers.loading.numberOfContainers,
            isoCodes: cachedVessel.cargoContainers.loading.isoCodes || [],
            color: 'green'
          }
        });
        console.log(`📦 Created loading cargo (GREEN) for vessel: ${cachedVessel.vesselName}`);
      }
    }

    // Create unloading cargo (purple)
    if (cachedVessel.cargoContainers.unloading) {
      const unloadingPosition = {
        x: vesselPosition.x + 19.5,
        y: vesselPosition.y,
        z: vesselPosition.z
      };

      const unloadingCargoMesh = await createContainer(
        unloadingPosition,
        { x: 0.0265, y: 0.0265, z: 0.0265 },
        { x: 0, y: 0, z: 0 },
        UNLOADING_CARGO_COLOR
      );

      if (unloadingCargoMesh) {
        this.objectManager.addObject({
          id: cachedVessel.cargoContainers.unloading.meshId,
          type: PortElementType.CARGO,
          mesh: unloadingCargoMesh,
          metadata: {
            cargoType: 'unloading',
            vesselId: cachedVessel.id,
            numberOfContainers: cachedVessel.cargoContainers.unloading.numberOfContainers,
            isoCodes: cachedVessel.cargoContainers.unloading.isoCodes || [],
            color: 'purple'
          }
        });
        console.log(`📦 Created unloading cargo (PURPLE) for vessel: ${cachedVessel.vesselName}`);
      }
    }
  }

  /**
   * Create assigned Resources for a vessel
   */
  private async createAssignedResources(cachedVessel: CachedVesselVisit): Promise<void> {
    const vesselPosition = cachedVessel.position;

    // Create loading cargo (green)
    if (cachedVessel.assignedResources) {
      const assignedResourcesPosition = {
        x: vesselPosition.x + 13,
        y: vesselPosition.y - 9,
        z: vesselPosition.z - 20
      };

      const assignedResourceMesh = await createResource(
        assignedResourcesPosition,
        { x: 0.001, y: 0.001, z: 0.001 },
        { x: 0, y: Math.PI / 2, z: 0 },
        'MOVABLE'
      );

      if (assignedResourceMesh) {
        this.objectManager.addObject({
          id: cachedVessel.assignedResources.meshId,
          type: PortElementType.MOVABLE_RESOURCE,
          mesh: assignedResourceMesh,
          metadata: {
            resourceCode: `MOB-CRANE-${cachedVessel.id.substring(0, 8)}`,
            description: 'Mobile Shore Crane',
            resourceType: cachedVessel.assignedResources.resourceType,
            vesselId: cachedVessel.id,
            vesselName: cachedVessel.vesselName,
            status: 'Assigned'
          }
        });
        console.log(`📦 Created assigned resources for vessel: ${cachedVessel.vesselName}`);
      }
    }
  }

  /**
   * Remove cargo containers for a vessel
   */
  private removeCargoContainers(cachedVessel: CachedVesselVisit): void {
    // Remove loading cargo
    if (cachedVessel.cargoContainers.loading) {
      if (this.objectManager.getObject(cachedVessel.cargoContainers.loading.meshId)) {
        this.objectManager.removeObject(cachedVessel.cargoContainers.loading.meshId);
        console.log(`🗑️ Removed loading cargo ${cachedVessel.cargoContainers.loading.meshId} for vessel: ${cachedVessel.vesselName}`);
      } else {
        console.warn(`⚠️ Loading cargo ${cachedVessel.cargoContainers.loading.meshId} not found for removal`);
      }
      // Keep cache entry so it can be recreated on next show
    }

    // Remove unloading cargo
    if (cachedVessel.cargoContainers.unloading) {
      if (this.objectManager.getObject(cachedVessel.cargoContainers.unloading.meshId)) {
        this.objectManager.removeObject(cachedVessel.cargoContainers.unloading.meshId);
        console.log(`🗑️ Removed unloading cargo ${cachedVessel.cargoContainers.unloading.meshId} for vessel: ${cachedVessel.vesselName}`);
      } else {
        console.warn(`⚠️ Unloading cargo ${cachedVessel.cargoContainers.unloading.meshId} not found for removal`);
      }
      // Keep cache entry so it can be recreated on next show
    }
  }

  /**
 * Remove assigned resources for a vessel
 */
  private removeAssignedResources(cachedVessel: CachedVesselVisit): void {
    // Remove resource
    if (cachedVessel.assignedResources && cachedVessel.assignedResources.meshId) {
      if (this.objectManager.getObject(cachedVessel.assignedResources.meshId)) {
        this.objectManager.removeObject(cachedVessel.assignedResources.meshId);
        console.log(`🗑️ Removed assigned resource ${cachedVessel.assignedResources.meshId} for vessel: ${cachedVessel.vesselName}`);
      } else {
        console.warn(`⚠️ Assigned resource ${cachedVessel.assignedResources.meshId} not found for removal`);
      }
      
    } else {
      console.log(`ℹ️ No assigned resources to remove for vessel: ${cachedVessel.vesselName}`);
    }
  }

  /**
   * Get vessel cache statistics for debugging
   */
  getVesselCacheInfo(): { total: number; visible: number; lastUpdated: Date; isValid: boolean } {
    return {
      total: this.vesselCache.data.length,
      visible: this.vesselCache.data.filter(v => v.isVisible).length,
      lastUpdated: this.vesselCache.lastUpdated,
      isValid: this.vesselCache.isValid
    };
  }


  /**
   * Create default scene objects (fallback when no HTTP data is available)
   */
  async createDefaultScene(): Promise<void> {
    console.log('🏭 Creating default scene objects...');

    // Create terrain background (mountains) - positioned closer and more visible
    createTerrain({ x: 0, y: -3, z: -150 }, { x: 2, y: 1, z: 1.5 }, { x: - Math.PI / 2, y: 0, z: 0 }).then((terrainMesh) => {
      if (terrainMesh) {
        this.objectManager.addObject({
          id: 'terrain-background',
          type: PortElementType.GROUND,
          mesh: terrainMesh,
          metadata: { isTerrainBackground: true }
        });
      }
    });

    // Create a default vessel
    createVessel({ x: 0, y: 3, z: 0 }, { x: 0.01, y: 0.01, z: 0.01 }, { x: 0, y: 0, z: 0 }).then((vesselMesh) => {
      if (vesselMesh) {
        this.objectManager.addObject({
          id: 'vessel-001',
          type: PortElementType.VESSEL,
          mesh: vesselMesh,
          metadata: { vesselType: 'cargo', capacity: '1000TEU' }
        });
      }
    });

    // Create a default container
    createContainer({ x: 0, y: 0.5, z: -2 }, { x: 0.011, y: 0.011, z: 0.011 }, { x: 0, y: Math.PI / 2, z: 0 }, LOADING_CARGO_COLOR).then((containerMesh) => {
      if (containerMesh) {
        this.objectManager.addObject({
          id: 'container-001',
          type: PortElementType.CARGO,
          mesh: containerMesh,
          metadata: { color: LOADING_CARGO_COLOR, isoCode: 'ISO-6346' }
        });
      }
    });

    createContainer({ x: 0, y: 0.5, z: 9 }, { x: 0.011, y: 0.011, z: 0.011 }, { x: 0, y: Math.PI / 2, z: 0 }, UNLOADING_CARGO_COLOR).then((containerMesh) => {
      if (containerMesh) {
        this.objectManager.addObject({
          id: 'container-002',
          type: PortElementType.CARGO,
          mesh: containerMesh,
          metadata: { color: UNLOADING_CARGO_COLOR, isoCode: 'ISO-6346' }
        });
      }
    });
  }

  /**
   * Update existing objects with new data (for real-time updates)
   */

  /**
   * Clear only vessel objects from scene
   */
  clearVesselObjects(): void {
    console.log('🧹 Clearing vessel objects from scene...');

    const allObjects = this.objectManager.getAllObjects();
    allObjects.forEach(obj => {
      if (obj.type === PortElementType.VESSEL) {
        this.objectManager.removeObject(obj.id);
      }
    });
  }

  /**
   * Clear all objects from scene (for complete refresh)
   */
  clearAllObjects(): void {
    console.log('🧹 Clearing all objects from scene...');

    const allObjects = this.objectManager.getAllObjects();
    allObjects.forEach(obj => {
      this.objectManager.removeObject(obj.id);
    });

    // Reset position counters for docks
    currentDockPos = { x: 0, y: 0, z: 0 };

    // Invalidate vessel cache
    this.vesselCache = {
      data: [],
      lastUpdated: new Date(0),
      isValid: false
    };

    console.log('✅ Scene completely cleared and reset');
  }

  /**
   * Complete scene refresh - like F5 but without page reload
   */
  async performCompleteRefresh(currentTime: Date): Promise<void> {
    console.log('🔄 Performing complete scene refresh (like F5)...');

    try {
      // 1. Clear everything
      this.clearAllObjects();

      // 2. Fetch fresh data
      const { dockPortViewService } = await import('../services/api/dockPortViewService');
      const freshData = await dockPortViewService.getAllDocks();

      // 3. Recreate entire scene
      await this.createDockObjectsFromData(freshData, currentTime);

      console.log('✅ Complete scene refresh successful');
    } catch (error) {
      console.error('❌ Failed to perform complete scene refresh:', error);
      throw error;
    }
  }

  /**
   * Update sky for day/night cycle based on current time
   */
  updateSkyForCurrentTime(currentTime: Date): SunInfo | null {
    return updateSkyForTime(currentTime);
  }
}
