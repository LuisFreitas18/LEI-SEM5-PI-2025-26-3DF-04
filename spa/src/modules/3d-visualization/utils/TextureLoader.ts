import * as THREE from 'three';

/**
 * Texture Manager for 3D Port Visualization
 * Handles loading and caching of textures
 */
class TextureManager {
  private textureLoader: THREE.TextureLoader;
  private textureCache: Map<string, THREE.Texture>;

  constructor() {
    this.textureLoader = new THREE.TextureLoader();
    this.textureCache = new Map();
  }

  /**
   * Load texture with caching
   */
  load(path: string): THREE.Texture {
    // Check cache first
    if (this.textureCache.has(path)) {
      return this.textureCache.get(path)!;
    }

    // Load texture
    const texture = this.textureLoader.load(
      path,
      (texture) => {
        console.log(`✅ Texture loaded: ${path}`);
      },
      undefined,
      (error) => {
        console.error(`❌ Error loading texture ${path}:`, error);
      }
    );

    // Enable mipmaps for better quality
    texture.generateMipmaps = true;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;

    // Cache it
    this.textureCache.set(path, texture);

    return texture;
  }

  /**
   * Load PBR material set (diffuse, normal, roughness, metallic, ao)
   */
  loadPBRSet(basePath: string, name: string): {
    map: THREE.Texture;
    normalMap?: THREE.Texture;
    roughnessMap?: THREE.Texture;
    metalnessMap?: THREE.Texture;
    aoMap?: THREE.Texture;
  } {
    return {
      map: this.load(`${basePath}/${name}_diffuse.jpg`),
      normalMap: this.loadOptional(`${basePath}/${name}_normal.jpg`),
      roughnessMap: this.loadOptional(`${basePath}/${name}_roughness.jpg`),
      metalnessMap: this.loadOptional(`${basePath}/${name}_metallic.jpg`),
      aoMap: this.loadOptional(`${basePath}/${name}_ao.jpg`),
    };
  }

  /**
   * Load texture only if it exists (no error)
   */
  private loadOptional(path: string): THREE.Texture | undefined {
    try {
      return this.load(path);
    } catch {
      return undefined;
    }
  }

  /**
   * Clear all cached textures
   */
  clearCache() {
    this.textureCache.forEach((texture) => texture.dispose());
    this.textureCache.clear();
  }

  /**
   * Get texture from cache
   */
  getFromCache(path: string): THREE.Texture | undefined {
    return this.textureCache.get(path);
  }
}

// Singleton instance
export const textureManager = new TextureManager();

/**
 * Predefined texture paths for easy access
 */
export const TEXTURES = {
  // Water
  WATER: {
    DIFFUSE: '/textures/water/water-diffuse.jpg',
    NORMAL: '/textures/water/water-normal.jpg',
    FOAM: '/textures/water/water-foam.png',
  },

  // Vessels
  VESSEL: {
    HULL_METAL: '/textures/vessels/vessel-hull-metal.jpg',
    PAINT_WHITE: '/textures/vessels/vessel-paint-white.jpg',
    PAINT_RED: '/textures/vessels/vessel-paint-red.jpg',
    RUST: '/textures/vessels/vessel-rust.jpg',
    DECK: '/textures/vessels/vessel-deck.jpg',
  },

  // Docks
  DOCK: {
    CONCRETE: '/textures/docks/dock-concrete.jpg',
    WOOD: '/textures/docks/dock-wood.jpg',
    METAL_PANELS: '/textures/docks/dock-metal-panels.jpg',
  },

  // Cranes
  CRANE: {
    YELLOW_METAL: '/textures/cranes/crane-yellow-metal.jpg',
    CABLES: '/textures/cranes/crane-cables.jpg',
    RUST: '/textures/cranes/crane-rust.jpg',
  },

  // Containers
  CONTAINER: {
    CORRUGATED_METAL: '/textures/containers/container-corrugated-metal.jpg',
    BLUE: '/textures/containers/container-blue.jpg',
    RED: '/textures/containers/container-red.jpg',
    YELLOW: '/textures/containers/container-yellow.jpg',
    RUST: '/textures/containers/container-rust.jpg',
    LOGO: '/textures/containers/container-logo.png',
  },

  // Ground
  GROUND: {
    ASPHALT: '/textures/ground/ground-asphalt.jpg',
    CONCRETE: '/textures/ground/ground-concrete.jpg',
    GRAVEL: '/textures/ground/ground-gravel.jpg',
    DIRT: '/textures/ground/ground-dirt.jpg',
  },

  // Sky
  SKY: {
    DAY: '/textures/sky/sky-day.hdr',
    SUNSET: '/textures/sky/sky-sunset.hdr',
    CLOUDY: '/textures/sky/sky-cloudy.jpg',
  },
};

/**
 * Helper function to create a simple colored material (fallback)
 */
export function createColorMaterial(color: string | number): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: color,
    roughness: 0.7,
    metalness: 0.3,
  });
}

/**
 * Helper function to create water material
 */
export function createWaterMaterial(): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({
    color: 0x1e90ff,
    roughness: 0.1,
    metalness: 0.9,
    transparent: true,
    opacity: 0.8,
  });

  // Try to load water texture
  try {
    const waterTexture = textureManager.load(TEXTURES.WATER.DIFFUSE);
    waterTexture.wrapS = THREE.RepeatWrapping;
    waterTexture.wrapT = THREE.RepeatWrapping;
    waterTexture.repeat.set(10, 10);
    material.map = waterTexture;
  } catch {
    console.warn('⚠️ Water texture not found, using color fallback');
  }

  return material;
}

/**
 * Helper function to create vessel material
 */
export function createVesselMaterial(color: string = '#ffffff'): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({
    color: color,
    roughness: 0.6,
    metalness: 0.8,
  });

  // Try to load vessel texture
  try {
    const vesselTexture = textureManager.load(TEXTURES.VESSEL.HULL_METAL);
    material.map = vesselTexture;
  } catch {
    console.warn('⚠️ Vessel texture not found, using color fallback');
  }

  return material;
}

/**
 * Helper function to create container material
 */
export function createContainerMaterial(color: 'blue' | 'red' | 'yellow' = 'blue'): THREE.MeshStandardMaterial {
  const colorMap = {
    blue: { hex: 0x1e90ff, texture: TEXTURES.CONTAINER.BLUE },
    red: { hex: 0xff4444, texture: TEXTURES.CONTAINER.RED },
    yellow: { hex: 0xffdd44, texture: TEXTURES.CONTAINER.YELLOW },
  };

  const config = colorMap[color];
  const material = new THREE.MeshStandardMaterial({
    color: config.hex,
    roughness: 0.8,
    metalness: 0.6,
  });

  // Try to load container texture
  try {
    const texture = textureManager.load(config.texture);
    material.map = texture;
  } catch {
    console.warn(`⚠️ Container ${color} texture not found, using color fallback`);
  }

  return material;
}

export default textureManager;
