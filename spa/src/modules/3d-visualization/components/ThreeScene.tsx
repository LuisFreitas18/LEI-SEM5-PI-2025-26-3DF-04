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
  onObjectSelected?: (object: Port3DObject | null) => void;
  onDeselectRequest?: (callback: () => void) => void;
  onCameraResetRequest?: (callback: () => void) => void;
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
 * Create a visual outline for the selected object
 */
function createSelectionOutline(mesh: THREE.Mesh | THREE.Group): THREE.Mesh | null {
  try {
    // Calculate bounding box
    const boundingBox = new THREE.Box3().setFromObject(mesh);
    const size = new THREE.Vector3();
    boundingBox.getSize(size);
    const center = new THREE.Vector3();
    boundingBox.getCenter(center);
    
    // Create a slightly larger box geometry for the outline
    const outlineGeometry = new THREE.BoxGeometry(
      size.x * 1.1,
      size.y * 1.1,
      size.z * 1.1
    );
    
    // Create edge geometry for the outline effect
    const edges = new THREE.EdgesGeometry(outlineGeometry);
    const outlineMaterial = new THREE.LineBasicMaterial({ 
      color: 0xffff00, // Yellow outline
      linewidth: 3,
      transparent: true,
      opacity: 0.8
    });
    
    const outline = new THREE.LineSegments(edges, outlineMaterial);
    outline.position.copy(center);
    outline.renderOrder = 1000; // Render on top
    
    // Cleanup the temporary geometry
    outlineGeometry.dispose();
    
    return outline as any as THREE.Mesh;
  } catch (error) {
    console.warn('Failed to create selection outline:', error);
    return null;
  }
}

/**
 * Get related dock objects (dock mesh + ground mesh)
 */
function getRelatedDockObjects(portObj: Port3DObject, objectManager: ObjectManager): Port3DObject[] {
  const related: Port3DObject[] = [portObj];
  
  if (portObj.type === PortElementType.GROUND) {
    // Check if this is a dock ramp (dock.id) or ground (ground-dock.id)
    if (portObj.id.startsWith('ground-')) {
      // This is ground, find the dock ramp
      const dockId = portObj.id.replace('ground-', '');
      const dockObj = objectManager.getObject(dockId);
      if (dockObj) related.push(dockObj);
    } else {
      // This is dock ramp, find the ground
      const groundId = `ground-${portObj.id}`;
      const groundObj = objectManager.getObject(groundId);
      if (groundObj) related.push(groundObj);
    }
  }
  
  return related;
}

/**
 * Animate camera to target position with smooth transition
 * Maintains camera distance to avoid excessive zoom
 */
