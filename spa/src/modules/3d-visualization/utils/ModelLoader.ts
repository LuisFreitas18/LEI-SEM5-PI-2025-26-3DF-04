import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';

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
    OCEAN: '/textures/water/ocean.glb', // ← Ocean model location
  },
  VESSELS: {
    CARGO_SHIP: '/textures/vessels/low_poly_cargo_ship.glb', // ← Low poly cargo ship
    CONTAINER_SHIP: '/models/vessels/container-ship.glb',
  },
  CONTAINERS: {
    ISO_CONTAINER: '/textures/containers/iso-container.glb', // ← ISO shipping container
  },
  DOCKS: {
    PIER: '/models/docks/pier.glb',
    CRANE: '/models/docks/crane.glb',
  },
};

/**
 * Load ocean model from Blender
 */
export async function loadOceanModel(): Promise<THREE.Group | null> {
  try {
    const ocean = await modelLoader.load(MODELS.WATER.OCEAN);
    console.log('🌊 Ocean model loaded successfully!');
    return ocean;
  } catch (error) {
    console.warn('⚠️ Ocean model not found, using procedural water instead');
    return null;
  }
}

/**
 * Load cargo ship model
 */
export async function loadCargoShip(): Promise<THREE.Group | null> {
  try {
    const ship = await modelLoader.load(MODELS.VESSELS.CARGO_SHIP);
    console.log('🚢 Cargo ship model loaded successfully!');
    return ship;
  } catch (error) {
    console.warn('⚠️ Cargo ship model not found');
    return null;
  }
}

/**
 * Load ISO container model
 */
export async function loadContainer(): Promise<THREE.Group | null> {
  try {
    const container = await modelLoader.load(MODELS.CONTAINERS.ISO_CONTAINER);
    console.log('📦 Container model loaded successfully!');
    return container;
  } catch (error) {
    console.warn('⚠️ Container model not found');
    return null;
  }
}

export default modelLoader;
