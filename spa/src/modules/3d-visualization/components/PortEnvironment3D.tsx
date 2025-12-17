/**
 * PortEnvironment3D Component
 * Renders a 3D representation of the port environment including water, ground, docks, and vessels
 */

import { useState, useRef, useEffect } from 'react';
import * as THREE from 'three';
import ThreeScene from './ThreeScene';
import TimeSlider from './TimeSlider';
import { TimeProvider } from '../contexts/TimeContext';
import { SceneObjectFactory } from './SceneObjectFactory';
import { audioManager } from '../helpers/AudioManager';
import { Port3DObject, PortElementType } from '../types';
import {
  createGridHelper,
  createAxesHelper,
} from '../helpers/sceneHelpers';

interface PortEnvironment3DProps {
  showGrid?: boolean;
  showAxes?: boolean;
  showTimeSlider?: boolean;
  className?: string;
  onHoverInfoChange?: (info: string) => void;
}

/**
 * PortEnvironment3D - Main component for visualizing the port environment in 3D
 */
const PortEnvironment3D: React.FC<PortEnvironment3DProps> = ({
  showGrid = false, // Grid desativada por padrão
  showAxes = false,
  showTimeSlider = true,
  className = '',
  onHoverInfoChange,
}) => {
  const [sceneInfo, setSceneInfo] = useState<string>('Initializing 3D environment...');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [hoverInfo, setHoverInfo] = useState<string>('Hover sobre doca ou navio para ver detalhes');
  const [selectedInfo, setSelectedInfo] = useState<string>('Click on facilities to select');
  const [hasSelection, setHasSelection] = useState(false);
  const sceneObjectFactoryRef = useRef<SceneObjectFactory | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const deselectCallbackRef = useRef<(() => void) | null>(null);

  // Propagate hover info to parent when it changes
  useEffect(() => {
    if (onHoverInfoChange) {
      onHoverInfoChange(hoverInfo);
    }
  }, [hoverInfo, onHoverInfoChange]);

  const handleSceneSetup = (scene: THREE.Scene, camera: THREE.PerspectiveCamera) => {
    console.log('Setting up port environment...');
    
    try {
      // Adjust camera for optimal view of ocean and ship
      camera.position.set(20, 10, 20);
      camera.lookAt(0, 0, 0);
      console.log('Camera positioned at:', camera.position);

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

      console.log('Port environment setup complete! Ocean and ship will be loaded from GLB models.');
      setSceneInfo('Port Environment: Dynamic vessel management active');
    } catch (error) {
      console.error('Error setting up port environment:', error);
      setSceneInfo('Error loading port environment');
    }
  };

  const handleRefreshData = async () => {
    if (isRefreshing) return;

    setIsRefreshing(true);
    setSceneInfo('Refreshing all scene data...');
    
    // Pause audio during refresh
    audioManager.pauseForRefresh();
    setIsMusicPlaying(false);
    
    try {
      // Use direct scene factory refresh or fallback to scene refresh
      if (sceneObjectFactoryRef.current) {
        await sceneObjectFactoryRef.current.refreshAllSceneData();
      }
      setSceneInfo('Scene data refreshed successfully');
    } catch (error) {
      console.error('Failed to refresh scene data:', error);
      setSceneInfo('Failed to refresh scene data');
    } finally {
      setIsRefreshing(false);
      
      // Resume audio after refresh if it was playing
      setTimeout(() => {
        audioManager.resumeAfterRefresh();
        const status = audioManager.getStatus();
        setIsMusicPlaying(!status.isMuted && status.isPlaying);
      }, 1000);
    }
  };

  const handleToggleMusic = () => {
    try {
      const wasPlaying = audioManager.isPlaying();
      audioManager.toggleBackgroundMusic();
      
      // Get actual state after toggle
      const status = audioManager.getStatus();
      setIsMusicPlaying(!status.isMuted && status.isPlaying);
      
      if (!wasPlaying) {
        setSceneInfo('Background ambience started');
      } else {
        setSceneInfo('Background ambience stopped');
      }
      
      // Reset info message after 2 seconds
      setTimeout(() => {
        setSceneInfo('🚢 Port Environment: Dynamic vessel management active');
      }, 2000);
    } catch (error) {
      console.error('Failed to toggle ambience:', error);
      setSceneInfo('Ambience toggle failed');
    }
  };

  return (
    <TimeProvider initialTime={new Date()}>
      <div className={`port-environment-3d ${className}`} style={{ width: '100%', height: '100%', position: 'relative' }}>
        <ThreeScene 
          onSceneReady={(scene, camera) => {
            handleSceneSetup(scene, camera);
            // Store references
            sceneRef.current = scene;
            if (scene.userData?.sceneObjectFactory) {
              sceneObjectFactoryRef.current = scene.userData.sceneObjectFactory;
            }
          }} 
          onHoverObjectChange={(obj: Port3DObject | null) => {
            if (!obj) {
              const msg = 'Mouse hover object to see details';
              setHoverInfo(msg);
              onHoverInfoChange?.(msg);
              return;
            }

            if (obj.type === PortElementType.VESSEL) {
              const { vesselName, vesselType, eta, etd, captain, owner } = obj.metadata || {};
              const etaStr = eta && (typeof eta === 'string' || typeof eta === 'number' || eta instanceof Date) ? new Date(eta).toLocaleString() : 'N/A';
              const etdStr = etd && (typeof etd === 'string' || typeof etd === 'number' || etd instanceof Date) ? new Date(etd).toLocaleString() : 'N/A';
              const msg = `Vessel: ${vesselName || obj.id} | Type: ${vesselType || 'N/A'} | ETA: ${etaStr} | ETD: ${etdStr} | Captain: ${captain || 'N/A'} | Owner: ${owner || 'N/A'}`;
              setHoverInfo(msg);
              onHoverInfoChange?.(msg);
              return;
            }

            if (obj.type === PortElementType.GROUND) {
              const { numberOfAssignedStorageAreas, numberOfAssignedFixedResources, dockName, dockLocation, dockLength } = obj.metadata || {};
              const msg = `Dock: ${dockName || obj.id} | Assigned Storage Areas: ${numberOfAssignedStorageAreas || 0} | Assigned Fixed Resources: ${numberOfAssignedFixedResources || 0} | Location: ${dockLocation || 'N/A'} | Length: ${dockLength || 'N/A'}`;
              setHoverInfo(msg);
              onHoverInfoChange?.(msg);
              return;
            }

            if (obj.type === PortElementType.STORAGE_AREA) {
              const { storageAreaId, storageType, maxCapacity, currentOccupancy } = obj.metadata || {};
              const msg = `Storage Area: ${storageAreaId || obj.id} | Type: ${storageType || 'N/A'} | Max Capacity: ${maxCapacity ?? 'N/A'} TEU | Current Occupancy: ${currentOccupancy ?? 'N/A'} TEU`;
              setHoverInfo(msg);
              onHoverInfoChange?.(msg);
              return;
            }

            if (obj.type === PortElementType.CARGO) {
              const { cargoType, numberOfContainers, isoCodes, color } = obj.metadata || {};
              const iso = Array.isArray(isoCodes) ? isoCodes.filter(Boolean).map(String) : [];
              const msg = `Cargo: ${cargoType || obj.id} | Containers: ${numberOfContainers ?? 'N/A'}${iso.length ? ` | ISO Codes: ${iso.join(', ')}` : ''}${color ? ` | Color: ${color}` : ''}`;
              setHoverInfo(msg);
              onHoverInfoChange?.(msg);
              return;
            }

            if (obj.type === PortElementType.MOVABLE_RESOURCE) {
              const { resourceType, vesselId } = obj.metadata || {};
              const msg = `Resource: ${resourceType || 'MOVABLE'}${vesselId ? ` | Vessel: ${vesselId}` : ''}`;
              setHoverInfo(msg);
              onHoverInfoChange?.(msg);
              return;
            }

            if (obj.type === PortElementType.FIXED_RESOURCE) {
              const { resourceType, resourceCode, description, status } = obj.metadata || {};
              const msg = `Resource: ${resourceType || 'FIXED'} | Code: ${resourceCode || obj.id} | Status: ${status || 'N/A'}${description ? ` | ${description}` : ''}`;
              setHoverInfo(msg);
              onHoverInfoChange?.(msg);
              return;
            }

            setHoverInfo(obj.id);
            onHoverInfoChange?.(obj.id);
          }}
          onObjectSelected={(obj: Port3DObject | null) => {
            if (!obj) {
              setSelectedInfo('Nenhum objeto selecionado - Clique num objeto para selecionar');
              setHasSelection(false);
              return;
            }

            setHasSelection(true);

            // Generate detailed selection message
            let msg = `🎯 SELECIONADO: `;
            
            if (obj.type === PortElementType.VESSEL) {
              const { vesselName, vesselType, eta, etd } = obj.metadata || {};
              const etaStr = eta ? new Date(eta as any).toLocaleString() : 'N/A';
              const etdStr = etd ? new Date(etd as any).toLocaleString() : 'N/A';
              msg += `Vessel "${vesselName || obj.id}" | Type: ${vesselType || 'N/A'} | ETA: ${etaStr} | ETD: ${etdStr}`;
            } else if (obj.type === PortElementType.GROUND || obj.type === PortElementType.DOCK) {
              const { dockName, dockLocation, numberOfAssignedStorageAreas } = obj.metadata || {};
              msg += `Dock "${dockName || obj.id}" | Location: ${dockLocation || 'N/A'} | Storage Areas: ${numberOfAssignedStorageAreas || 0}`;
            } else if (obj.type === PortElementType.STORAGE_AREA) {
              const { storageAreaId, storageType, maxCapacity } = obj.metadata || {};
              msg += `Storage Area "${storageAreaId || obj.id}" | Type: ${storageType || 'N/A'} | Capacity: ${maxCapacity ?? 'N/A'} TEU`;
            } else if (obj.type === PortElementType.FIXED_RESOURCE) {
              const { resourceType, resourceCode, status } = obj.metadata || {};
              msg += `Resource "${resourceCode || obj.id}" | Type: ${resourceType || 'FIXED'} | Status: ${status || 'N/A'}`;
            } else if (obj.type === PortElementType.MOVABLE_RESOURCE) {
              const { resourceType, vesselId, status } = obj.metadata || {};
              msg += `Movable Resource "${obj.id}" | Type: ${resourceType || 'MOVABLE'}${vesselId ? ` | Vessel: ${vesselId}` : ''}${status ? ` | Status: ${status}` : ''}`;
            } else {
              msg += `${obj.type} "${obj.id}"`;
            }
            
            setSelectedInfo(msg);
            console.log(msg);
          }}
          onDeselectRequest={(callback) => {
            // Store the deselect callback so the button can trigger it
            deselectCallbackRef.current = callback;
          }}
        />
        
        {/* Control Panel */}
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
            
            {/* Music Toggle Button */}
            <button
              onClick={handleToggleMusic}
              style={{
                padding: '8px 16px',
                backgroundColor: isMusicPlaying ? '#28a745' : '#6c757d',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 'bold',
                transition: 'background-color 0.3s',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.backgroundColor = isMusicPlaying ? '#218838' : '#5a6268';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.backgroundColor = isMusicPlaying ? '#28a745' : '#6c757d';
              }}
              title={isMusicPlaying ? 'Stop background ambience' : 'Play background ambience'}
            >
              {isMusicPlaying ? '🔊 Ambience sound ON' : '🔇 Ambience sound OFF'}
            </button>

            {/* Refresh Data Button */}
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
          <div>{sceneInfo}</div>
          {sceneObjectFactoryRef.current && (
            <div style={{ marginTop: '5px', fontSize: '10px', opacity: 0.8 }}>
              {(() => {
                const cacheInfo = sceneObjectFactoryRef.current.getVesselCacheInfo();
                return `Vessels: ${cacheInfo.visible}/${cacheInfo.total} visible - Cache: ${cacheInfo.isValid ? 'Valid' : 'Invalid'}`;
              })()}
            </div>
          )}
          <div style={{ marginTop: '5px', fontSize: '10px', opacity: 0.9 }}>
            {`Passe o rato sobre objetos para ver detalhes`}
          </div>
          <div style={{ marginTop: '5px', fontSize: '10px', opacity: 0.8 }}>
            Rodar: Arrastar mouse | Zoom: Scroll | Pan: Botão direito
          </div>
          <div style={{ marginTop: '5px', fontSize: '10px', opacity: 0.8 }}>
            ✨ Clique em objetos para selecionar | Clique no vazio ou botão para deselecionar
          </div>
        </div>

        {/* Selection Info Panel */}
        <div
          style={{
            position: 'absolute',
            bottom: '180px',
            left: '10px',
            background: hasSelection ? 'rgba(255, 215, 0, 0.9)' : 'rgba(128, 128, 128, 0.7)',
            color: '#000',
            padding: '12px 18px',
            borderRadius: '6px',
            fontFamily: 'monospace',
            fontSize: '13px',
            fontWeight: 'bold',
            pointerEvents: hasSelection ? 'auto' : 'none',
            maxWidth: '600px',
            border: hasSelection ? '2px solid #ffd700' : '2px solid #666',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <div>{selectedInfo}</div>
          {hasSelection && (
            <button
              onClick={() => {
                if (deselectCallbackRef.current) {
                  deselectCallbackRef.current();
                }
              }}
              style={{
                padding: '6px 12px',
                backgroundColor: '#ff4444',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '11px',
                fontWeight: 'bold',
                transition: 'background-color 0.2s',
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.backgroundColor = '#cc0000';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.backgroundColor = '#ff4444';
              }}
            >
              ✖ Deselecionar (ou clique no vazio)
            </button>
          )}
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
            <div style={{ width: '15px', height: '15px', background: '#461912ff', marginRight: '8px' }}></div>
            Vessels
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '5px' }}>
            <div style={{ width: '15px', height: '15px', background: '#a8321dff', border: '1px solid #ff0000', marginRight: '8px' }}></div>
            Storage Areas
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '5px' }}>
            <div style={{ width: '15px', height: '15px', background: '#68e7e7ff', opacity: 0.7, marginRight: '8px' }}></div>
            Water
          </div>
        </div>
      </div>
    </TimeProvider>
  );
};

export default PortEnvironment3D;
