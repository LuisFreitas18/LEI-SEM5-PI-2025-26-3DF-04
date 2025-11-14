/**
 * Port Visualization 3D Page
 * Main page for the 3D visualization module
 * Displays an interactive 3D representation of the port environment
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PortEnvironment3D from '@/modules/3d-visualization/components/PortEnvironment3D';
import './PortVisualization3DPage.css';

const PortVisualization3DPage: React.FC = () => {
  const navigate = useNavigate();
  const [showGrid, setShowGrid] = useState(false);
  const [showAxes, setShowAxes] = useState(false);
  const [showInfoPanel, setShowInfoPanel] = useState(true);

  return (
    <div className="port-visualization-3d-page">
      {/* 3D Visualization Container - Full Screen */}
      <div className="visualization-container">
        <PortEnvironment3D 
          showGrid={showGrid} 
          showAxes={showAxes}
          className="port-3d-view"
        />
        
        {/* Floating Controls - Minimalist */}
        <div className="floating-controls">
          <button 
            className="home-button"
            onClick={() => navigate('/')}
            title="Back to Home"
          >
            ← Home
          </button>
          
          <label className="control-item">
            <input
              type="checkbox"
              checked={showGrid}
              onChange={(e) => setShowGrid(e.target.checked)}
            />
            <span>Grid</span>
          </label>
          
          <label className="control-item">
            <input
              type="checkbox"
              checked={showAxes}
              onChange={(e) => setShowAxes(e.target.checked)}
            />
            <span>Axes</span>
          </label>
        </div>
        
        {/* Floating Toggle Button */}
        <button 
          className="info-panel-toggle"
          onClick={() => setShowInfoPanel(!showInfoPanel)}
          title={showInfoPanel ? "Hide info panel" : "Show info panel"}
        >
          {showInfoPanel ? '▼ Hide Info' : '▲ Show Info'}
        </button>
      </div>

      {/* Information Panel */}
      {showInfoPanel && (
        <div className="info-panel">
          <div className="info-section">
            <h3>📋 About this Visualization</h3>
            <p>
              This 3D view provides an interactive representation of the port environment. 
              You can view docks, vessels, storage areas, and other port infrastructure.
            </p>
          </div>
          
          <div className="info-section">
            <h3>🎮 Controls</h3>
            <ul>
              <li><strong>Rotate:</strong> Left-click and drag</li>
              <li><strong>Zoom:</strong> Mouse wheel or scroll</li>
              <li><strong>Pan:</strong> Right-click and drag</li>
            </ul>
          </div>

          <div className="info-section">
            <h3>🔮 Future Enhancements</h3>
            <ul>
              <li>Real-time data integration from backend API</li>
              <li>Interactive selection and details panel</li>
              <li>Vessel movement animations</li>
              <li>Weather and environmental effects</li>
              <li>Custom camera presets and views</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default PortVisualization3DPage;
