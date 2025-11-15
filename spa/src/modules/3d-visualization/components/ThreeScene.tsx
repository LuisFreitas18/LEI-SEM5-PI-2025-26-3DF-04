/**
 * ThreeScene Component
 * Core component that manages the Three.js rendering loop and basic scene setup
 */

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createContainer, createOcean, createVessel } from '../utils/sceneHelpers';
import { Port3DObject, PortElementType } from '../types';

interface ThreeSceneProps {
  children?: (scene: THREE.Scene, camera: THREE.PerspectiveCamera, objectManager: ObjectManager) => void;
  onSceneReady?: (scene: THREE.Scene, camera: THREE.PerspectiveCamera, renderer: THREE.WebGLRenderer, objectManager: ObjectManager) => void;
  enableControls?: boolean;
  backgroundColor?: number;
  className?: string;
}

/**
 * Object Manager - Gestão centralizada de objetos 3D
 */
export class ObjectManager {
  private objects: Map<string, Port3DObject> = new Map();
  private scene: THREE.Scene;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
  }

  /**
   * Adiciona um objeto à cena e ao manager
   */
  addObject(object: Port3DObject): void {
    this.objects.set(object.id, object);
    this.scene.add(object.mesh);
    console.log(`✅ Object added: ${object.id} (${object.type})`);
  }

  /**
   * Remove um objeto da cena e do manager
   */
  removeObject(id: string): boolean {
    const object = this.objects.get(id);
    if (object) {
      this.scene.remove(object.mesh);
      
      // Cleanup da memória
      if (object.mesh instanceof THREE.Mesh) {
        object.mesh.geometry?.dispose();
        if (Array.isArray(object.mesh.material)) {
          object.mesh.material.forEach(mat => mat.dispose());
        } else {
          object.mesh.material?.dispose();
        }
      }
      
      this.objects.delete(id);
      console.log(`🗑️ Object removed: ${id}`);
      return true;
    }
    console.warn(`⚠️ Object not found: ${id}`);
    return false;
  }

  /**
   * Encontra um objeto pelo ID
   */
  getObject(id: string): Port3DObject | undefined {
    return this.objects.get(id);
  }

  /**
   * Lista todos os objetos de um tipo específico
   */
  getObjectsByType(type: PortElementType): Port3DObject[] {
    return Array.from(this.objects.values()).filter(obj => obj.type === type);
  }

  /**
   * Lista todos os objetos
   */
  getAllObjects(): Port3DObject[] {
    return Array.from(this.objects.values());
  }

  /**
   * Atualiza a posição de um objeto
   */
  updateObjectPosition(id: string, position: { x: number, y: number, z: number }): boolean {
    const object = this.objects.get(id);
    if (object) {
      object.mesh.position.set(position.x, position.y, position.z);
      console.log(`📍 Position updated for ${id}: ${position.x}, ${position.y}, ${position.z}`);
      return true;
    }
    return false;
  }

  /**
   * Atualiza a escala de um objeto
   */
  updateObjectScale(id: string, scale: { x: number, y: number, z: number }): boolean {
    const object = this.objects.get(id);
    if (object) {
      object.mesh.scale.set(scale.x, scale.y, scale.z);
      console.log(`📏 Scale updated for ${id}: ${scale.x}, ${scale.y}, ${scale.z}`);
      return true;
    }
    return false;
  }

  /**
   * Atualiza a cor de um container
   */
  updateContainerColor(id: string, color: number): boolean {
    const object = this.objects.get(id);
    if (object && object.type === PortElementType.CARGO) {
      object.mesh.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          const newMaterial = new THREE.MeshStandardMaterial({
            color: color,
            roughness: 0.7,
            metalness: 0.3,
            emissive: color,
            emissiveIntensity: 0.05,
          });
          child.material = newMaterial;
        }
      });
      console.log(`🎨 Color updated for ${id}: 0x${color.toString(16)}`);
      return true;
    }
    return false;
  }

  /**
   * Cleanup de todos os objetos
   */
  dispose(): void {
    this.objects.forEach((object) => {
      this.scene.remove(object.mesh);
    });
    this.objects.clear();
    console.log('🧹 All objects disposed');
  }
}

/**
 * ThreeScene - Renders a Three.js scene with camera controls and object management
 */
