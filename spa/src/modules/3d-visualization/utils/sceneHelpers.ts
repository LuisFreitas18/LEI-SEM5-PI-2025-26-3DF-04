/**
 * Utility functions for 3D objects in the port scene
 */

import * as THREE from 'three';
import { Water } from 'three/addons/objects/Water.js';
// @ts-ignore - Sky.js is a JavaScript module without type definitions
import { Sky } from '../../../../public/objects/Sky.js';
import { loadGlbObject, MODELS } from '../utils/ModelLoader';
import { createGroundMaterial, TEXTURES, textureManager } from './TextureLoader';

// Global references for sky and water synchronization
let globalSky: THREE.Mesh | null = null;
let globalSun: THREE.Vector3 = new THREE.Vector3();
let globalWater: any = null; // Water instance for reflection updates

/**
 * Create realistic Ocean using Three.js Water system - SIMPLIFIED VERSION
 */
export async function createOcean(
  pos: { x: number, y: number, z: number },
  scale: { x: number, y: number, z: number },
): Promise<Water | THREE.Mesh | null> {
  try {
    console.log('🌊 Creating realistic ocean with Three.js Water system (no external textures)...');

    // Create water geometry - large plane for ocean surface
    const waterGeometry = new THREE.PlaneGeometry(
      scale.x * 200,
      scale.z * 200,
      256, // Higher resolution for better waves
      256
    );
    waterGeometry.rotateX(-Math.PI / 2); // Make it horizontal

    // Create water with MINIMAL parameters - no external textures needed
    const water = new Water(waterGeometry, {
      textureWidth: 512,
      textureHeight: 512,
      sunDirection: new THREE.Vector3(0.8, 0.6, 0.3), // Good sun angle
      sunColor: 0xffffff, // Pure white sun
      waterColor: 0x74ccf4, // Perfect ocean blue
      distortionScale: 2.0, // Moderate wave distortion
      fog: false,
      alpha: 1.0,
      clipBias: 0.0,
      time: 0.0,
      side: THREE.FrontSide
    });

    // Position the water
    water.position.set(pos.x, pos.y, pos.z);

    // Save global reference for sky synchronization
    globalWater = water;

    // Add smooth water animation
    (water as any).updateWater = function (time: number) {
      if (water.material && water.material.uniforms) {
        water.material.uniforms['time'].value = time * 0.3; // Slower, more realistic
      }
    };

    console.log('🌊 Simple Water.js ocean created successfully (no external textures)');
    return water;

  } catch (error) {
    console.warn('⚠️ Water.js failed, using beautiful fallback ocean:', error);
    return createBeautifulOceanFallback(pos, scale);
  }
}

/**
 * Create Sky using Three.js Sky system with day/night cycle support
 */
export function createRealisticSky(): THREE.Mesh {
  console.log('🌌 Creating realistic sky with day/night cycle support...');

  const sky = new Sky();
  sky.scale.setScalar(450000); // Very large sky dome

  // Store global reference for updates
  globalSky = sky;

  // Configure sky parameters
  const skyUniforms = (sky.material as any).uniforms;
  skyUniforms['turbidity'].value = 10; // Atmospheric haze
  skyUniforms['rayleigh'].value = 3; // Blue sky scattering
  skyUniforms['mieCoefficient'].value = 0.005; // Atmospheric particles
  skyUniforms['mieDirectionalG'].value = 0.7; // Sun glow direction

  // Initialize with sunset position
  updateSkyForTime(new Date());

  console.log('🌅 Realistic sky created with day/night cycle support');
  return sky;
}

/**
 * Update sky based on current time for day/night cycle
 * @param currentTime - Current time from TimeSlider
 */
