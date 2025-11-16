/**
 * Utility functions for 3D objects in the port scene
 */

import * as THREE from 'three';
import { loadGlbObject, MODELS } from '../utils/ModelLoader';

/**
 * Create a Ocean for the port environment
 */
export async function createOcean(
  pos: { x: number, y: number, z: number },
  scale: { x: number, y: number, z: number },
): Promise<THREE.Group | null> {
  try {
    const ocean = await loadGlbObject(MODELS.WATER.OCEAN);
    if (ocean) {
      ocean.position.set(pos.x, pos.y, pos.z);
      ocean.scale.set(scale.x, scale.y, scale.z);

      // Apply realistic water material
      const waterMaterial = new THREE.MeshStandardMaterial({
        color: 0x1e90ff,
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

      // DON'T add to scene here - let ObjectManager handle it
      console.log('🌊 Ocean model loaded with realistic water material!');
      return ocean;
    }
    return null;
  } catch (error) {
    console.warn('⚠️ Failed to load ocean model:', error);
    return null;
  }
}

/**
 * Create a Vessel (Without Cargo) for the port environment
 */
export async function createVessel(
  pos: { x: number, y: number, z: number },
  scale: { x: number, y: number, z: number },
  rotation: { x: number, y: number, z: number },
): Promise<THREE.Group | null> {
  try {
    const vessel = await loadGlbObject(MODELS.VESSELS.CARGO_SHIP);
    if (vessel) {
      vessel.position.set(pos.x, pos.y, pos.z);
      vessel.scale.set(scale.x, scale.y, scale.z);
      vessel.rotation.set(rotation.x, rotation.y, rotation.z);

      vessel.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      console.log('🚢 Cargo vessel created successfully');
      return vessel;
    }
    return null;
  } catch (error) {
    console.error('❌ Failed to load cargo vessel:', error);
    return null;
  }
}

/**
 * Create a Container for the port environment
 */
export async function createContainer(
  pos: { x: number, y: number, z: number },
  scale: { x: number, y: number, z: number },
  rotation: { x: number, y: number, z: number },
  color: number,
): Promise<THREE.Group | null> {
  try {
    const container = await loadGlbObject(MODELS.CONTAINERS.ISO_CONTAINER);
    if (container) {
      container.position.set(pos.x, pos.y, pos.z);
      container.scale.set(scale.x, scale.y, scale.z);
      container.rotation.set(rotation.x, rotation.y, rotation.z);

      // Apply custom color material to container
      const containerMaterial = new THREE.MeshStandardMaterial({
        color: color,
        roughness: 0.7,
        metalness: 0.3,
        emissive: color,
        emissiveIntensity: 0.05,
      });

      container.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.material = containerMaterial;
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      console.log(`📦 Container created with color: 0x${color.toString(16)}`);
      return container;
    }
    return null;
  } catch (error) {
    console.warn(`⚠️ Failed to load container:`, error);
    return null;
  }
}

/**
 * Create a Ground for the port environment
 */
export async function createGround(
  pos: { x: number, y: number, z: number },
  scale: { x: number, y: number, z: number },
  rotation: { x: number, y: number, z: number },
): Promise<THREE.Group | null> {
  try {
    const ground = await loadGlbObject(MODELS.GROUNDS.CONCRETE);
    if (ground) {
      ground.position.set(pos.x, pos.y, pos.z);
      ground.scale.set(scale.x, scale.y, scale.z);
      ground.rotation.set(rotation.x, rotation.y, rotation.z);
      ground.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      console.log('� Ground created successfully');
      return ground;
    }
    return null;
  } catch (error) {
    console.error('❌ Failed to load ground:', error);
    return null;
  }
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