const ThreeScene: React.FC<ThreeSceneProps> = ({
  children,
  onSceneReady,
  enableControls = true,
  backgroundColor = 0x87ceeb,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const objectManagerRef = useRef<ObjectManager | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    console.log('🎨 Initializing Three.js scene...');

    // Initialize scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(backgroundColor);
    sceneRef.current = scene;

    // Initialize object manager
    const objectManager = new ObjectManager(scene);
    objectManagerRef.current = objectManager;

    // Initialize camera
    const camera = new THREE.PerspectiveCamera(
      75,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(50, 50, 50);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // Initialize renderer
    const renderer = new THREE.WebGLRenderer({ 
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      stencil: false,
      depth: true,
      premultipliedAlpha: false
    });
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Initialize controls
    if (enableControls) {
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.05;
      controls.screenSpacePanning = false;
      controls.minDistance = 5;
      controls.maxDistance = 500;
      controls.maxPolarAngle = Math.PI / 2;
      controlsRef.current = controls;
      console.log('✅ OrbitControls initialized');
    }

    // Add lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(50, 50, 50);
    directionalLight.castShadow = true;
    directionalLight.shadow.camera.left = -100;
    directionalLight.shadow.camera.right = 100;
    directionalLight.shadow.camera.top = 100;
    directionalLight.shadow.camera.bottom = -100;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 500;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.6);
    hemisphereLight.position.set(0, 50, 0);
    scene.add(hemisphereLight);

    // CREATE OCEAN
    createOcean(scene, { x: 0, y: -2, z: 0 }, { x: 500, y: 1, z: 500 }).then((oceanMesh) => {
      if (oceanMesh) {
        objectManager.addObject({
          id: 'ocean-main',
          type: PortElementType.WATER,
          mesh: oceanMesh,
          metadata: { isOcean: true }
        });
      }
    });

    // CREATE VESSEL
    createVessel(scene, { x: 0, y: 3, z: 0 }, { x: 0.01, y: 0.01, z: 0.01 }, { x: 0, y: 0, z: 0 }).then((vesselMesh) => {
      if (vesselMesh) {
        objectManager.addObject({
          id: 'cargo-ship-main',
          type: PortElementType.VESSEL,
          mesh: vesselMesh,
          metadata: { vesselType: 'cargo', capacity: '1000TEU' }
        });
      }
    });

    // CREATE CONTAINERS
    createContainer(scene, { x: 0, y: 0.5, z: -2 }, { x: 0.011, y: 0.011, z: 0.011 }, { x: 0, y: Math.PI / 2, z: 0 }, 0x00ff00).then((containerMesh) => {
      if (containerMesh) {
        objectManager.addObject({
          id: 'container-green-1',
          type: PortElementType.CARGO,
          mesh: containerMesh,
          metadata: { color: 0x00ff00, isoCode: 'ISO-6346', contents: 'Electronics' }
        });
      }
    });

    createContainer(scene, { x: 0, y: 0.5, z: 9 }, { x: 0.011, y: 0.011, z: 0.011 }, { x: 0, y: Math.PI / 2, z: 0 }, 0x800080).then((containerMesh) => {
      if (containerMesh) {
        objectManager.addObject({
          id: 'container-purple-1',
          type: PortElementType.CARGO,
          mesh: containerMesh,
          metadata: { color: 0x800080, isoCode: 'ISO-6346', contents: 'Machinery' }
        });
      }
    });

    // Call children callback
    if (children) {
      children(scene, camera, objectManager);
    }

    // Call onSceneReady callback
    if (onSceneReady) {
      onSceneReady(scene, camera, renderer, objectManager);
    }

    // Animation loop
    const animate = () => {
      animationFrameRef.current = requestAnimationFrame(animate);

      if (controlsRef.current) {
        controlsRef.current.update();
      }

      renderer.render(scene, camera);
    };
    animate();

    // Handle window resize
    const handleResize = () => {
      if (!containerRef.current || !camera || !renderer) return;

      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      renderer.setPixelRatio(window.devicePixelRatio);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);

      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }

      if (controlsRef.current) {
        controlsRef.current.dispose();
      }

      if (objectManagerRef.current) {
        objectManagerRef.current.dispose();
      }

      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement);
      }

      renderer.dispose();

      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry?.dispose();
          if (Array.isArray(object.material)) {
            object.material.forEach((material) => material.dispose());
          } else {
            object.material?.dispose();
          }
        }
      });
    };
  }, [backgroundColor, enableControls]);

  return (
    <div 
      ref={containerRef} 
      className={`three-scene-container ${className}`}
      style={{ width: '100%', height: '100%', position: 'relative' }}
    />
  );
};

export default ThreeScene;