export function updateSkyForTime(currentTime: Date): void {
  if (!globalSky || !globalSky.material || !(globalSky.material as any).uniforms) {
    return;
  }

  // Get hour of day (0-24)
  const hour = currentTime.getHours() + currentTime.getMinutes() / 60;

  // Calculate sun elevation based on time of day with smooth, linear transitions
  // 04:00 = Pre-dawn (elevation 10°)
  // 06:00 = Nascer do sol (elevation 20°)
  // 12:00 = Meio-dia (elevation 90°)
  // 18:00 = Pôr do sol (elevation 20°)
  // 20:00 = Twilight (elevation 10°)
  // 00:00 = Meia-noite (elevation -30°)
  let elevation: number;

  if (hour >= 4 && hour <= 20) {
    // Extended day time (4am to 8pm) - smooth transitions

    // Create smoother elevation curve
    if (hour >= 4 && hour <= 12) {
      // Morning rise: 4am (10°) to 12pm (90°)
      const morningProgress = (hour - 4) / 8; // 0 to 1 over 8 hours
      const smoothMorning = morningProgress * morningProgress * (3 - 2 * morningProgress);
      elevation = 10 + smoothMorning * 80; // Linear interpolation from 10° to 90°
    } else {
      // Afternoon descent: 12pm (90°) to 8pm (10°)
      const afternoonProgress = (hour - 12) / 8; // 0 to 1 over 8 hours
      const smoothAfternoon = afternoonProgress * afternoonProgress * (3 - 2 * afternoonProgress);
      elevation = 90 - smoothAfternoon * 80; // Linear interpolation from 90° to 10°
    }
  } else {
    // Night time (8pm to 4am) - gentler underground arc
    let nightHour: number;
    if (hour > 20) {
      nightHour = hour - 20; // 0 to 4 (8pm to midnight)
    } else {
      nightHour = hour + 4; // 4 to 8 (midnight to 4am)
    }

    const nightProgress = nightHour / 8; // 0 to 1 over 8 hours
    const smoothNight = nightProgress * nightProgress * (3 - 2 * nightProgress);

    // Gentler night curve: 10° to -30° to 10°
    const nightElevationRange = 40; // From 10° to -30° = 40° range
    const minNightElevation = -30; // Less extreme than -90°

    if (nightProgress <= 0.5) {
      // First half of night: 10° to -30°
      elevation = 10 - (smoothNight * 2) * nightElevationRange;
    } else {
      // Second half of night: -30° to 10°
      elevation = minNightElevation + ((smoothNight - 0.5) * 2) * nightElevationRange;
    }
  }

  // Calculate azimuth (sun moves from east to west)
  let azimuth: number;
  if (hour >= 6 && hour <= 18) {
    // Day: sun moves from east (90°) to west (270°)
    const dayProgress = (hour - 6) / 12;
    azimuth = 90 + (dayProgress * 180); // 90° to 270°
  } else {
    // Night: sun continues west to east (underground)
    const nightHour = hour > 18 ? hour - 18 : hour + 6;
    const nightProgress = nightHour / 12;
    azimuth = 270 + (nightProgress * 180); // 270° to 450° (wraps to 90°)
    if (azimuth > 360) azimuth -= 360;
  }

  // Convert to spherical coordinates
  const phi = THREE.MathUtils.degToRad(90 - elevation);
  const theta = THREE.MathUtils.degToRad(azimuth);

  globalSun.setFromSphericalCoords(1, phi, theta);
  (globalSky.material as any).uniforms['sunPosition'].value.copy(globalSun);

  // Adjust sky parameters based on time of day with smooth interpolation
  const skyUniforms = (globalSky.material as any).uniforms;

  // Smooth parameter interpolation based on elevation
  let turbidity: number;
  let rayleigh: number;

  if (elevation >= 60) {
    // High noon - crystal clear sky
    turbidity = 1;
    rayleigh = 4;
  } else if (elevation >= 30) {
    // Morning/afternoon - interpolate to clear sky
    const progress = (elevation - 30) / 30; // 0 to 1
    turbidity = 3 - (progress * 2); // 3 to 1
    rayleigh = 3 + (progress * 1); // 3 to 4
  } else if (elevation >= 5) {
    // Golden hour - warm colors
    const progress = (elevation - 5) / 25; // 0 to 1
    turbidity = 8 - (progress * 5); // 8 to 3
    rayleigh = 2.5 + (progress * 0.5); // 2.5 to 3
  } else if (elevation >= -10) {
    // Twilight - dramatic colors
    const progress = (elevation + 10) / 15; // 0 to 1
    turbidity = 12 - (progress * 4); // 12 to 8
    rayleigh = 1.5 + (progress * 1); // 1.5 to 2.5
  } else {
    // Deep night - minimal scattering
    turbidity = 15;
    rayleigh = 0.8;
  }

  // Apply smooth interpolation to current values for gradual changes
  const currentTurbidity = skyUniforms['turbidity'].value;
  const currentRayleigh = skyUniforms['rayleigh'].value;

  // Interpolation factor for smooth transitions (smaller = smoother)
  const lerpFactor = 0.02;

  skyUniforms['turbidity'].value = currentTurbidity + (turbidity - currentTurbidity) * lerpFactor;
  skyUniforms['rayleigh'].value = currentRayleigh + (rayleigh - currentRayleigh) * lerpFactor;

  // Update water to match sky lighting
  if (globalWater && globalWater.material && globalWater.material.uniforms) {
    // Update water sun direction to match sky
    globalWater.material.uniforms['sunDirection'].value.copy(globalSun);

    // Adjust water sun color based on time of day
    let sunColor: number;
    if (elevation >= 30) {
      // Day time - bright white/yellow sun
      sunColor = 0xffffff;
    } else if (elevation >= 5) {
      // Golden hour - warm orange sun
      sunColor = 0xffa500;
    } else if (elevation >= -5) {
      // Sunset/sunrise - deep orange/red
      sunColor = 0xff6600;
    } else {
      // Night/twilight - dim blue
      sunColor = 0x4466aa;
    }

    globalWater.material.uniforms['sunColor'].value = new THREE.Color(sunColor);
    console.log(`🌊 Water synchronized with sky - sun color: ${sunColor.toString(16)}`);
  }

  console.log(`🌅 Sky updated: ${hour.toFixed(1)}h, elevation: ${elevation.toFixed(1)}°, azimuth: ${azimuth.toFixed(1)}°`);
}

