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
      () => {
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
    ANIMATED: '/textures/water/water-animation.gif',
  },

  // Ground
  GROUND: {
    ASPHALT: '/textures/ground/ground-asphalt.jpg',
    CONCRETE: '/textures/ground/ground-concrete.jpg',
    GRAVEL: '/textures/ground/ground-gravel.jpg',
    DIRT: '/textures/ground/ground-dirt.jpg',
    GRASS: '/textures/ground/grass.jpg',
    SAND: '/textures/ground/sand.jpg',
  },

  // Sky
  SKY: {
    DAY: '/textures/sky/sky-day.hdr',
    SUNSET: '/textures/sky/sky-sunset.hdr',
    CLOUDY: '/textures/sky/sky-cloudy.jpg',
  },

  // Terrain
  TERRAIN: {
    GRASS_MOUNTAIN: '/textures/terrain/grass-mountain.jpg',
    ROCKY: '/textures/terrain/rocky.jpg',
    MIXED: '/textures/terrain/grass-rock-mixed.jpg',
  },
};

/**
 * Helper function to create repeating texture material
 */
export function createRepeatingTextureMaterial(
  texturePath: string,
  repeatX: number = 1,
  repeatY: number = 1,
  materialOptions: Partial<THREE.MeshStandardMaterialParameters> = {}
): THREE.MeshStandardMaterial {
  const texture = textureManager.load(texturePath);

  // Configure texture repetition (multiplication instead of stretching)
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);

  // Enable mipmaps for better quality at distance
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;

  return new THREE.MeshStandardMaterial({
    map: texture,
    ...materialOptions
  });
}

/**
 * Create ground material with repeating texture
 */
export function createGroundMaterial(textureType: 'CONCRETE' | 'ASPHALT' | 'GRASS' | 'SAND' = 'CONCRETE'): THREE.MeshStandardMaterial {
  const textureMap = {
    CONCRETE: TEXTURES.GROUND.CONCRETE,
    ASPHALT: TEXTURES.GROUND.ASPHALT,
    GRASS: TEXTURES.GROUND.GRASS,
    SAND: TEXTURES.GROUND.SAND,
  };

  return createRepeatingTextureMaterial(
    textureMap[textureType],
    15, 15, // Repeat 15x15 times
    {
      roughness: 0.8,
      metalness: 0.1,
    }
  );
}

export default textureManager;
