import * as THREE from 'three';
// @ts-ignore - Water.js is a JavaScript module without type definitions
import { Water } from '../../../../public/objects/Water.js';

// Water configuration constants
const waterNormalsPath: string = '/textures/water/waternormals.jpg';
console.log('Water normals path:', waterNormalsPath);
const waterPlaneName: string = 'WaterPlane';

// Interface for water options
interface WaterOptions {
  textureWidth: number;
  textureHeight: number;
  waterNormals: THREE.Texture;
  sunDirection: THREE.Vector3;
  sunColor: number;
  waterColor: number;
  distortionScale: number;
  fog: boolean;
}

/**
 * Replaces plane objects with water objects in the scene
 * @param scene - The Three.js scene to search for water planes
 * @returns Promise<Water[]> - Array of created water objects
 */
export const ReplacePlanesWithWater = async (scene: THREE.Scene): Promise<Water[]> => {
  const waterObjects: Water[] = [];

  const waterPlanes: THREE.Mesh[] = findWaterPlane(scene);

  if (waterPlanes.length === 0) {
    console.log('🌊 No water planes found, creating default water surface...');
    // Create a default water surface if no water planes exist
    const defaultWater = await createDefaultWater(scene);
    waterObjects.push(defaultWater);
    scene.add(defaultWater);
  } else {
    for (const object of waterPlanes) {
      const water: Water = await createWaterFromPlaneGeometry(object, scene);
      waterObjects.push(water);
      object.parent?.remove(object);
      scene.add(water);
    }
  }

  return waterObjects;
};

/**
 * Finds all water plane objects in the scene
 * @param scene - The Three.js scene to search
 * @returns THREE.Mesh[] - Array of found water plane meshes
 */
function findWaterPlane(scene: THREE.Scene): THREE.Mesh[] {
  const waterPlanes: THREE.Mesh[] = [];
  const allMeshNames: string[] = [];

  scene.traverse((object: THREE.Object3D) => {
    if (object instanceof THREE.Mesh) {
      allMeshNames.push(object.name || 'unnamed');
      if (object.name === waterPlaneName) {
        waterPlanes.push(object);
      }
    }
  });

  console.log('🔍 All mesh names in scene:', allMeshNames);
  console.log('🔍 Looking for water plane with name:', waterPlaneName);
  console.log('🔍 Found water planes:', waterPlanes.length);

  return waterPlanes;
}

/**
 * Creates a default water surface when no water planes are found
 * @param scene - The Three.js scene
 * @returns Promise<Water> - The created water object
 */
async function createDefaultWater(scene: THREE.Scene): Promise<Water> {
  return new Promise<Water>((resolve) => {
    // Create a large water plane (6000x2000 units)
    const waterGeometry: THREE.PlaneGeometry = new THREE.PlaneGeometry(2000, 6000);

    new THREE.TextureLoader().load(waterNormalsPath, (texture: THREE.Texture) => {
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping;

      const waterOptions: WaterOptions = {
        textureWidth: 512,
        textureHeight: 512,
        waterNormals: texture,
        sunDirection: new THREE.Vector3(),
        sunColor: 0xffffff,
        waterColor: 0x00faff,
        distortionScale: 3.7,
        fog: scene.fog !== undefined,
      };

      const water: Water = new Water(waterGeometry, waterOptions);

      water.rotation.x = -Math.PI / 2; // Rotate to be horizontal
      water.position.set(900, -2, 100); // Position slightly below ground level
      water.name = 'DefaultWater';
      
      resolve(water);
    }, undefined, (error) => {
      console.error('❌ Failed to load water texture:', error);
      // Create water without texture as fallback
      const waterOptions: WaterOptions = {
        textureWidth: 512,
        textureHeight: 512,
        waterNormals: new THREE.Texture(),
        sunDirection: new THREE.Vector3(),
        sunColor: 0xffffff,
        waterColor: 0x00faff,
        distortionScale: 3.7,
        fog: scene.fog !== undefined,
      };

      const water: Water = new Water(waterGeometry, waterOptions);
      water.rotation.x = -Math.PI / 2;
      water.position.set(0, -5, 0);
      water.name = 'DefaultWater';
      
      resolve(water);
    });
  });
}

/**
 * Creates a water object from a plane geometry
 * @param object - The mesh object to replace with water
 * @param scene - The Three.js scene
 * @returns Promise<Water> - The created water object
 */
async function createWaterFromPlaneGeometry(object: THREE.Mesh, scene: THREE.Scene): Promise<Water> {
  return new Promise<Water>((resolve) => {
    object.geometry.computeBoundingBox();

    const boundingBox: THREE.Box3 | null = object.geometry.boundingBox;
    if (!boundingBox) {
      throw new Error('Unable to compute bounding box for water plane');
    }

    const width: number = boundingBox.max.x - boundingBox.min.x;
    const length: number = boundingBox.max.z - boundingBox.min.z;

    const waterGeometry: THREE.PlaneGeometry = new THREE.PlaneGeometry(width, length);

    new THREE.TextureLoader().load(waterNormalsPath, (texture: THREE.Texture) => {
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping;

      const waterOptions: WaterOptions = {
        textureWidth: 512,
        textureHeight: 512,
        waterNormals: texture,
        sunDirection: new THREE.Vector3(),
        sunColor: 0xffffff,
        waterColor: 0x00faff,
        distortionScale: 3.7,
        fog: scene.fog !== undefined,
      };

      const water: Water = new Water(waterGeometry, waterOptions);

      water.rotation.x = -Math.PI / 2;
      water.position.copy(object.position);
      resolve(water);
    });
  });
}

/**
 * Animates the water by updating the time uniform
 * @param water - The water object to animate
 */
export const animateWater = (water: Water): void => {
  if (water.material && water.material.uniforms && water.material.uniforms['time']) {
    water.material.uniforms['time'].value += 1.0 / 360.0;
  }
};