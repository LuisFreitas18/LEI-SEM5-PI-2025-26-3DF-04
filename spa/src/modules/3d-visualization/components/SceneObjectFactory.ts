/**
 * SceneObjectFactory - Factory class for creating 3D objects from HTTP data
 * Handles object creation, positioning, and rendering based on DockPortViews JSON response
 * Enhanced with dynamic vessel management and time-based visibility optimization
 */

import { createContainer, createGround, createOcean, createVessel } from '../utils/sceneHelpers';
import { ObjectManager } from './ObjectManager';
import { PortElementType } from '../types';
import { DockPortView } from '../types/dockPortView.types';

// Cargo colors
const UNLOADING_CARGO_COLOR = 0x800080; // Purple
const LOADING_CARGO_COLOR = 0x00ff00; // Green

// Position reference variables
const DISTANCE_BETWEEN_DOCKS = 70;

var currentDockPos = { x: 0, y: 1, z: 0 };


// Types for cached vessel data
interface CachedVesselVisit {
  id: string;
  vesselName: string;
  vesselType: string;
  eta: Date;
  etd: Date;
  dockId: string;
  position: { x: number; y: number; z: number };
  isVisible: boolean;
  meshId?: string;
}

interface VesselDataCache {
  data: CachedVesselVisit[];
  lastUpdated: Date;
  isValid: boolean;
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
    console.log('🏭 SceneObjectFactory: Creating objects from data...', dockPortView);

    // Create ocean
    createOcean({ x: 0, y: -2, z: 0 }, { x: 500, y: 1, z: 500 }).then((oceanMesh) => {
      if (oceanMesh) {
        this.objectManager.addObject({
          id: 'ocean-main',
          type: PortElementType.WATER,
          mesh: oceanMesh,
          metadata: { isOcean: true }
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
    console.log('🏗️ Creating docks from data...');

    for (const dock of dockPortView) {
      console.log(`Creating dock: ${dock.dockName} (ID: ${dock.id})`);
      createGround(currentDockPos, { x: 0.35, y: 1, z: 0.05 }, { x: 0, y: 0, z: 0 }
      ).then((groundMesh) => {
        if (groundMesh) {
          this.objectManager.addObject({
            id: dock.id,
            type: PortElementType.GROUND,
            mesh: groundMesh,
            metadata: { dockId: dock.id }
          });
        }
      });

      // Update current dock position reference
      currentDockPos = {
        x: currentDockPos.x,
        y: currentDockPos.y,
        z: currentDockPos.z + DISTANCE_BETWEEN_DOCKS
      };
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
        const cachedVessel: CachedVesselVisit = {
          id: vesselVisit.id,
          vesselName: vesselVisit.vessel.vesselName,
          vesselType: vesselVisit.vessel.vesselType?.toString() || 'Unknown',
          eta: new Date(vesselVisit.eta),
          etd: new Date(vesselVisit.etd),
          dockId: dock.id,
          position: { 
            x: 10 + (dockIndex * 15), // Offset vessels per dock
            y: 3, 
            z: 0 + (dockIndex * DISTANCE_BETWEEN_DOCKS)
          },
          isVisible: false,
          meshId: `vessel-${vesselVisit.id}`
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
      
      if (shouldBeVisible && !cachedVessel.isVisible) {
        // Show vessel
        await this.showVessel(cachedVessel);
        cachedVessel.isVisible = true;
        visibilityChanges++;
        console.log(`🚢 ✅ Showing vessel: ${cachedVessel.vesselName}`);
        
      } else if (!shouldBeVisible && cachedVessel.isVisible) {
        // Hide vessel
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
    // Check if vessel mesh already exists
    if (this.objectManager.getObject(cachedVessel.meshId!)) {
      console.log(`🚢 Vessel mesh already exists: ${cachedVessel.meshId}`);
      return;
    }

    // Create new vessel mesh
    const vesselMesh = await createVessel(
      cachedVessel.position,
      { x: 0.01, y: 0.01, z: 0.01 },
      { x: 0, y: 0, z: 0 }
    );

    if (vesselMesh) {
      this.objectManager.addObject({
        id: cachedVessel.meshId!,
        type: PortElementType.VESSEL,
        mesh: vesselMesh,
        metadata: { 
          vesselType: cachedVessel.vesselType,
          vesselName: cachedVessel.vesselName,
          eta: cachedVessel.eta,
          etd: cachedVessel.etd
        }
      });
    }
  }

  /**
   * Hide a vessel from the scene (remove mesh)
   */
  private hideVessel(cachedVessel: CachedVesselVisit): void {
    if (this.objectManager.getObject(cachedVessel.meshId!)) {
      this.objectManager.removeObject(cachedVessel.meshId!);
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

    // Create ocean
    createOcean({ x: 0, y: - 2, z: 0 }, { x: 500, y: 1, z: 500 }).then((oceanMesh) => {
      if (oceanMesh) {
        this.objectManager.addObject({
          id: 'ocean-main',
          type: PortElementType.WATER,
          mesh: oceanMesh,
          metadata: { isOcean: true }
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
    currentDockPos = { x: 0, y: 1, z: 0 };
    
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
}