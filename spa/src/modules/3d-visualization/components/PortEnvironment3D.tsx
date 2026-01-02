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
import { useAuth } from '@/contexts/AuthContext';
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
  const [showInfoOverlay, setShowInfoOverlay] = useState(false);
  const [selectedObject, setSelectedObject] = useState<Port3DObject | null>(null);
  const sceneObjectFactoryRef = useRef<SceneObjectFactory | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const deselectCallbackRef = useRef<(() => void) | null>(null);
  const cameraResetCallbackRef = useRef<(() => void) | null>(null);
  const { hasRole } = useAuth();

  // Propagate hover info to parent when it changes
  useEffect(() => {
    if (onHoverInfoChange) {
      onHoverInfoChange(hoverInfo);
    }
  }, [hoverInfo, onHoverInfoChange]);

  // Keyboard event listener for 'i' key to toggle information overlay
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.key === 'i' || event.key === 'I') {
        setShowInfoOverlay(prev => !prev);
        console.log(`ℹ️ Information overlay ${!showInfoOverlay ? 'shown' : 'hidden'}`);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => {
      window.removeEventListener('keydown', handleKeyPress);
    };
  }, [showInfoOverlay]);

  /*
  
  // US 4.2.4 - Periodic data refresh for vessel status updates (every 30 seconds)
  useEffect(() => {
    const AUTO_REFRESH_INTERVAL = 30000; // 30 seconds
    
    const intervalId = setInterval(() => {
      if (!isRefreshing && sceneObjectFactoryRef.current) {
        console.log('🔄 Auto-refreshing vessel status data...');
        sceneObjectFactoryRef.current.refreshAllSceneData()
          .then(() => {
            console.log('✅ Auto-refresh completed');
          })
          .catch((error) => {
            console.error('❌ Auto-refresh failed:', error);
          });
      }
    }, AUTO_REFRESH_INTERVAL);

    return () => {
      clearInterval(intervalId);
    };
  }, [isRefreshing]);

  */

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
              const { vesselName, vesselType, eta, etd, captain, owner, operationalStatus, operationalStatusDescription } = obj.metadata || {};
              const etaStr = eta && (typeof eta === 'string' || typeof eta === 'number' || eta instanceof Date) ? new Date(eta).toLocaleString() : 'N/A';
              const etdStr = etd && (typeof etd === 'string' || typeof etd === 'number' || etd instanceof Date) ? new Date(etd).toLocaleString() : 'N/A';
              // US 4.2.4 - Include operational status in hover tooltip
              const statusMsg = operationalStatus ? ` | 🚦 Status: ${operationalStatusDescription || operationalStatus}` : '';
              const msg = `Vessel: ${vesselName || obj.id} | Type: ${vesselType || 'N/A'}${statusMsg} | ETA: ${etaStr} | ETD: ${etdStr} | Captain: ${captain || 'N/A'} | Owner: ${owner || 'N/A'}`;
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
              setSelectedObject(null);
              return;
            }

            setHasSelection(true);
            setSelectedObject(obj);

            // Generate detailed selection message
            let msg = `🎯 SELECIONADO: `;
            
            if (obj.type === PortElementType.VESSEL) {
              const { vesselName, vesselType, eta, etd, operationalStatusDescription } = obj.metadata || {};
              const etaStr = eta ? new Date(eta as any).toLocaleString() : 'N/A';
              const etdStr = etd ? new Date(etd as any).toLocaleString() : 'N/A';
              const statusMsg = operationalStatusDescription ? ` | Status: ${operationalStatusDescription}` : '';
              msg += `Vessel "${vesselName || obj.id}" | Type: ${vesselType || 'N/A'}${statusMsg} | ETA: ${etaStr} | ETD: ${etdStr}`;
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
              const { resourceCode, description, resourceType, vesselName, status } = obj.metadata || {};
              msg += `${description || 'Movable Resource'} "${resourceCode || obj.id}" | Type: ${resourceType || 'movable'}${vesselName ? ` | Vessel: ${vesselName}` : ''}${status ? ` | Status: ${status}` : ''}`;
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
          onCameraResetRequest={(callback) => {
            // US 4.2.7 - Store the camera reset callback so the button can trigger it
            cameraResetCallbackRef.current = callback;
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

            {/* US 4.2.7 - Reset Camera Button */}
            <button
              onClick={() => {
                if (cameraResetCallbackRef.current) {
                  cameraResetCallbackRef.current();
                }
              }}
              style={{
                padding: '8px 16px',
                backgroundColor: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 'bold',
                transition: 'background-color 0.3s',
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.backgroundColor = '#218838';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.backgroundColor = '#28a745';
              }}
              title="Reset camera to default overview position (or press 'R' key)"
            >
              🎥 Reset Camera (R)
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
          <div style={{ marginTop: '5px', fontSize: '10px', opacity: 0.9, color: '#90EE90' }}>
            🎥 Press 'R' to reset camera to default view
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
            fontSize: '11px',
            pointerEvents: 'none',
            maxWidth: '200px',
          }}
        >
          <div style={{ fontWeight: 'bold', marginBottom: '8px', fontSize: '12px' }}>Legend</div>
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
          
          {/* US 4.2.4 - Vessel Status Colors */}
          <div style={{ marginTop: '12px', paddingTop: '8px', borderTop: '1px solid #555' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '6px', fontSize: '11px' }}>🚦 Vessel Status</div>
            <div style={{ fontSize: '9px', color: '#aaa', marginBottom: '8px', fontStyle: 'italic' }}>
              ↕️ Animated arrow above each vessel
            </div>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#00ff00', marginRight: '6px', boxShadow: '0 0 4px #00ff00' }}></div>
              <span style={{ fontSize: '10px' }}>Loading</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ff6600', marginRight: '6px', boxShadow: '0 0 4px #ff6600' }}></div>
              <span style={{ fontSize: '10px' }}>Unloading</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#00ffff', marginRight: '6px', boxShadow: '0 0 4px #00ffff' }}></div>
              <span style={{ fontSize: '10px' }}>Both Ops</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ffff00', marginRight: '6px', boxShadow: '0 0 4px #ffff00' }}></div>
              <span style={{ fontSize: '10px' }}>Waiting</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#0099ff', marginRight: '6px', boxShadow: '0 0 4px #0099ff' }}></div>
              <span style={{ fontSize: '10px' }}>Approved</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#aaaaaa', marginRight: '6px' }}></div>
              <span style={{ fontSize: '10px' }}>Pending</span>
            </div>
          </div>
        </div>

        {/* Information Overlay (US 4.2.3) - Toggled with 'i' key */}
        {showInfoOverlay && selectedObject && (
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              background: 'rgba(0, 0, 0, 0.92)',
              color: '#fff',
              padding: '24px 32px',
              borderRadius: '12px',
              fontFamily: 'Arial, sans-serif',
              fontSize: '14px',
              minWidth: '400px',
              maxWidth: '600px',
              border: '3px solid #00aaff',
              boxShadow: '0 8px 24px rgba(0, 170, 255, 0.4)',
              pointerEvents: 'none', // Don't block camera interaction
              zIndex: 2000,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ margin: 0, fontSize: '20px', color: '#00aaff' }}>
                📋 Element Information
              </h2>
              <span style={{ fontSize: '11px', color: '#aaa', fontStyle: 'italic' }}>
                Press 'i' to close
              </span>
            </div>
            
            <div style={{ borderTop: '1px solid #444', paddingTop: '16px' }}>
              {/* General data - always displayed */}
              <div style={{ marginBottom: '12px' }}>
                <div style={{ color: '#00aaff', fontWeight: 'bold', fontSize: '12px', marginBottom: '4px' }}>
                  GENERAL INFORMATION
                </div>
                <div style={{ paddingLeft: '12px' }}>
                  <div style={{ marginBottom: '6px' }}>
                    <strong>Name:</strong> {String(selectedObject.metadata?.vesselName || selectedObject.metadata?.dockName || selectedObject.metadata?.storageAreaId || selectedObject.metadata?.resourceCode || selectedObject.id)}
                  </div>
                  <div style={{ marginBottom: '6px' }}>
                    <strong>Type:</strong> {String(selectedObject.type)}
                  </div>
                  {selectedObject.type === PortElementType.VESSEL && (
                    <>
                      <div style={{ marginBottom: '6px' }}>
                        <strong>Vessel Type:</strong> {String(selectedObject.metadata?.vesselType || 'N/A')}
                      </div>
                      {/* US 4.2.4 - Display operational status */}
                      {selectedObject.metadata?.operationalStatusDescription && (
                        <div style={{ marginBottom: '6px', padding: '8px', backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: '4px', border: `2px solid ${String(selectedObject.metadata.operationalStatusColor || '#fff')}` }}>
                          <strong>🚦 Operational Status:</strong> <span style={{ color: String(selectedObject.metadata.operationalStatusColor || '#fff'), fontWeight: 'bold' }}>{String(selectedObject.metadata.operationalStatusDescription)}</span>
                        </div>
                      )}
                    </>
                  )}
                  {selectedObject.type === PortElementType.DOCK && selectedObject.metadata?.dockLocation ? (
                    <div style={{ marginBottom: '6px' }}>
                      <strong>Location:</strong> {String(selectedObject.metadata.dockLocation)}
                    </div>
                  ) : null}
                  {selectedObject.type === PortElementType.STORAGE_AREA && (
                    <>
                      <div style={{ marginBottom: '6px' }}>
                        <strong>Storage Type:</strong> {String(selectedObject.metadata?.storageType || 'N/A')}
                      </div>
                      <div style={{ marginBottom: '6px' }}>
                        <strong>Max Capacity:</strong> {String(selectedObject.metadata?.maxCapacity ?? 'N/A')} TEU
                      </div>
                    </>
                  )}
                  {selectedObject.type === PortElementType.FIXED_RESOURCE && selectedObject.metadata?.resourceType ? (
                    <div style={{ marginBottom: '6px' }}>
                      <strong>Resource Type:</strong> {String(selectedObject.metadata.resourceType)}
                    </div>
                  ) : null}
                  {selectedObject.type === PortElementType.MOVABLE_RESOURCE && (
                    <>
                      {selectedObject.metadata?.description && (
                        <div style={{ marginBottom: '6px' }}>
                          <strong>Description:</strong> {String(selectedObject.metadata.description)}
                        </div>
                      )}
                      {selectedObject.metadata?.resourceType && (
                        <div style={{ marginBottom: '6px' }}>
                          <strong>Resource Type:</strong> {String(selectedObject.metadata.resourceType)}
                        </div>
                      )}
                      {selectedObject.metadata?.status && (
                        <div style={{ marginBottom: '6px' }}>
                          <strong>Status:</strong> {String(selectedObject.metadata.status)}
                        </div>
                      )}
                      {selectedObject.metadata?.vesselName && (
                        <div style={{ marginBottom: '6px' }}>
                          <strong>Currently Assigned to:</strong> {String(selectedObject.metadata.vesselName)}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Restricted information - only for Port Authorities or Logistic Operators */}
              {(hasRole('PortAuthorityOfficer') || hasRole('LogisticOperator') || hasRole('Administrator')) && (
                <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #444' }}>
                  <div style={{ color: '#ffa500', fontWeight: 'bold', fontSize: '12px', marginBottom: '4px' }}>
                    🔒 RESTRICTED INFORMATION (Port Authority Access)
                  </div>
                  <div style={{ paddingLeft: '12px' }}>
                    {selectedObject.type === PortElementType.VESSEL ? (
                      <>
                        {selectedObject.metadata?.eta && (
                          <div style={{ marginBottom: '6px' }}>
                            <strong>ETA (Estimated Time of Arrival):</strong>{' '}
                            {String(new Date(selectedObject.metadata.eta as any).toLocaleString())}
                          </div>
                        )}
                        {selectedObject.metadata?.etd && (
                          <div style={{ marginBottom: '6px' }}>
                            <strong>ETD (Estimated Time of Departure):</strong>{' '}
                            {String(new Date(selectedObject.metadata.etd as any).toLocaleString())}
                          </div>
                        )}
                        {selectedObject.metadata?.ongoingOperations && (
                          <div style={{ marginBottom: '6px' }}>
                            <strong>Ongoing Operations:</strong>{' '}
                            {Array.isArray(selectedObject.metadata.ongoingOperations)
                              ? (selectedObject.metadata.ongoingOperations as any[]).join(', ')
                              : String(selectedObject.metadata.ongoingOperations)}
                          </div>
                        )}
                      </>
                    ) : null}
                    
                    {(selectedObject.type === PortElementType.DOCK || selectedObject.type === PortElementType.STORAGE_AREA) && selectedObject.metadata?.facilityStatus ? (
                      <div style={{ marginBottom: '6px' }}>
                        <strong>Facility Status:</strong> {String(selectedObject.metadata.facilityStatus)}
                      </div>
                    ) : null}
                    
                    {(selectedObject.type === PortElementType.FIXED_RESOURCE || selectedObject.type === PortElementType.MOVABLE_RESOURCE) && selectedObject.metadata?.status ? (
                      <div style={{ marginBottom: '6px' }}>
                        <strong>Status:</strong> {String(selectedObject.metadata.status)}
                      </div>
                    ) : null}

                    {selectedObject.type === PortElementType.MOVABLE_RESOURCE && (
                      <>
                        {selectedObject.metadata?.vesselId && (
                          <div style={{ marginBottom: '6px' }}>
                            <strong>Assigned to Vessel:</strong> {String(selectedObject.metadata.vesselName || selectedObject.metadata.vesselId)}
                          </div>
                        )}
                        {selectedObject.metadata?.currentLocation && (
                          <div style={{ marginBottom: '6px' }}>
                            <strong>Current Location:</strong> {String(selectedObject.metadata.currentLocation)}
                          </div>
                        )}
                        {selectedObject.metadata?.operationalState && (
                          <div style={{ marginBottom: '6px' }}>
                            <strong>Operational State:</strong> {String(selectedObject.metadata.operationalState)}
                          </div>
                        )}
                        {selectedObject.metadata?.assignedTask && (
                          <div style={{ marginBottom: '6px' }}>
                            <strong>Assigned Task:</strong> {String(selectedObject.metadata.assignedTask)}
                          </div>
                        )}
                      </>
                    )}

                    {selectedObject.type === PortElementType.DOCK && selectedObject.metadata?.ongoingOperations ? (
                      <div style={{ marginBottom: '6px' }}>
                        <strong>Ongoing Operations:</strong>{' '}
                        {Array.isArray(selectedObject.metadata.ongoingOperations)
                          ? (selectedObject.metadata.ongoingOperations as any[]).join(', ')
                          : String(selectedObject.metadata.ongoingOperations)}
                      </div>
                    ) : null}
                    
                    {selectedObject.type === PortElementType.STORAGE_AREA && selectedObject.metadata?.currentOccupancy !== undefined && (
                      <div style={{ marginBottom: '6px' }}>
                        <strong>Current Occupancy:</strong> {String(selectedObject.metadata.currentOccupancy)} / {String(selectedObject.metadata?.maxCapacity ?? 'N/A')} TEU
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Hint for users without restricted access */}
              {!hasRole('PortAuthorityOfficer') && !hasRole('LogisticOperator') && !hasRole('Administrator') && (
                <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #444', fontSize: '11px', color: '#888', fontStyle: 'italic' }}>
                  ℹ️ Additional operational details are available to Port Authority Officers and Logistic Operators.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Hint to show overlay */}
        {hasSelection && !showInfoOverlay && (
          <div
            style={{
              position: 'absolute',
              bottom: '140px',
              left: '10px',
              background: 'rgba(0, 170, 255, 0.85)',
              color: '#fff',
              padding: '8px 12px',
              borderRadius: '6px',
              fontFamily: 'monospace',
              fontSize: '11px',
              fontWeight: 'bold',
              pointerEvents: 'none',
              border: '2px solid #00aaff',
              animation: 'pulse 2s infinite',
            }}
          >
            💡 Press 'i' to view detailed information
          </div>
        )}
      </div>
    </TimeProvider>
  );
};

export default PortEnvironment3D;
