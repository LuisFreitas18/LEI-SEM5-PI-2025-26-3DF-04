/**
 * 3D Visualization Module - Type Definitions
 * Defines types for the 3D port environment visualization
 */

import * as THREE from 'three';

/**
 * Camera configuration for the 3D scene
 */
export interface CameraConfig {
  position: THREE.Vector3;
  fov: number;
  near: number;
  far: number;
}

/**
 * Scene configuration
 */
export interface SceneConfig {
  backgroundColor: number;
  ambientLightIntensity: number;
  directionalLightIntensity: number;
}

/**
 * Port element types that can be visualized
 */
export enum PortElementType {
  DOCK = 'DOCK',
  VESSEL = 'VESSEL',
  STORAGE_AREA = 'STORAGE_AREA',
  FIXED_RESOURCE = 'FIXED_RESOURCE',
  MOVABLE_RESOURCE = 'MOVABLE_RESOURCE',
  CARGO = 'CARGO',
  WATER = 'WATER',
  GROUND = 'GROUND',
  BACKGROUND = 'BACKGROUND',
  TERRAIN = 'TERRAIN'
}

/**
 * Generic 3D object in the port environment
 */
export interface Port3DObject {
  id: string;
  type: PortElementType;
  mesh: THREE.Mesh | THREE.Group;
  metadata?: Record<string, unknown>;
}
