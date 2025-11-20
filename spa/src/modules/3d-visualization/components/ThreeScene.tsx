/**
 * ThreeScene Component
 * Core component that manages the Three.js rendering loop and basic scene setup
 */

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { PortElementType } from '../types';
import { ObjectManager } from './ObjectManager';
import { SceneObjectFactory } from './SceneObjectFactory';
import { getGlobalTime, subscribeToGlobalTime } from '../contexts/TimeContext';
import { dockPortViewService } from '../services/api/dockPortViewService';

interface ThreeSceneProps {
  children?: (scene: THREE.Scene, camera: THREE.PerspectiveCamera, objectManager: ObjectManager) => void;
  onSceneReady?: (scene: THREE.Scene, camera: THREE.PerspectiveCamera, renderer: THREE.WebGLRenderer, objectManager: ObjectManager) => void;
  enableControls?: boolean;
  backgroundColor?: number;
  className?: string;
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
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const objectManagerRef = useRef<ObjectManager | null>(null);
  const animationFrameRef = useRef<number | null>(null);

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

  // Dynamic vessels management based on currentTime
  useEffect(() => {
    if (!isSceneInitialized || !sceneObjectFactoryRef.current) {
      return;
    }

    console.log('🔄 Updating vessels for time:', currentTime.toLocaleString());
    updateVesselsForCurrentTime(sceneObjectFactoryRef.current, currentTime);
  }, [currentTime, isSceneInitialized]);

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
    initializeSceneObjects(sceneObjectFactory, currentTimeRef.current).then(() => {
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

      // Example: Animate water waves based on current time
      const oceanObject = objectManager.getObject('ocean-main');
      if (oceanObject) {
        const wave = Math.sin(timeValue * 0.5) * 0.1;
        oceanObject.mesh.position.y = -2 + wave;
      }

      // Example: Simulate vessel movement based on time
      const vessels = objectManager.getObjectsByType(PortElementType.VESSEL);
      for (const vessel of vessels) {
        const bobbing = Math.sin(timeValue * 0.8) * 0.07;
        vessel.mesh.position.y = 8.35 + bobbing;
        vessel.mesh.rotation.z = Math.sin(timeValue * 0.6) * 0.007; // Slight rolling
      }
      const cargoContainers = objectManager.getObjectsByType(PortElementType.CARGO);
      for (const container of cargoContainers) {
        const bobbing = Math.sin(timeValue * 0.8) * 0.07;
        container.mesh.position.y = 1.9 + bobbing;
        container.mesh.rotation.z = Math.sin(timeValue * 0.6) * 0.007; // Slight rolling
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