/**
 * SceneObjectFactory - Factory class for creating 3D objects from HTTP data
 * Handles object creation, positioning, and rendering based on DockPortViews JSON response
 */

import { createContainer, createOcean, createVessel } from '../utils/sceneHelpers';
import { ObjectManager } from './ObjectManager';
import { PortElementType } from '../types';
import { DockPortView } from '../types/dockPortView.types';

// Cargo Colors
const UNLOADING_CARGO_COLOR = 0x800080; // Purple
const LOADING_CARGO_COLOR = 0x00ff00; // Green


// Types for object data structures

/**
 * Factory class for creating 3D scene objects from HTTP data
 */
export class SceneObjectFactory {
  private objectManager: ObjectManager;

  constructor(objectManager: ObjectManager) {
    this.objectManager = objectManager;
  }

  /**
   * Create all objects from scene data (typically from HTTP response)
   */
  async createObjectsFromData(dockPortView: DockPortView): Promise<void> {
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

    

    console.log('✅ SceneObjectFactory: All objects created successfully');
  }

  /**
   * Create default scene objects (fallback when no HTTP data is available)
   */
  async createDefaultScene(): Promise<void> {
    console.log('🏭 Creating default scene objects...');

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
   * Clear all objects from scene
   */
  clearAllObjects(): void {
    console.log('🧹 Clearing all objects from scene...');

    const allObjects = this.objectManager.getAllObjects();
    allObjects.forEach(obj => {
      this.objectManager.removeObject(obj.id);
    });
  }
}