/**
 * Beautiful animated ocean fallback - GUARANTEED TO WORK
 */
async function createBeautifulOceanFallback(
  pos: { x: number, y: number, z: number },
  scale: { x: number, y: number, z: number }
): Promise<THREE.Mesh> {
  console.log('🌊 Creating beautiful animated ocean fallback...');

  // Create high-resolution geometry for smooth waves
  const geometry = new THREE.PlaneGeometry(
    scale.x * 150,
    scale.z * 150,
    200, // High resolution
    200
  );
  geometry.rotateX(-Math.PI / 2);

  // Create beautiful ocean shader material
  const oceanMaterial = new THREE.ShaderMaterial({
    uniforms: {
      time: { value: 0.0 },
      waterColor: { value: new THREE.Color(0x74ccf4) }, // Same blue as Water.js
      deepColor: { value: new THREE.Color(0x1e3d59) }, // Deeper blue
      sunDirection: { value: new THREE.Vector3(0.8, 0.6, 0.3) },
      sunColor: { value: new THREE.Color(0xffffff) }
    },
    vertexShader: `
      uniform float time;
      varying vec2 vUv;
      varying vec3 vPosition;
      
      void main() {
        vUv = uv;
        
        // Create realistic wave pattern
        vec3 pos = position;
        float wave1 = sin(pos.x * 0.01 + time * 0.8) * 0.5;
        float wave2 = cos(pos.z * 0.008 + time * 0.6) * 0.3;
        float wave3 = sin((pos.x + pos.z) * 0.005 + time * 1.2) * 0.2;
        
        pos.y += wave1 + wave2 + wave3;
        vPosition = pos;
        
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 waterColor;
      uniform vec3 deepColor;
      uniform vec3 sunDirection;
      uniform vec3 sunColor;
      uniform float time;
      
      varying vec2 vUv;
      varying vec3 vPosition;
      
      void main() {
        // Create distance-based color mixing
        float distanceFromCenter = length(vUv - 0.5) * 2.0;
        vec3 color = mix(waterColor, deepColor, distanceFromCenter * 0.5);
        
        // Add subtle wave patterns
        float wavePattern = sin(vUv.x * 20.0 + time) * sin(vUv.y * 15.0 + time * 0.7);
        color += wavePattern * 0.02;
        
        // Add sun reflection
        float sunReflection = max(0.0, dot(normalize(vPosition), normalize(sunDirection)));
        color += sunColor * sunReflection * 0.1;
        
        gl_FragColor = vec4(color, 1.0);
      }
    `,
    side: THREE.FrontSide,
    transparent: false
  });

  const ocean = new THREE.Mesh(geometry, oceanMaterial);
  ocean.position.set(pos.x, pos.y, pos.z);
  ocean.receiveShadow = true;

  // Add smooth animation method
  (ocean as any).updateWater = function (time: number) {
    if (oceanMaterial.uniforms) {
      oceanMaterial.uniforms.time.value = time * 0.5;
    }
  };

  console.log('🌊 Beautiful animated ocean fallback created - GUARANTEED WORKING!');
  return ocean;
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
 * Create a Dock for the port environment
 */
export async function createDock(
  pos: { x: number, y: number, z: number },
  scale: { x: number, y: number, z: number },
  rotation: { x: number, y: number, z: number },
): Promise<THREE.Group | null> {
  try {
    const dock = await loadGlbObject(MODELS.DOCKS.DOCK);
    if (dock) {
      dock.position.set(pos.x, pos.y, pos.z);
      dock.scale.set(scale.x, scale.y, scale.z);
      dock.rotation.set(rotation.x, rotation.y, rotation.z);
      dock.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      console.log('� Dock created successfully');
      return dock;
    }
    return null;
  } catch (error) {
    console.error('❌ Failed to load dock:', error);
    return null;
  }
}

/**
 * Create a Ground with repeating texture
 */
export async function createGround(
  pos: { x: number, y: number, z: number },
  scale: { x: number, y: number, z: number },
  rotation: { x: number, y: number, z: number },
  modelType: 'GROUND' | 'STREET',
  textureType: 'CONCRETE' | 'ASPHALT' | 'GRASS' | 'SAND' | null = null,
): Promise<THREE.Group | null> {
  try {
    var modelPath: string;
    if (modelType === 'GROUND') {
      modelPath = MODELS.GROUNDS.GROUND;
    } else {
      modelPath = MODELS.GROUNDS.STREET;
    }

    const ground = await loadGlbObject(modelPath);
    if (ground) {
      ground.position.set(pos.x, pos.y, pos.z);
      ground.scale.set(scale.x, scale.y, scale.z);
      ground.rotation.set(rotation.x, rotation.y, rotation.z);

      // Apply repeating ground texture only if specified
      if (textureType !== null) {
        const groundMaterial = createGroundMaterial(textureType);

        ground.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.material = groundMaterial;
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });

        console.log(`🟫 Ground created with ${textureType} repeating texture`);
      } else {
        // Use original model materials
        ground.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });

        console.log(`🟫 Ground created with original model materials`);
      }

      return ground;
    }
    return null;
  } catch (error) {
    console.error('❌ Failed to load ground:', error);
    return null;
  }
}

