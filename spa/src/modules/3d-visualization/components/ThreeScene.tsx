/**
 * ThreeScene Component
 * Core component that manages the Three.js rendering loop and basic scene setup
 */

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createContainer, createOcean, createVessel } from '../utils/sceneHelpers';

interface ThreeSceneProps {
  children?: (scene: THREE.Scene, camera: THREE.PerspectiveCamera) => void;
  onSceneReady?: (scene: THREE.Scene, camera: THREE.PerspectiveCamera, renderer: THREE.WebGLRenderer) => void;
  enableControls?: boolean;
  backgroundColor?: number;
  className?: string;
}

/**
 * ThreeScene - Renders a Three.js scene with camera controls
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
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    console.log('🎨 Initializing Three.js scene...');

    // Initialize scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(backgroundColor);
    sceneRef.current = scene;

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
    // Use native device pixel ratio for automatic resolution adaptation
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    console.log('✅ Renderer initialized');
    console.log('📐 Canvas size:', containerRef.current.clientWidth, 'x', containerRef.current.clientHeight);
    console.log('🎨 Renderer size:', renderer.domElement.width, 'x', renderer.domElement.height);
    console.log('📱 Pixel ratio:', renderer.getPixelRatio(), '(device:', window.devicePixelRatio, ')');
    console.log('🖥️ Screen resolution:', window.screen.width, 'x', window.screen.height);
    console.log('🌐 Viewport size:', window.innerWidth, 'x', window.innerHeight);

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

    // Add additional light for better visibility
    const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.6);
    hemisphereLight.position.set(0, 50, 0);
    scene.add(hemisphereLight);
    
    console.log('💡 Lights added: ambient + directional + hemisphere');



    
    // Load ocean model asynchronously
    createOcean(scene, { x: 0, y: -2, z: 0 }, { x: 500, y: 1, z: 500 });


    // Load cargo ship model
    console.log('🔍 Attempting to load cargo ship from: /textures/vessels/low_poly_cargo_ship.glb');
    
    createVessel(scene, { x: 0, y: 3, z: 0 }, { x: 0.01, y: 0.01, z: 0.01 }, { x: 0, y: 0, z: 0 });

    // Load containers - place loading/unloading on the ship deck

    createContainer(scene, { x: 0, y: 0.5, z: -2 }, { x: 0.011, y: 0.011, z: 0.011 }, { x: 0, y: Math.PI / 2, z: 0 }, 0x00ff00); // Green container
    createContainer(scene, { x: 0, y: 0.5, z: 9 }, { x: 0.011, y: 0.011, z: 0.011 }, { x: 0, y: Math.PI / 2, z: 0 }, 0x800080); // Purple container







    // Call children callback to add custom objects
    if (children) {
      children(scene, camera);
    }

    // Call onSceneReady callback
    if (onSceneReady) {
      onSceneReady(scene, camera, renderer);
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
      
      console.log('🔄 Resize:', width, 'x', height, '| Pixel ratio:', window.devicePixelRatio);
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

      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement);
      }

      renderer.dispose();

      // Dispose of all geometries and materials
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