function animateCameraToTarget(
  camera: THREE.PerspectiveCamera,
  controls: OrbitControls,
  lookAtTarget: THREE.Vector3,
  maintainDistance: boolean = true
): void {
  const startPosition = camera.position.clone();
  const startTarget = controls.target.clone();
  const duration = 1000; // 1 second animation
  const startTime = Date.now();
  
  // Calculate current distance from camera to target
  const currentDistance = startPosition.distanceTo(startTarget);
  
  // Calculate direction from target to camera (to maintain relative position)
  const direction = new THREE.Vector3();
  direction.subVectors(startPosition, startTarget).normalize();
  
  // Calculate new camera position that maintains distance
  const endPosition = new THREE.Vector3();
  if (maintainDistance) {
    endPosition.copy(lookAtTarget).add(direction.multiplyScalar(currentDistance));
  } else {
    endPosition.copy(lookAtTarget).add(direction.multiplyScalar(100)); // Fixed distance
  }
  
  function animate() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Ease-in-out function
    const easeProgress = progress < 0.5
      ? 2 * progress * progress
      : -1 + (4 - 2 * progress) * progress;
    
    // Interpolate camera position
    camera.position.lerpVectors(startPosition, endPosition, easeProgress);
    
    // Interpolate look-at target
    controls.target.lerpVectors(startTarget, lookAtTarget, easeProgress);
    
    controls.update();
    
    if (progress < 1) {
      requestAnimationFrame(animate);
    }
  }
  
  animate();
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
  onObjectSelected,
  onDeselectRequest,
  onCameraResetRequest,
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
  const selectedObjectRef = useRef<Port3DObject | null>(null);
  const outlineMeshesRef = useRef<THREE.Mesh[]>([]);
  const selectionSpotlightRef = useRef<THREE.SpotLight | null>(null);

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
    if (!isSceneInitialized || !sceneObjectFactoryRef.current || !sceneRef.current) {
      return;
    }

    console.log('🔄 Updating scene for time:', currentTime.toLocaleString());

    // Update vessels for current time
    updateVesselsForCurrentTime(sceneObjectFactoryRef.current, currentTime);

    // Update sky AND sun light position for realistic shadows
    const skyInfo = sceneObjectFactoryRef.current.updateSkyForCurrentTime(currentTime);
    
    // Update sun light position to match sky
    const sunLight = sceneRef.current.userData.sunLight as THREE.DirectionalLight;
    if (sunLight && skyInfo) {
      const { sunPosition, elevation } = skyInfo;
      
      // Position sun light to match sky system
      const distance = 500;
      sunLight.position.set(
        sunPosition.x * distance,
        sunPosition.y * distance,
        sunPosition.z * distance
      );
      
      // Adjust shadow camera to follow sun
      sunLight.target.position.set(0, 0, 0);
      sunLight.target.updateMatrixWorld();
      
      // Adjust light intensity based on sun elevation (dimmer at dawn/dusk)
      if (elevation > 0) {
        const intensityFactor = Math.min(1.0, elevation / 45); // Full intensity at 45° or higher
        sunLight.intensity = 0.8 + (intensityFactor * 0.8); // Range: 0.8 to 1.6
      } else {
        sunLight.intensity = 0.2; // Very dim during night
      }
      
      console.log(`☀️ Sun light updated: elevation ${elevation.toFixed(1)}°, intensity ${sunLight.intensity.toFixed(2)}`);
    }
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
    // Enhanced tone mapping and exposure - INCREASED FOR SPOTLIGHT VISIBILITY
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2; // Increased from 0.5 to allow spotlight to shine through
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
      // Limit polar angle to prevent camera from going below ground (under the water/terrain)
      controls.minPolarAngle = 0.1; // Prevent extreme upward tilt
      controls.maxPolarAngle = Math.PI / 2.15; // ~84 degrees - prevents seeing below water level
      
      // Configure mouse buttons: RIGHT = ROTATE, WHEEL = ZOOM
      controls.mouseButtons = {
        LEFT: THREE.MOUSE.PAN,     // Left button pans
        MIDDLE: THREE.MOUSE.DOLLY, // Middle button zooms
        RIGHT: THREE.MOUSE.ROTATE  // Right button rotates (orbits)
      };
      
      controlsRef.current = controls;
      console.log('✅ OrbitControls initialized with RIGHT=rotate, WHEEL=zoom');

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

    // US 4.2.7 - Camera reset function to default overview position
    const resetCameraToDefault = () => {
      if (controlsRef.current && cameraRef.current) {
        console.log('🎥 Resetting camera to default overview position...');
        
        // Store damping state
        const wasDamping = controlsRef.current.enableDamping;
        const wasDampingFactor = controlsRef.current.dampingFactor;
        
        // Disable damping and reset controls
        controlsRef.current.enableDamping = false;
        controlsRef.current.dampingFactor = 1.0;
        controlsRef.current.reset();
        
        // Set default bird's eye view position
        controlsRef.current.target.set(-300, -60, 70);
        controlsRef.current.target0.set(-300, -60, 70);
        cameraRef.current.position.set(250, 150, 150);
        controlsRef.current.position0.set(250, 150, 150);
        
        // Update controls
        controlsRef.current.update();
        
        // Restore damping settings
        controlsRef.current.enableDamping = wasDamping;
        controlsRef.current.dampingFactor = wasDampingFactor;
        
        console.log('✅ Camera reset to default position');
      }
    };

    // US 4.2.7 - Keyboard shortcut for camera reset (R key)
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.key === 'r' || event.key === 'R') {
        resetCameraToDefault();
      }
    };

    window.addEventListener('keydown', handleKeyPress);

    // US 4.2.7 - Expose reset function to parent component
    if (onCameraResetRequest) {
      onCameraResetRequest(resetCameraToDefault);
    }

    // IMPROVED LIGHTING SYSTEM - Sun-based realistic shadows
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4); // Increased ambient for better visibility
    scene.add(ambientLight);

    // Main directional light (SUN) - follows sky system for realistic shadows
    const sunLight = new THREE.DirectionalLight(0xffffff, 1.2);
    sunLight.position.set(100, 100, 50);
    sunLight.castShadow = true;
    
    // CRITICAL: Proper shadow camera setup for realistic shadows
    sunLight.shadow.camera.left = -500;
    sunLight.shadow.camera.right = 500;
    sunLight.shadow.camera.top = 500;
    sunLight.shadow.camera.bottom = -500;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 2000;
    sunLight.shadow.mapSize.width = 4096; // High quality shadows
    sunLight.shadow.mapSize.height = 4096;
    sunLight.shadow.bias = -0.0005; // Reduce shadow acne
    sunLight.shadow.normalBias = 0.02; // Prevent peter-panning
    scene.add(sunLight);
    
    // Store sun light reference for dynamic updates
    scene.userData.sunLight = sunLight;

    // Soft fill light from opposite direction (no shadows) - eliminates harsh darkness
    const fillLight = new THREE.DirectionalLight(0xadd8e6, 0.3); // Light blue fill
    fillLight.position.set(-100, 50, -50);
    fillLight.castShadow = false; // Fill light doesn't cast shadows
    scene.add(fillLight);

    // Hemisphere light for natural sky/ground color
    const hemisphereLight = new THREE.HemisphereLight(
      0x87ceeb, // Sky color (light blue)
      0x8b7355, // Ground color (brown/sand)
      0.5
    );
    hemisphereLight.position.set(0, 50, 0);
    scene.add(hemisphereLight);

    // Dynamic selection spotlight - subtle and focused
    const selectionSpotlight = new THREE.SpotLight(0xffffff, 5.3); // Increased intensity for better visibility
    selectionSpotlight.penumbra = 1.5; // Very soft, gradual penumbra
    selectionSpotlight.decay = 0; // No decay
    selectionSpotlight.distance = 0; // Infinite
    selectionSpotlight.castShadow = false; // Don't cast shadows - only highlight, preserve sun shadows
    selectionSpotlight.position.set(0, 200, 0);
    selectionSpotlight.visible = false;
    scene.add(selectionSpotlight);
    scene.add(selectionSpotlight.target);
    selectionSpotlightRef.current = selectionSpotlight;
    
    console.log('✅ Inclined selection spotlight created - Intensity:', selectionSpotlight.intensity);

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
        
        // US 4.2.4 - Animate status indicator (floating arrow + pulsating glow)
        const statusGroup = vessel.mesh.getObjectByName('statusIndicatorGroup') as THREE.Group;
        if (statusGroup) {
          const offset = (statusGroup as any).animationOffset || 0;
          
          // LARGE vertical floating animation (up and down) - more visible movement
          const floatAmount = Math.sin(timeValue * 1.2 + offset) * 30; // ±30 units
          statusGroup.position.y = 1200 + floatAmount; // Base position + animation (extremely high)
          
          // Slow rotation for extra visibility from all angles
          statusGroup.rotation.y = timeValue * 0.6;
          
          // Pulsating light intensity
          const statusLight = (statusGroup as any).statusLight;
          if (statusLight) {
            const pulseFactor = 1 + Math.sin(timeValue * 2 + offset) * 0.5; // 0.5 to 1.5
            statusLight.intensity = 600 * pulseFactor;
          }
        }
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

      // Update selection spotlight to maintain inclined position
      if (selectionSpotlightRef.current && selectionSpotlightRef.current.visible) {
        // Spotlight stays fixed in position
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

    // Click handler for object picking
    const handlePointerClick = (event: MouseEvent) => {
      if (!rendererRef.current || !cameraRef.current || !sceneRef.current || !objectManagerRef.current || !raycasterRef.current || !pointerRef.current || !controlsRef.current) {
        return;
      }

      const rect = rendererRef.current.domElement.getBoundingClientRect();
      pointerRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointerRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycasterRef.current.setFromCamera(pointerRef.current, cameraRef.current);
      const intersects = raycasterRef.current.intersectObjects(sceneRef.current.children, true);
      const objectManager = objectManagerRef.current;
      const hit = intersects.find((i) => objectManager.getObjectByMesh(i.object));

      // Check if we clicked on a selectable object
      let shouldSelect = false;
      
      if (hit) {
        const portObj = objectManager.getObjectByMesh(hit.object)!;
        
        // Only select if it's a facility type (dock, storage area, etc.)
        if (portObj.type === PortElementType.DOCK || 
            portObj.type === PortElementType.GROUND ||
            portObj.type === PortElementType.STORAGE_AREA || 
            portObj.type === PortElementType.VESSEL ||
            portObj.type === PortElementType.FIXED_RESOURCE ||
            portObj.type === PortElementType.MOVABLE_RESOURCE) {
          
          shouldSelect = true;
          
          // Update selected object
          selectedObjectRef.current = portObj;
          
          // Remove previous outlines
          outlineMeshesRef.current.forEach(outline => {
            sceneRef.current?.remove(outline);
            outline.geometry.dispose();
            if (Array.isArray(outline.material)) {
              outline.material.forEach(m => m.dispose());
            } else {
              outline.material.dispose();
            }
          });
          outlineMeshesRef.current = [];
          
          // Get all related objects (for docks, this includes ramp + ground)
          const relatedObjects = getRelatedDockObjects(portObj, objectManager);
          
          // Create outlines for all related objects
          const allOutlines: THREE.Mesh[] = [];
          relatedObjects.forEach(obj => {
            const outline = createSelectionOutline(obj.mesh);
            if (outline && sceneRef.current) {
              sceneRef.current.add(outline);
              allOutlines.push(outline);
            }
          });
          outlineMeshesRef.current = allOutlines;
          
          // Calculate combined bounding box center for camera focus
          const combinedBoundingBox = new THREE.Box3();
          relatedObjects.forEach(obj => {
            const bbox = new THREE.Box3().setFromObject(obj.mesh);
            combinedBoundingBox.union(bbox);
          });
          const center = new THREE.Vector3();
          combinedBoundingBox.getCenter(center);
          
          // Smooth camera transition - maintains current distance to avoid excessive zoom
          animateCameraToTarget(cameraRef.current, controlsRef.current, center, true);
          
          // Update selection spotlight to illuminate the selected object
          if (selectionSpotlightRef.current) {
            // Calculate object size from bounding box
            const size = new THREE.Vector3();
            combinedBoundingBox.getSize(size);
            
            // Calculate diagonal size of object for proper coverage
            const maxDimension = Math.max(size.x, size.z);
            const objectRadius = Math.sqrt(size.x * size.x + size.z * size.z) / 2;
            
            // Determine if object is small (vessel, crane) or large (dock)
            const isSmallObject = maxDimension < 80;
            
            // Calculate spotlight angle - adaptive based on object size
            const spotlightDistance = Math.max(120, maxDimension * 3.5);
            const coverageRadius = isSmallObject 
              ? objectRadius * 0.5  // Tighter coverage for small objects (vessels, cranes)
              : objectRadius * 0.55; // More focused coverage for large objects (docks)
            const spotlightAngle = Math.atan(coverageRadius / spotlightDistance) * 2;
            
            // Position spotlight at 25-degree angle from the RIGHT side
            // This creates side lighting with circular projection and soft penumbra
            const inclineAngle = Math.PI / 7.2; // 25 degrees from vertical (more overhead)
            const sideAngle = Math.PI / 6; // 30 degrees to the right (less offset for better centering)
            
            const offsetDistance = spotlightDistance;
            const verticalOffset = Math.cos(inclineAngle) * offsetDistance; // Height
            const horizontalDistance = Math.sin(inclineAngle) * offsetDistance; // Distance from center on XZ plane
            
            // Position to the right using sideAngle
            const offsetX = Math.cos(sideAngle) * horizontalDistance; // Right side (positive X)
            const offsetZ = Math.sin(sideAngle) * horizontalDistance; // Forward (positive Z)
            
            const spotlightPosition = center.clone();
            spotlightPosition.x += offsetX; // Move to the right
            spotlightPosition.y += verticalOffset; // Height above object
            spotlightPosition.z += offsetZ; // Slight forward offset
            
            // Update spotlight properties - emphasize penumbra
            selectionSpotlightRef.current.angle = Math.min(spotlightAngle, isSmallObject ? Math.PI / 2.5 : Math.PI / 6); // Wider for small objects
            selectionSpotlightRef.current.position.copy(spotlightPosition);
            selectionSpotlightRef.current.target.position.copy(center);
            selectionSpotlightRef.current.target.updateMatrixWorld();
            selectionSpotlightRef.current.visible = true;
            
            console.log('💡💡💡 SPOTLIGHT ACTIVATED 💡💡💡');
            console.log('  - Position:', spotlightPosition);
            console.log('  - Target:', center);
            console.log('  - Angle:', (spotlightAngle * 180 / Math.PI).toFixed(1), '°');
            console.log('  - Distance:', spotlightDistance.toFixed(2));
            console.log('  - Intensity:', selectionSpotlightRef.current.intensity);
            console.log('  - Penumbra:', selectionSpotlightRef.current.penumbra, '(very soft edge)');
            console.log('  - From RIGHT side at 25° incline for circular projection');
          }
          
          // Notify parent component
          onObjectSelected?.(portObj);
          
          console.log(`🎯 Object selected: ${portObj.id} (${portObj.type}) at position`, center, `(${relatedObjects.length} related objects)`);
        }
      }
      
      // Deselect if clicking on empty space or non-selectable objects (water, sky, etc.)
      if (!shouldSelect && selectedObjectRef.current) {
        selectedObjectRef.current = null;
        
        // Remove all outlines
        outlineMeshesRef.current.forEach(outline => {
          sceneRef.current?.remove(outline);
          outline.geometry.dispose();
          if (Array.isArray(outline.material)) {
            outline.material.forEach(m => m.dispose());
          } else {
            outline.material.dispose();
          }
        });
        outlineMeshesRef.current = [];
        
        // Hide selection spotlight when deselecting
        if (selectionSpotlightRef.current) {
          selectionSpotlightRef.current.visible = false;
        }
        
        console.log('💡 Spotlight hidden (deselection)');
        
        onObjectSelected?.(null);
        console.log('🔓 Object deselected');
      }
    };

    // Deselect function that can be called externally
    const handleDeselect = () => {
      if (selectedObjectRef.current) {
        selectedObjectRef.current = null;
        
        // Remove all outlines
        if (sceneRef.current) {
          outlineMeshesRef.current.forEach(outline => {
            sceneRef.current!.remove(outline);
            outline.geometry.dispose();
            if (Array.isArray(outline.material)) {
              outline.material.forEach(m => m.dispose());
            } else {
              outline.material.dispose();
            }
          });
          outlineMeshesRef.current = [];
        }
        
        // Hide selection spotlight
        if (selectionSpotlightRef.current) {
          selectionSpotlightRef.current.visible = false;
        }
        
        console.log('💡 Spotlight hidden (external deselect)');
        
        onObjectSelected?.(null);
        console.log('🔓 Object deselected');
      }
    };

    // Provide deselect callback to parent
    if (onDeselectRequest) {
      onDeselectRequest(handleDeselect);
    }

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);
    renderer.domElement.addEventListener('click', handlePointerClick);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyPress);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);
      renderer.domElement.removeEventListener('click', handlePointerClick);
      
      // Cleanup outline meshes
      outlineMeshesRef.current.forEach(outline => {
        scene.remove(outline);
        outline.geometry.dispose();
        if (Array.isArray(outline.material)) {
          outline.material.forEach(m => m.dispose());
        } else {
          outline.material.dispose();
        }
      });
      outlineMeshesRef.current = [];

      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }

      if (controlsRef.current) {
        controlsRef.current.dispose();
      }

      if (objectManagerRef.current) {
        objectManagerRef.current.dispose();
      }

      // Cleanup selection spotlight
      if (selectionSpotlightRef.current) {
        scene.remove(selectionSpotlightRef.current);
        scene.remove(selectionSpotlightRef.current.target);
        selectionSpotlightRef.current.dispose();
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
