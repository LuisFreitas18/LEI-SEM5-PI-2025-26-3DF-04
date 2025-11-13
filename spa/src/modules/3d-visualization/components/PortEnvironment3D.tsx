/**
 * PortEnvironment3D Component
 * Renders a 3D representation of the port environment including water, ground, docks, and vessels
 */

import { useState } from 'react';
import * as THREE from 'three';
import ThreeScene from './ThreeScene';
import {
  createWaterPlane,
  createGroundPlane,
  createDockStructure,
  createVesselModel,
  createStorageArea,
  createGridHelper,
  createAxesHelper,
} from '../utils/sceneHelpers';

interface PortEnvironment3DProps {
  showGrid?: boolean;
  showAxes?: boolean;
  className?: string;
}

/**
 * PortEnvironment3D - Main component for visualizing the port environment in 3D
 */
const PortEnvironment3D: React.FC<PortEnvironment3DProps> = ({
  showGrid = true,
  showAxes = false,
  className = '',
}) => {
  const [sceneInfo, setSceneInfo] = useState<string>('Initializing 3D environment...');

  const handleSceneSetup = (scene: THREE.Scene, camera: THREE.PerspectiveCamera) => {
    console.log('🌊 Setting up port environment...');
    
    try {
      // Port dimensions
      const portWidth = 200;
      const portDepth = 200;
      const waterLevel = 0;

      // Adjust camera for optimal view - further back and higher up
      camera.position.set(120, 80, 120);
      camera.lookAt(0, 0, 0);
      console.log('📸 Camera positioned at:', camera.position);

      // Create water
      const water = createWaterPlane(portWidth, portDepth, waterLevel);
      scene.add(water);
      console.log('✅ Water added at position:', water.position);

      // Create ground
      const ground = createGroundPlane(portWidth, portDepth);
      scene.add(ground);
      console.log('✅ Ground added at position:', ground.position);

      // Create docks
      const dock1 = createDockStructure(-40, -60, 30, 10, 2);
      scene.add(dock1);
      console.log('✅ Dock 1 added at:', dock1.position);

      const dock2 = createDockStructure(-40, -30, 30, 10, 2);
      scene.add(dock2);
      console.log('✅ Dock 2 added at:', dock2.position);

      const dock3 = createDockStructure(-40, 0, 30, 10, 2);
      scene.add(dock3);
      console.log('✅ Dock 3 added at:', dock3.position);

      // Create sample vessels
      const vessel1 = createVesselModel(20, 8, 5, 0x4169e1);
      vessel1.position.set(-30, 0.5, -60);
      vessel1.rotation.y = Math.PI / 2;
      scene.add(vessel1);

      const vessel2 = createVesselModel(25, 10, 6, 0x8b4513);
      vessel2.position.set(-30, 0.5, -30);
      vessel2.rotation.y = Math.PI / 2;
      scene.add(vessel2);

      // Create storage areas
      const storage1 = createStorageArea(20, -60, 25, 20);
      scene.add(storage1);

      const storage2 = createStorageArea(20, -30, 25, 20);
      scene.add(storage2);

      const storage3 = createStorageArea(20, 0, 25, 20);
      scene.add(storage3);

      // Add grid helper
      if (showGrid) {
        const gridHelper = createGridHelper(200, 40);
        gridHelper.position.y = 0.1;
        scene.add(gridHelper);
      }

      // Add axes helper
      if (showAxes) {
        const axesHelper = createAxesHelper(50);
        scene.add(axesHelper);
      }

      console.log('✅ Port environment setup complete!');
      setSceneInfo(
        `Port Environment Loaded: ${3} Docks, ${2} Vessels, ${3} Storage Areas`
      );
    } catch (error) {
      console.error('❌ Error setting up port environment:', error);
      setSceneInfo('Error loading port environment');
    }
  };

  return (
    <div className={`port-environment-3d ${className}`} style={{ width: '100%', height: '100%', position: 'relative' }}>
      <ThreeScene onSceneReady={handleSceneSetup} />
      
      {/* Info overlay */}
      <div
        style={{
          position: 'absolute',
          top: '10px',
          left: '10px',
          background: 'rgba(0, 0, 0, 0.7)',
          color: 'white',
          padding: '10px 15px',
          borderRadius: '5px',
          fontFamily: 'monospace',
          fontSize: '12px',
          pointerEvents: 'none',
        }}
      >
        <div>🚢 {sceneInfo}</div>
        <div style={{ marginTop: '5px', fontSize: '10px', opacity: 0.8 }}>
          Use mouse to rotate • Scroll to zoom • Right-click to pan
        </div>
      </div>

      {/* Legend */}
      <div
        style={{
          position: 'absolute',
          top: '10px',
          right: '10px',
          background: 'rgba(0, 0, 0, 0.7)',
          color: 'white',
          padding: '10px 15px',
          borderRadius: '5px',
          fontFamily: 'sans-serif',
          fontSize: '12px',
          pointerEvents: 'none',
        }}
      >
        <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>Legend</div>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '5px' }}>
          <div style={{ width: '15px', height: '15px', background: '#808080', marginRight: '8px' }}></div>
          Docks
        </div>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '5px' }}>
          <div style={{ width: '15px', height: '15px', background: '#4169e1', marginRight: '8px' }}></div>
          Vessels
        </div>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '5px' }}>
          <div style={{ width: '15px', height: '15px', background: '#cccccc', border: '1px solid #ff0000', marginRight: '8px' }}></div>
          Storage Areas
        </div>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '5px' }}>
          <div style={{ width: '15px', height: '15px', background: '#006994', opacity: 0.7, marginRight: '8px' }}></div>
          Water
        </div>
      </div>
    </div>
  );
};

export default PortEnvironment3D;
