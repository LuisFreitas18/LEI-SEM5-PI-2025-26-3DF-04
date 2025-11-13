/**
 * Custom hook for managing Three.js scene lifecycle
 */

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { CameraConfig, SceneConfig } from '../types';

interface UseThreeSceneProps {
  cameraConfig?: Partial<CameraConfig>;
  sceneConfig?: Partial<SceneConfig>;
}

interface UseThreeSceneReturn {
  containerRef: React.RefObject<HTMLDivElement>;
  scene: THREE.Scene | null;
  camera: THREE.PerspectiveCamera | null;
  renderer: THREE.WebGLRenderer | null;
  isReady: boolean;
}

const defaultCameraConfig: CameraConfig = {
  position: new THREE.Vector3(50, 50, 50),
  fov: 75,
  near: 0.1,
  far: 1000,
};

const defaultSceneConfig: SceneConfig = {
  backgroundColor: 0x87ceeb, // Sky blue
  ambientLightIntensity: 0.5,
  directionalLightIntensity: 0.8,
};

/**
 * Hook to initialize and manage a Three.js scene
 */
export const useThreeScene = ({
  cameraConfig,
  sceneConfig,
}: UseThreeSceneProps = {}): UseThreeSceneReturn => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useState<THREE.Scene | null>(null);
  const [camera, setCamera] = useState<THREE.PerspectiveCamera | null>(null);
  const [renderer, setRenderer] = useState<THREE.WebGLRenderer | null>(null);
  const [isReady, setIsReady] = useState(false);

  const mergedCameraConfig = { ...defaultCameraConfig, ...cameraConfig };
  const mergedSceneConfig = { ...defaultSceneConfig, ...sceneConfig };

  useEffect(() => {
    if (!containerRef.current) return;

    // Create scene
    const newScene = new THREE.Scene();
    newScene.background = new THREE.Color(mergedSceneConfig.backgroundColor);

    // Create camera
    const aspect = containerRef.current.clientWidth / containerRef.current.clientHeight;
    const newCamera = new THREE.PerspectiveCamera(
      mergedCameraConfig.fov,
      aspect,
      mergedCameraConfig.near,
      mergedCameraConfig.far
    );
    newCamera.position.copy(mergedCameraConfig.position);
    newCamera.lookAt(0, 0, 0);

    // Create renderer
    const newRenderer = new THREE.WebGLRenderer({ antialias: true });
    newRenderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    newRenderer.setPixelRatio(window.devicePixelRatio);
    containerRef.current.appendChild(newRenderer.domElement);

    // Add lights
    const ambientLight = new THREE.AmbientLight(0xffffff, mergedSceneConfig.ambientLightIntensity);
    newScene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, mergedSceneConfig.directionalLightIntensity);
    directionalLight.position.set(50, 50, 50);
    directionalLight.castShadow = true;
    newScene.add(directionalLight);

    setScene(newScene);
    setCamera(newCamera);
    setRenderer(newRenderer);
    setIsReady(true);

    // Handle window resize
    const handleResize = () => {
      if (!containerRef.current || !newCamera || !newRenderer) return;
      
      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;
      
      newCamera.aspect = width / height;
      newCamera.updateProjectionMatrix();
      newRenderer.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      
      if (containerRef.current && newRenderer.domElement) {
        containerRef.current.removeChild(newRenderer.domElement);
      }
      
      newRenderer.dispose();
      
      // Dispose of all geometries and materials in the scene
      newScene.traverse((object) => {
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
  }, []);

  return {
    containerRef,
    scene,
    camera,
    renderer,
    isReady,
  };
};
