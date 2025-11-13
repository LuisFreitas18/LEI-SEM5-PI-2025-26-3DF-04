/**
 * Utility functions for 3D visualization
 */

import * as THREE from 'three';

/**
 * Create a water plane for the port environment
 */
export const createWaterPlane = (width: number, depth: number, level: number): THREE.Mesh => {
  const geometry = new THREE.PlaneGeometry(width, depth);
  const material = new THREE.MeshStandardMaterial({
    color: 0x006994,
    transparent: true,
    opacity: 0.7,
    side: THREE.DoubleSide,
  });
  
  const water = new THREE.Mesh(geometry, material);
  water.rotation.x = -Math.PI / 2;
  water.position.y = level;
  water.receiveShadow = true;
  
  return water;
};

/**
 * Create a ground plane for the port environment
 */
export const createGroundPlane = (width: number, depth: number): THREE.Mesh => {
  const geometry = new THREE.PlaneGeometry(width, depth);
  const material = new THREE.MeshStandardMaterial({
    color: 0x8b7355,
    side: THREE.DoubleSide,
  });
  
  const ground = new THREE.Mesh(geometry, material);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.1;
  ground.receiveShadow = true;
  
  return ground;
};

/**
 * Create a simple dock structure
 */
export const createDockStructure = (
  x: number,
  z: number,
  width: number,
  depth: number,
  height: number
): THREE.Group => {
  const dockGroup = new THREE.Group();
  
  // Dock platform
  const platformGeometry = new THREE.BoxGeometry(width, height, depth);
  const platformMaterial = new THREE.MeshStandardMaterial({ color: 0x808080 });
  const platform = new THREE.Mesh(platformGeometry, platformMaterial);
  platform.position.set(0, height / 2, 0);
  platform.castShadow = true;
  platform.receiveShadow = true;
  
  dockGroup.add(platform);
  dockGroup.position.set(x, 0, z);
  
  return dockGroup;
};

/**
 * Create a simple vessel representation
 */
export const createVesselModel = (
  length: number,
  width: number,
  height: number,
  color: number = 0x4169e1
): THREE.Group => {
  const vesselGroup = new THREE.Group();
  
  // Hull
  const hullGeometry = new THREE.BoxGeometry(length, height, width);
  const hullMaterial = new THREE.MeshStandardMaterial({ color });
  const hull = new THREE.Mesh(hullGeometry, hullMaterial);
  hull.position.y = height / 2;
  hull.castShadow = true;
  
  vesselGroup.add(hull);
  
  // Cabin
  const cabinHeight = height * 0.6;
  const cabinGeometry = new THREE.BoxGeometry(length * 0.3, cabinHeight, width * 0.8);
  const cabin = new THREE.Mesh(cabinGeometry, hullMaterial);
  cabin.position.set(-length * 0.25, height + cabinHeight / 2, 0);
  cabin.castShadow = true;
  
  vesselGroup.add(cabin);
  
  return vesselGroup;
};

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

/**
 * Create a simple storage area visualization
 */
export const createStorageArea = (
  x: number,
  z: number,
  width: number,
  depth: number
): THREE.Group => {
  const storageGroup = new THREE.Group();
  
  // Storage floor
  const floorGeometry = new THREE.PlaneGeometry(width, depth);
  const floorMaterial = new THREE.MeshStandardMaterial({ 
    color: 0xcccccc,
    side: THREE.DoubleSide 
  });
  const floor = new THREE.Mesh(floorGeometry, floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.05;
  floor.receiveShadow = true;
  
  storageGroup.add(floor);
  
  // Storage boundary
  const boundaryMaterial = new THREE.LineBasicMaterial({ color: 0xff0000 });
  const points = [
    new THREE.Vector3(-width / 2, 0.1, -depth / 2),
    new THREE.Vector3(width / 2, 0.1, -depth / 2),
    new THREE.Vector3(width / 2, 0.1, depth / 2),
    new THREE.Vector3(-width / 2, 0.1, depth / 2),
    new THREE.Vector3(-width / 2, 0.1, -depth / 2),
  ];
  const boundaryGeometry = new THREE.BufferGeometry().setFromPoints(points);
  const boundary = new THREE.Line(boundaryGeometry, boundaryMaterial);
  
  storageGroup.add(boundary);
  storageGroup.position.set(x, 0, z);
  
  return storageGroup;
};
