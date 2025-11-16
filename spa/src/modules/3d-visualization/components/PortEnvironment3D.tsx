/**
 * PortEnvironment3D Component
 * Renders a 3D representation of the port environment including water, ground, docks, and vessels
 */

import { useState, useRef } from 'react';
import * as THREE from 'three';
import ThreeScene from './ThreeScene';
import TimeSlider from './TimeSlider';
import { TimeProvider } from '../contexts/TimeContext';
import { SceneObjectFactory } from './SceneObjectFactory';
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
  const [isRefreshing, setIsRefreshing] = useState(false);
  const sceneObjectFactoryRef = useRef<SceneObjectFactory | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);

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
      setSceneInfo('Port Environment: Dynamic vessel management active');
    } catch (error) {
      console.error('❌ Error setting up port environment:', error);
      setSceneInfo('Error loading port environment');
    }
  };

  const handleRefreshData = async () => {
    if (isRefreshing) return;

    setIsRefreshing(true);
    setSceneInfo('🔄 Refreshing all scene data...');
    
    try {
      // Use direct scene factory refresh or fallback to scene refresh
      if (sceneObjectFactoryRef.current) {
        await sceneObjectFactoryRef.current.refreshAllSceneData();
      }
      setSceneInfo('✅ Scene data refreshed successfully');
    } catch (error) {
      console.error('❌ Failed to refresh scene data:', error);
      setSceneInfo('❌ Failed to refresh scene data');
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <TimeProvider initialTime={new Date()}>
      <div className={`port-environment-3d ${className}`} style={{ width: '100%', height: '100%', position: 'relative' }}>
        <ThreeScene 
          onSceneReady={(scene, camera, renderer, objectManager) => {
            handleSceneSetup(scene, camera);
            // Store references
            sceneRef.current = scene;
            if (scene.userData?.sceneObjectFactory) {
              sceneObjectFactoryRef.current = scene.userData.sceneObjectFactory;
            }
          }} 
        />
        
        {/* Time Slider */}
        {showTimeSlider && (
          <div
            style={{
              position: 'absolute',
              bottom: '20px',
              right: '20px',
              zIndex: 1000,
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <TimeSlider />
            <button
              onClick={handleRefreshData}
              disabled={isRefreshing}
              style={{
                padding: '8px 16px',
                backgroundColor: isRefreshing ? '#666' : '#007acc',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: isRefreshing ? 'not-allowed' : 'pointer',
                fontSize: '12px',
                fontWeight: 'bold',
                transition: 'background-color 0.3s',
              }}
              onMouseOver={(e) => {
                if (!isRefreshing) {
                  e.currentTarget.style.backgroundColor = '#005a9e';
                }
              }}
              onMouseOut={(e) => {
                if (!isRefreshing) {
                  e.currentTarget.style.backgroundColor = '#007acc';
                }
              }}
            >
              {isRefreshing ? '🔄 Refreshing...' : '🔄 Refresh Data'}
            </button>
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
          {sceneObjectFactoryRef.current && (
            <div style={{ marginTop: '5px', fontSize: '10px', opacity: 0.8 }}>
              {(() => {
                const cacheInfo = sceneObjectFactoryRef.current.getVesselCacheInfo();
                return `Vessels: ${cacheInfo.visible}/${cacheInfo.total} visible • Cache: ${cacheInfo.isValid ? 'Valid' : 'Invalid'}`;
              })()}
            </div>
          )}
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
