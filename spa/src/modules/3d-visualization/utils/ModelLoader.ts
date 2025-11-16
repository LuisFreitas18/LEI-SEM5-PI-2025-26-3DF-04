import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/**
 * Model Loader for 3D Assets (GLTF/GLB)
 * Handles loading of 3D models from Blender exports
 * 
 * NOTA: Ficheiros .blend precisam ser exportados como .glb ou .gltf
 * No Blender: File > Export > glTF 2.0 (.glb/.gltf)
 */
class ModelLoader {
  private gltfLoader: GLTFLoader;
  private modelCache: Map<string, THREE.Group>;

  constructor() {
    this.gltfLoader = new GLTFLoader();
    this.modelCache = new Map();
  }

  /**
   * Load GLB/GLTF model with caching
   */
  async load(path: string): Promise<THREE.Group> {
    // Check cache first
    if (this.modelCache.has(path)) {
      return this.modelCache.get(path)!.clone();
    }

    return new Promise((resolve, reject) => {
      this.gltfLoader.load(
        path,
        (gltf) => {
          console.log(`✅ Model loaded: ${path}`);
          this.modelCache.set(path, gltf.scene);
          resolve(gltf.scene.clone());
        },
        (progress) => {
          const percent = (progress.loaded / progress.total) * 100;
          console.log(`⏳ Loading ${path}: ${percent.toFixed(0)}%`);
        },
        (error) => {
          console.error(`❌ Error loading model ${path}:`, error);
          reject(error);
        }
      );
    });
  }

  /**
   * Clear all cached models
   */
  clearCache() {
    this.modelCache.forEach((model) => {
      model.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.geometry.dispose();
          if (Array.isArray(child.material)) {
            child.material.forEach((mat) => mat.dispose());
          } else {
            child.material.dispose();
          }
        }
      });
    });
    this.modelCache.clear();
  }
}

// Singleton instance
export const modelLoader = new ModelLoader();

/**
 * Predefined model paths
 */
export const MODELS = {
  WATER: {
    OCEAN: '/models/water/ocean.glb',
  },
  VESSELS: {
    CARGO_SHIP: '/models/vessels/cargo_ship.glb', 
    CONTAINER_SHIP: '/models/vessels/containers_ship.glb',
  },
  CONTAINERS: {
    ISO_CONTAINER: '/models/containers/iso-container.glb',
  },
  GROUNDS: {
    ASPHALT: '/models/grounds/ground_asphalt.glb',
    CONCRETE: '/models/grounds/ground_concrete.glb',
  },
  CRANES: {
    MOVABLE: '/models/cranes/movable_crane.glb',
    FIXED: '/models/cranes/fixed_crane.glb',
  },
  PROPS: {
    PALLET: '/models/props/pallet.glb',
    PALLET_TRUCK: '/models/props/pallet_truck.glb',
    SCAFFOLD: '/models/props/scaffold.glb',
  },
  STORAGE_AREAS: {
    WAREHOUSES: {
      SMALL_WAREHOUSE: '/models/storage_areas/warehouses/small_warehouse.glb',
      WAREHOUSES: '/models/storage_areas/warehouses/warehouses.glb',
    },
    YARD: '/models/storage_areas/yard.glb', // does not exist in models folder, for now
  },
};

/**
 * Load Glb model
 */

export async function loadGlbObject(objectPath: string): Promise<THREE.Group | null> {
  try {
    const object = await modelLoader.load(objectPath);
    console.log(objectPath, 'model loaded successfully!');
    return object;
  } catch (error) {
    console.warn(objectPath, 'model not found');
    return null;
  }
}

export default modelLoader;
