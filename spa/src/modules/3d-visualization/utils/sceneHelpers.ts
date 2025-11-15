/**
 * Utility functions for 3D objects in the port scene
 */

import * as THREE from 'three';
import { loadGlbObject, MODELS } from '../utils/ModelLoader';

/**
 * Create a Ocean for the port environment
 */
export async function createOcean(
  scene: THREE.Scene,
  pos: { x: number, y: number, z: number },
  scale: { x: number, y: number, z: number },
) {
  loadGlbObject(MODELS.WATER.OCEAN).then((ocean) => {
    if (ocean) {
      ocean.position.set(pos.x, pos.y, pos.z);
      ocean.scale.set(scale.x, scale.y, scale.z);

      // Apply realistic water material
      const waterMaterial = new THREE.MeshStandardMaterial({
        color: 0x1e90ff, // Ocean blue
        roughness: 0.1,
        metalness: 0.9,
        transparent: true,
        opacity: 0.85,
      });

      ocean.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.material = waterMaterial;
          child.receiveShadow = true;
          child.castShadow = false;
        }
      });

      scene.add(ocean);
      console.log('🌊 Ocean model loaded with realistic water material!');
    } else {
      console.log('⚠️ Ocean model not found, scene will use default objects');
    }
  }).catch((error) => {
    console.warn('⚠️ Failed to load ocean model:', error);
  });
}

/**
 * Create a Vessel (Without Cargo) for the port environment
 */
export async function createVessel(
  scene: THREE.Scene,
  pos: { x: number, y: number, z: number },
  scale: { x: number, y: number, z: number },
  rotation: { x: number, y: number, z: number },
) {
  loadGlbObject(MODELS.VESSELS.CARGO_SHIP).then((vessel) => {
    if (vessel) {
      console.log('✅ Vessel loaded! Original bounding box:', vessel);

      // Calculate bounding box to understand model size
      const box = new THREE.Box3().setFromObject(vessel);
      const size = box.getSize(new THREE.Vector3());
      console.log('📦 Vessel dimensions:', size);
      console.log('📍 Vessel center:', box.getCenter(new THREE.Vector3()));

      vessel.position.set(pos.x, pos.y, pos.z); // Flutuando na água
      vessel.scale.set(scale.x, scale.y, scale.z); // Escala MUITO reduzida (modelo é gigante: 4200 unidades!)
      vessel.rotation.set(rotation.x, rotation.y, rotation.z);

      // Usar materiais do Blender (já incluem texturas)
      vessel.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          console.log('🎨 Vessel mesh:', child.name, 'material:', child.material);
        }
      });

      scene.add(vessel);
      console.log('🚢 Cargo vessel added to scene at position:', vessel.position);
      console.log('📏 Vessel scale:', vessel.scale);
    } else {
      console.error('❌ Vessel is null!');
    }
  }).catch((error) => {
    console.error('❌ Failed to load cargo vessel:', error);
  });
}

/**
 * Create a Container for the port environment
 */
export async function createContainer(
  scene: THREE.Scene,
  pos: { x: number, y: number, z: number },
  scale: { x: number, y: number, z: number },
  rotation: { x: number, y: number, z: number },
  color: number,
) {
  loadGlbObject(MODELS.CONTAINERS.ISO_CONTAINER).then((container) => {
    if (container) {
      // Check container size
      const box = new THREE.Box3().setFromObject(container);
      const size = box.getSize(new THREE.Vector3());
      console.log(`📦 Container dimensions:`, size);

      container.position.set(pos.x, pos.y, pos.z);
      container.scale.set(scale.x, scale.y, scale.z);
      container.rotation.set(rotation.x, rotation.y, rotation.z);

      // Apply custom color material to container
      const containerMaterial = new THREE.MeshStandardMaterial({
        color: color,
        roughness: 0.7,
        metalness: 0.3,
        emissive: color,
        emissiveIntensity: 0.05, // Slight glow effect
      });

      container.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.material = containerMaterial; // Override original material with colored one
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      scene.add(container);

    }
  }).catch((error) => {
    console.warn(`⚠️ Failed to load container, error:`, error);
  });
}

/**
 * Create a grid helper for reference
 */
export const createGridHelper = (size: number, divisions: number): THREE.GridHelper => {
  return new THREE.GridHelper(size, divisions, 0x000000, 0x808080);
};

/**
 * Create axes helper for debugging
 */
export const createAxesHelper = (size: number): THREE.AxesHelper => {
  return new THREE.AxesHelper(size);
};
