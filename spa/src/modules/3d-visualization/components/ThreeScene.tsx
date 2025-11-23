/**
 * ThreeScene Component
 * Core component that manages the Three.js rendering loop and basic scene setup
 */

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Port3DObject, PortElementType } from '../types';
import { ObjectManager } from './ObjectManager';
import { SceneObjectFactory } from './SceneObjectFactory';
import { getGlobalTime, subscribeToGlobalTime } from '../contexts/TimeContext';
import { dockPortViewService } from '../services/api/dockPortViewService';
import { audioManager } from '../helpers/AudioManager';
import { ReplacePlanesWithWater, animateWater } from '../helpers/WaterHelper';

interface ThreeSceneProps {
  children?: (scene: THREE.Scene, camera: THREE.PerspectiveCamera, objectManager: ObjectManager) => void;
  onSceneReady?: (scene: THREE.Scene, camera: THREE.PerspectiveCamera, renderer: THREE.WebGLRenderer, objectManager: ObjectManager) => void;
  enableControls?: boolean;
  backgroundColor?: number;
  className?: string;
  onHoverObjectChange?: (object: Port3DObject | null) => void;
}

/**
 * Initialize scene objects from HTTP data or fallback to default scene
 * Enhanced with vessel data caching for optimal performance
 */
async function initializeSceneObjects(sceneObjectFactory: SceneObjectFactory, initialTime: Date): Promise<void> {
  try {
    console.log('🚀 Initializing scene objects with vessel data caching...');

    // Try to fetch real data from API
    const dockPortViewData = await dockPortViewService.getAllDocks();
    await sceneObjectFactory.createDockObjectsFromData(dockPortViewData, initialTime);

    console.log('✅ Scene initialized with API data and vessel cache');
  } catch (error) {
    console.warn('⚠️ Failed to fetch API data, using default scene:', error);

    // Fallback to default scene
    await sceneObjectFactory.createDefaultScene();

    console.log('✅ Scene initialized with default data');
  }
}

/**
 * Update vessels based on current time - OPTIMIZED VERSION
 * Uses cached data and only updates visibility without HTTP calls
 */
