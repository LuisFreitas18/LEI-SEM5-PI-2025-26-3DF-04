/**
 * PortEnvironment3D Component
 * Renders a 3D representation of the port environment including water, ground, docks, and vessels
 */

import { useState } from 'react';
import * as THREE from 'three';
import ThreeScene from './ThreeScene';
import TimeSlider from './TimeSlider';
import { TimeProvider } from '../contexts/TimeContext';
import {
  createGridHelper,
  createAxesHelper,
} from '../utils/sceneHelpers';

interface PortEnvironment3DProps {
  showGrid?: boolean;
  showAxes?: boolean;
  showTimeSlider?: boolean;
  className?: string;
}

/**
 * PortEnvironment3D - Main component for visualizing the port environment in 3D
 */
const PortEnvironment3D: React.FC<PortEnvironment3DProps> = ({
  showGrid = false, // Grid desativada por padrão
  showAxes = false,
  showTimeSlider = true,
  className = '',
}) => {
  const [sceneInfo, setSceneInfo] = useState<string>('Initializing 3D environment...');

  const handleSceneSetup = (scene: THREE.Scene, camera: THREE.PerspectiveCamera) => {
    console.log('🌊 Setting up port environment...');
    
    try {
      // Adjust camera for optimal view of ocean and ship
      camera.position.set(20, 10, 20);
      camera.lookAt(0, 0, 0);
      console.log('📸 Camera positioned at:', camera.position);

      // Add grid helper if needed
      if (showGrid) {
        const gridHelper = createGridHelper(200, 40);
        gridHelper.position.y = 0.1;
        scene.add(gridHelper);
      }

      // Add axes helper if needed
      if (showAxes) {
        const axesHelper = createAxesHelper(50);
        scene.add(axesHelper);
      }

      console.log('✅ Port environment setup complete! Ocean and ship will be loaded from GLB models.');
      setSceneInfo('Port Environment: Ocean and Cargo Ship Models Loading...');
    } catch (error) {
      console.error('❌ Error setting up port environment:', error);
      setSceneInfo('Error loading port environment');
    }
  };

  return (
    <TimeProvider initialTime={new Date()}>
      <div className={`port-environment-3d ${className}`} style={{ width: '100%', height: '100%', position: 'relative' }}>
        <ThreeScene onSceneReady={handleSceneSetup} />
        
        {/* Time Slider */}
        {showTimeSlider && (
          <div
            style={{
              position: 'absolute',
              bottom: '20px',
              right: '20px',
              zIndex: 1000,
            }}
          >
            <TimeSlider />
          </div>
        )}
        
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
    </TimeProvider>
  );
};

export default PortEnvironment3D;
