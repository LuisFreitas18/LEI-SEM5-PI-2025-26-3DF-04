import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import {
  simulateRebalancing,
  applyRebalancing,
  RebalancingResult,
  DockAssignment,
  RebalancingMetrics,
} from '@/services/api/rebalancingService';
import './DockRebalancingPage.css';

const DockRebalancingPage = () => {
  const { getAccessToken, user } = useAuth();

  // State
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [considerCranes, setConsiderCranes] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<RebalancingResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [applyDialogOpen, setApplyDialogOpen] = useState<boolean>(false);
  const [applying, setApplying] = useState<boolean>(false);

  /**
   * Handle simulate rebalancing
   */
  const handleSimulate = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const token = await getAccessToken();
      if (!token) {
        throw new Error('Authentication required');
      }
      
      // Parse date and validate
      const date = new Date(selectedDate + 'T00:00:00'); // Add time to ensure proper parsing
      
      if (isNaN(date.getTime())) {
        throw new Error('Invalid date selected');
      }

      const simulationResult = await simulateRebalancing(
        { date, considerCraneAvailability: considerCranes },
        token
      );

      setResult(simulationResult);
    } catch (err: any) {
      setError(err.message || 'Failed to simulate rebalancing');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle apply rebalancing
   */
  const handleApply = async () => {
    const officerId = user?.profile?.preferred_username || user?.profile?.email || user?.profile?.name;
    if (!result || !officerId) {
      return;
    }

    setApplying(true);

    try {
      const token = await getAccessToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const applyResult = await applyRebalancing(
        {
          date: result.date,
          reassignments: result.reassignments,
          officerId,
        },
        token
      );

      if (applyResult.success) {
        alert(
          `✅ ${applyResult.message}\n${applyResult.reassignmentsApplied} vessel(s) reassigned.`
        );
        setApplyDialogOpen(false);
        setResult(null); // Clear result to force re-simulation
      } else {
        alert(`❌ ${applyResult.message}`);
      }
    } catch (err: any) {
      alert(`❌ Error: ${err.message}`);
    } finally {
      setApplying(false);
    }
  };

  /**
   * Render metrics card
   */
  const renderMetricsCard = (
    title: string,
    metrics: RebalancingMetrics | undefined
  ) => {
    if (!metrics) return null;

    return (
      <div className="metrics-card">
        <h3>📊 {title}</h3>
        <div className="metrics-grid">
          <div className="metric-item">
            <span className="metric-label">Total Vessels</span>
            <span className="metric-value">{metrics.totalVessels}</span>
          </div>
          <div className="metric-item">
            <span className="metric-label">Total Delay</span>
            <span className="metric-value">{metrics.totalDelay.toFixed(1)}h</span>
          </div>
          <div className="metric-item">
            <span className="metric-label">Average Delay</span>
            <span className="metric-value">{metrics.averageDelay.toFixed(1)}h</span>
          </div>
          <div className="metric-item">
            <span className="metric-label">Max Delay</span>
            <span className="metric-value">{metrics.maxDelay.toFixed(1)}h</span>
          </div>
          <div className="metric-item">
            <span className="metric-label">Utilization Variance</span>
            <span className="metric-value">{metrics.utilizationVariance.toFixed(3)}</span>
          </div>
          <div className="metric-item">
            <span className="metric-label">Overloaded Docks</span>
            <span className={`metric-value ${metrics.overloadedDocks > 0 ? 'error' : 'success'}`}>
              {metrics.overloadedDocks}
            </span>
          </div>
        </div>
      </div>
    );
  };

  /**
   * Render dock assignments table
   */
  const renderDockAssignments = (assignments: DockAssignment[] | undefined, title: string) => {
    if (!assignments || assignments.length === 0) return null;

    return (
      <div className="assignments-section">
        <h3>{title}</h3>
        <table className="assignments-table">
          <thead>
            <tr>
              <th>Dock</th>
              <th>Capacity</th>
              <th>Cranes</th>
              <th>Assigned</th>
              <th>Utilization</th>
              <th>Expected Delay</th>
            </tr>
          </thead>
          <tbody>
            {assignments.map((assignment) => (
              <tr key={assignment.dockId}>
                <td>{assignment.dockName}</td>
                <td className="center">{assignment.capacity}</td>
                <td className="center">{assignment.craneCount}</td>
                <td className="center">
                  <span className={assignment.assignedVessels.length > assignment.capacity ? 'badge error' : 'badge'}>
                    {assignment.assignedVessels.length}
                  </span>
                </td>
                <td className="center">
                  <span className={assignment.utilization > 1 ? 'badge error' : 'badge'}>
                    {(assignment.utilization * 100).toFixed(0)}%
                  </span>
                </td>
                <td className="right">{assignment.expectedDelay.toFixed(1)}h</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  /**
   * Render reassignments table
   */
  const renderReassignments = () => {
    if (!result || !result.reassignments || result.reassignments.length === 0) {
      return null;
    }

    return (
      <div className="reassignments-section">
        <h3>🔄 Proposed Reassignments ({result.reassignments.length})</h3>
        <table className="reassignments-table">
          <thead>
            <tr>
              <th>Vessel</th>
              <th>Vessel IMO</th>
              <th>From Dock</th>
              <th>→</th>
              <th>To Dock</th>
            </tr>
          </thead>
          <tbody>
            {result.reassignments.map((reassignment: any, index: number) => {
              // Find vessel info from assignments
              const findVesselInfo = () => {
                const allAssignments = [...(result.currentAssignments || []), ...(result.proposedAssignments || [])];
                for (const assignment of allAssignments) {
                  const vessel = assignment.assignedVessels?.find(v => v.vesselVisitId === reassignment.vesselVisitId);
                  if (vessel) {
                    return {
                      imo: vessel.vesselIMO || 'N/A',
                      name: vessel.vesselName || 'Unknown'
                    };
                  }
                }
                return { imo: 'N/A', name: 'Unknown' };
              };
              
              // Find dock names from assignments
              const findDockName = (dockId: string) => {
                const allAssignments = [...(result.currentAssignments || []), ...(result.proposedAssignments || [])];
                const dock = allAssignments.find(a => a.dockId === dockId);
                return dock?.dockName || dockId;
              };
              
              const vesselInfo = findVesselInfo();
              
              return (
                <tr key={index}>
                  <td><strong>{vesselInfo.name}</strong></td>
                  <td>{vesselInfo.imo}</td>
                  <td><span className="badge">{findDockName(reassignment.originalDockId)}</span></td>
                  <td className="center">→</td>
                  <td><span className="badge primary">{findDockName(reassignment.newDockId)}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  /**
   * Render improvement summary
   */
  const renderImprovement = () => {
    if (!result || !result.improvement) return null;

    const { improvement } = result;

    return (
      <div className={`improvement-card ${improvement.isWorthwhile ? 'success' : 'warning'}`}>
        <h3>📈 Performance Improvement</h3>
        <div className="improvement-grid">
          <div className="improvement-item">
            <span className="improvement-label">Delay Reduction</span>
            <span className="improvement-value">
              {improvement.delayReduction > 0 ? '-' : ''}
              {Math.abs(improvement.delayReduction).toFixed(1)}h
            </span>
            <span className="improvement-percentage">
              ({improvement.delayReductionPercentage.toFixed(1)}%)
            </span>
          </div>
          <div className="improvement-item">
            <span className="improvement-label">Utilization Balance</span>
            <span className="improvement-value">
              {improvement.utilizationBalance > 0 ? '+' : ''}
              {improvement.utilizationBalance.toFixed(3)}
            </span>
          </div>
          <div className="improvement-item">
            <span className="improvement-label">Overload Reduction</span>
            <span className="improvement-value">{improvement.overloadReduction}</span>
          </div>
          <div className="improvement-item">
            <span className="improvement-label">Worthwhile</span>
            <span className="improvement-value">
              {improvement.isWorthwhile ? '✅ Yes' : '❌ No'}
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="dock-rebalancing-page">
      {/* Header */}
      <div className="page-header">
        <h1>⚖️ Dock Rebalancing</h1>
        <p>Optimize vessel distribution across docks to minimize delays and balance utilization</p>
      </div>

      {/* Controls */}
      <div className="controls-section">
        <div className="control-group">
          <label>Date:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e: any) => setSelectedDate(e.target.value)}
          />
        </div>

        <div className="control-group">
          <label>
            <input
              type="checkbox"
              checked={considerCranes}
              onChange={(e: any) => setConsiderCranes(e.target.checked)}
            />
            Consider Crane Availability
          </label>
        </div>

        <button
          className="btn btn-primary"
          onClick={handleSimulate}
          disabled={loading}
        >
          {loading ? '⏳ Simulating...' : '🔄 Simulate Rebalancing'}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="alert alert-error">
          ❌ {error}
        </div>
      )}

      {/* Results */}
      {result && (
        <>
          {/* Status Alert */}
          <div className={`alert ${result.needsRebalancing ? 'alert-info' : 'alert-success'}`}>
            <span>{result.reason}</span>
            {result.needsRebalancing && (
              <button
                className="btn btn-small"
                onClick={() => setApplyDialogOpen(true)}
              >
                ✅ Apply
              </button>
            )}
          </div>

          {/* Metrics Comparison */}
          <div className="metrics-section">
            {renderMetricsCard('Current Metrics', result.currentMetrics)}
            {renderMetricsCard('Proposed Metrics', result.proposedMetrics)}
          </div>

          {/* Improvement */}
          {renderImprovement()}

          {/* Reassignments */}
          {renderReassignments()}

          {/* Dock Assignments */}
          <div className="assignments-comparison">
            {renderDockAssignments(result.currentAssignments, 'Current Assignments')}
            {renderDockAssignments(result.proposedAssignments, 'Proposed Assignments')}
          </div>
        </>
      )}

      {/* Apply Confirmation Dialog */}
      {applyDialogOpen && (
        <div className="modal-overlay" onClick={() => !applying && setApplyDialogOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Confirm Rebalancing</h2>
            <p>Are you sure you want to apply the proposed dock reassignments?</p>
            {result && (
              <p><strong>{result.reassignments.length}</strong> vessel(s) will be reassigned.</p>
            )}
            <div className="modal-actions">
              <button
                className="btn btn-secondary"
                onClick={() => setApplyDialogOpen(false)}
                disabled={applying}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleApply}
                disabled={applying}
              >
                {applying ? '⏳ Applying...' : '✅ Confirm & Apply'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DockRebalancingPage;