async function updateVesselsForCurrentTime(sceneObjectFactory: SceneObjectFactory, currentTime: Date): Promise<void> {
  try {
    console.log('🔄 Updating vessel visibility for time:', currentTime.toLocaleString());

    // Use optimized visibility update (no HTTP calls)
    await sceneObjectFactory.updateVesselVisibility(currentTime);

    console.log('✅ Vessel visibility updated for current time');
  } catch (error) {
    console.warn('⚠️ Failed to update vessel visibility:', error);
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
  onHoverObjectChange,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const objectManagerRef = useRef<ObjectManager | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const waterListRef = useRef<any[]>([]);
  const raycasterRef = useRef<THREE.Raycaster | null>(null);
  const pointerRef = useRef<THREE.Vector2 | null>(null);

  // Global time state
  const [currentTime, setCurrentTime] = useState<Date>(getGlobalTime());
  const currentTimeRef = useRef<Date>(getGlobalTime());

  // Scene initialization state
  const [isSceneInitialized, setIsSceneInitialized] = useState(false);
  const sceneObjectFactoryRef = useRef<SceneObjectFactory | null>(null);

  // Subscribe to global time changes
  useEffect(() => {
    const unsubscribe = subscribeToGlobalTime((time: Date) => {
      setCurrentTime(time);
      currentTimeRef.current = time;
      //      console.log('🕐 Global time updated in ThreeScene:', time.toLocaleTimeString());
    });

    return unsubscribe;
  }, []);

  // Dynamic vessels management and day/night cycle based on currentTime
  useEffect(() => {
    if (!isSceneInitialized || !sceneObjectFactoryRef.current) {
      return;
    }

    console.log('🔄 Updating scene for time:', currentTime.toLocaleString());

    // Update vessels for current time
    updateVesselsForCurrentTime(sceneObjectFactoryRef.current, currentTime);

    // Update sky for day/night cycle
    sceneObjectFactoryRef.current.updateSkyForCurrentTime(currentTime);
  }, [currentTime, isSceneInitialized]);

  useEffect(() => {
    if (!containerRef.current) return;

    console.log('🎨 Initializing Three.js scene...');

    // Initialize scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(backgroundColor);
    // Remove fog for now - was making everything too dark
    scene.fog = new THREE.Fog(0x87ceeb, 2000, 8000);
    sceneRef.current = scene;

    // Initialize object manager
    const objectManager = new ObjectManager(scene);
    objectManagerRef.current = objectManager;

    // Initialize camera
    const camera = new THREE.PerspectiveCamera(
      75,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      5000
    );
    camera.position.set(0, 200, 0);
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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    // Enhanced tone mapping and exposure
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.5;
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;
    raycasterRef.current = new THREE.Raycaster();
    pointerRef.current = new THREE.Vector2();

    // Initialize controls
    if (enableControls) {
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.05;
      controls.screenSpacePanning = false;
      controls.minDistance = 5;
      controls.maxDistance = 1000;
      controls.maxPolarAngle = Math.PI / 2;
      controlsRef.current = controls;
      console.log('✅ OrbitControls initialized');

      // Set initial camera position after a short delay to ensure controls are ready
      setTimeout(() => {
        // Bird's eye view
        controls.target.set(-300, -60, 70);  // Olha para área dos docks
        camera.position.set(250, 150, 150); // Câmara em posição diagonal
        controls.update();
        console.log('✅ Camera position set to bird\'s eye view');
      }, 100);

      console.log('✅ OrbitControls initialized');
    }

    // Adjust lighting to work with Sky.js
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3); // Dimmer ambient
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.0);
    directionalLight.position.set(100, 100, 50);
    directionalLight.castShadow = true;
    // Enhanced shadow settings with larger camera bounds
    directionalLight.shadow.camera.left = -300;
    directionalLight.shadow.camera.right = 300;
    directionalLight.shadow.camera.top = 300;
    directionalLight.shadow.camera.bottom = -300;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 1000;
    directionalLight.shadow.mapSize.width = 4096;
    directionalLight.shadow.mapSize.height = 4096;
    directionalLight.shadow.bias = -0.0001;
    scene.add(directionalLight);

    const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.6);
    hemisphereLight.position.set(0, 50, 0);
    scene.add(hemisphereLight);

    // SCENE OBJECTS MANAGEMENT
    const sceneObjectFactory = new SceneObjectFactory(objectManager);
    sceneObjectFactoryRef.current = sceneObjectFactory;

    // Store factory reference in scene userData for external access
    scene.userData.sceneObjectFactory = sceneObjectFactory;

    // Store reference for external refresh access
    scene.userData.performCompleteRefresh = async () => {
      await sceneObjectFactory.performCompleteRefresh(getGlobalTime());
    };

    // Initialize static scene objects (only once)
    initializeSceneObjects(sceneObjectFactory, currentTimeRef.current).then(async () => {
      // Initialize water objects after scene is created
      try {
        const waterList = await ReplacePlanesWithWater(scene);
        waterListRef.current = waterList;
        console.log('✅ Water objects initialized:', waterList.length);
      } catch (error) {
        console.warn('⚠️ Failed to initialize water objects:', error);
      }
      
      setIsSceneInitialized(true);
      console.log('✅ Static scene objects initialized');
    });

    // Call children callback
    if (children) {
      children(scene, camera, objectManager);
    }

    // Call onSceneReady callback
    if (onSceneReady) {
      onSceneReady(scene, camera, renderer, objectManager);
    }

    // Animation loop with time-based effects
    const animate = () => {
      animationFrameRef.current = requestAnimationFrame(animate);

      if (controlsRef.current) {
        controlsRef.current.update();
      }

      // Time-based animations
      const time = currentTimeRef.current;
      const timeValue = time.getTime() * 0.001; // Convert to seconds for smooth animation

      // Animate water objects
      if (waterListRef.current && waterListRef.current.length > 0) {
        waterListRef.current.forEach(water => {
          animateWater(water);
        });
      }

      // Enhanced water animation for Water.js system
      const oceanObject = objectManager.getObject('ocean-main');
      if (oceanObject) {
        // Update Water.js time uniform for realistic wave animation
        if ((oceanObject.mesh as any).updateWater) {
          (oceanObject.mesh as any).updateWater(timeValue);
        }

        // Subtle vertical movement (less needed with Water.js)
        const wave = Math.sin(timeValue * 0.3) * 0.05;
        oceanObject.mesh.position.y = -1 + wave;
      }

      // Simulate vessel movement based on time
      const vessels = objectManager.getObjectsByType(PortElementType.VESSEL);
      for (const vessel of vessels) {
        const bobbing = Math.sin(timeValue * 0.8) * 0.07;
        const baseY = vessel.mesh.userData.baseY ?? vessel.mesh.position.y;
        vessel.mesh.userData.baseY = baseY;
        vessel.mesh.position.y = Math.max(0, baseY + bobbing);
        vessel.mesh.rotation.z = Math.sin(timeValue * 0.6) * 0.007; // Slight rolling
      }
      const cargoContainers = objectManager.getObjectsByType(PortElementType.CARGO);
      for (const container of cargoContainers) {
        const bobbing = Math.sin(timeValue * 0.8) * 0.07;
        container.mesh.position.y = 2.8 + bobbing;
        container.mesh.rotation.z = Math.sin(timeValue * 0.6) * 0.007; // Slight rolling
      }

      // Update sound effects based on scene objects
      const fixedResources = objectManager.getObjectsByType(PortElementType.FIXED_RESOURCE);
      audioManager.updateSoundEffects(vessels, fixedResources);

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

    // Hover handling via raycasting
    const handlePointerMove = (event: MouseEvent) => {
      if (!rendererRef.current || !cameraRef.current || !sceneRef.current || !objectManagerRef.current || !raycasterRef.current || !pointerRef.current) {
        return;
      }

      const rect = rendererRef.current.domElement.getBoundingClientRect();
      pointerRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointerRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycasterRef.current.setFromCamera(pointerRef.current, cameraRef.current);
      const intersects = raycasterRef.current.intersectObjects(sceneRef.current.children, true);
      const objectManager = objectManagerRef.current;
      const hit = intersects.find((i) => objectManager.getObjectByMesh(i.object));

      if (hit) {
        const portObj = objectManager.getObjectByMesh(hit.object)!;
        if (portObj.type) {
          onHoverObjectChange?.(portObj);
          return;
        }
      }

      onHoverObjectChange?.(null);
    };

    const handlePointerLeave = () => {
      onHoverObjectChange?.(null);
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);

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

      // Stop and cleanup audio
      audioManager.stopBackgroundMusic();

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