/**
 * Create a StorageArea for the port environment
 */
export async function createStorageArea(
  pos: { x: number, y: number, z: number },
  scale: { x: number, y: number, z: number },
  rotation: { x: number, y: number, z: number },
  storageAreaType: 'WAREHOUSE' | 'YARD',
): Promise<THREE.Group | null> {
  try {
    const storageArea = await loadGlbObject(MODELS.STORAGE_AREAS[storageAreaType]);
    if (storageArea) {
      storageArea.position.set(pos.x, pos.y, pos.z);
      storageArea.scale.set(scale.x, scale.y, scale.z);
      storageArea.rotation.set(rotation.x, rotation.y, rotation.z);
      storageArea.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      console.log('� StorageArea created successfully');
      return storageArea;
    }
    return null;
  } catch (error) {
    console.error('❌ Failed to load storage area:', error);
    return null;
  }
}

/**
 * Create a Resource for the port environment
 */
export async function createResource(
  pos: { x: number, y: number, z: number },
  scale: { x: number, y: number, z: number },
  rotation: { x: number, y: number, z: number },
  resourceType: 'FIXED' | 'MOVABLE',
): Promise<THREE.Group | null> {
  try {
    const resource = await loadGlbObject(MODELS.CRANES[resourceType]);
    if (resource) {
      resource.position.set(pos.x, pos.y, pos.z);
      resource.scale.set(scale.x, scale.y, scale.z);
      resource.rotation.set(rotation.x, rotation.y, rotation.z);
      resource.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      console.log('� Resource created successfully');
      return resource;
    }
    return null;
  } catch (error) {
    console.error('❌ Failed to load resource:', error);
    return null;
  }
}

/**
 * Create terrain background (mountains with grass)
 */
export async function createTerrain(
  pos: { x: number, y: number, z: number },
  scale: { x: number, y: number, z: number },
  rotation: { x: number, y: number, z: number },
): Promise<THREE.Mesh | null> {
  try {
    // Create larger geometry for better horizon coverage
    const baseWidth = 2000;
    const baseHeight = 1000;
    const geometry = new THREE.PlaneGeometry(baseWidth, baseHeight, 128, 64);

    // Calculate final world dimensions after scaling
    const finalWidth = baseWidth * scale.x;
    const finalHeight = baseHeight * scale.z; // Z scale affects texture height mapping

    // Create terrain material with grass-mountain texture
    const texture = textureManager.load(TEXTURES.TERRAIN.GRASS_MOUNTAIN);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(8, 8); // Repeat 8 times for less stretching

    const terrainMaterial = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.9,
      metalness: 0.0,
    });

    const terrain = new THREE.Mesh(geometry, terrainMaterial);
    terrain.position.set(pos.x, pos.y, pos.z);
    terrain.scale.set(scale.x, scale.y, scale.z);
    terrain.rotation.set(rotation.x, rotation.y, rotation.z);
    terrain.receiveShadow = true;

    console.log(`🏔️ Terrain created: ${finalWidth}x${finalHeight} units with scale-adjusted textures`);
    return terrain;
  } catch (error) {
    console.error('❌ Failed to create terrain:', error);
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