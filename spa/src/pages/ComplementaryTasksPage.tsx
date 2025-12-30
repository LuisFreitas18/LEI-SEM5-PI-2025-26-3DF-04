/**
 * US 4.1.15 - Complementary Tasks Management Page
 * Manage complementary tasks performed during vessel visits
 * (e.g., maintenance, inspections, refueling, safety checks)
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import complementaryTaskService, {
  ComplementaryTask,
  CreateComplementaryTaskDto,
  UpdateComplementaryTaskDto,
  ComplementaryTaskFilters,
} from '@/services/api/complementaryTaskService';
import vesselVisitExecutionService from '@/services/api/vesselVisitExecutionService';
import './ComplementaryTasksPage.css';

const ComplementaryTasksPage: React.FC = () => {
  const { hasRole } = useAuth();
  const isPortOperationsSupervisor = hasRole('PortOperationsSupervisor');
  const isLogisticsOperator = hasRole('LogisticsOperator');
  const isAdmin = hasRole('Administrator');

  // Authorization check
  if (!isPortOperationsSupervisor && !isLogisticsOperator && !isAdmin) {
    return (
      <div className="access-denied">
        <h1>🚫 Access Denied</h1>
        <p>Only Port Operations Supervisors, Logistics Operators and Administrators can access this page.</p>
      </div>
    );
  }

  // State
  const [tasks, setTasks] = useState<ComplementaryTask[]>([]);
  const [ongoingImpactingTasks, setOngoingImpactingTasks] = useState<ComplementaryTask[]>([]);
  const [vesselVisitExecutions, setVesselVisitExecutions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<ComplementaryTask | null>(null);
  const [selectedTask, setSelectedTask] = useState<ComplementaryTask | null>(null);

  // Filter state
  const [filters, setFilters] = useState<ComplementaryTaskFilters>({});

  // Form state
  const [formData, setFormData] = useState<CreateComplementaryTaskDto>({
    vesselVisitExecutionId: '',
    category: 'Maintenance',
    description: '',
    responsibleTeam: '',
    startTime: new Date().toISOString().slice(0, 16),
    suspendCargoOperations: false,
    notes: '',
  });

  // Load data on mount
  useEffect(() => {
    loadTasks();
    loadOngoingImpactingTasks();
    loadVesselVisitExecutions();
  }, []);

  const loadTasks = async (applyFilters = false) => {
    try {
      setLoading(true);
      setError(null);
      const data = await complementaryTaskService.getAllTasks(applyFilters ? filters : undefined);
      setTasks(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load tasks');
      console.error('Error loading tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadOngoingImpactingTasks = async () => {
    try {
      const data = await complementaryTaskService.getOngoingImpactingTasks();
      setOngoingImpactingTasks(data);
    } catch (err: any) {
      console.error('Error loading ongoing tasks:', err);
    }
  };

  const loadVesselVisitExecutions = async () => {
    try {
      const data = await vesselVisitExecutionService.searchExecutions({});
      setVesselVisitExecutions(data);
    } catch (err: any) {
      console.error('Error loading vessel visit executions:', err);
    }
  };

  const handleSearch = () => {
    loadTasks(true);
  };

  const handleClearFilters = () => {
    setFilters({});
    loadTasks(false);
  };

  const handleCreate = () => {
    setEditingTask(null);
    setFormData({
      vesselVisitExecutionId: '',
      category: 'Maintenance',
      description: '',
      responsibleTeam: '',
      startTime: new Date().toISOString().slice(0, 16),
      suspendCargoOperations: false,
      notes: '',
    });
    setShowForm(true);
  };

  const handleEdit = (task: ComplementaryTask) => {
    setEditingTask(task);
    setFormData({
      vesselVisitExecutionId: task.vesselVisitExecutionId,
      category: task.category,
      description: task.description,
      responsibleTeam: task.responsibleTeam,
      startTime: new Date(task.startTime).toISOString().slice(0, 16),
      endTime: task.endTime ? new Date(task.endTime).toISOString().slice(0, 16) : undefined,
      suspendCargoOperations: task.suspendCargoOperations,
      notes: task.notes,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    try {
      if (editingTask) {
        // Update
        const updateDto: UpdateComplementaryTaskDto = {
          category: formData.category,
          description: formData.description,
          responsibleTeam: formData.responsibleTeam,
          startTime: formData.startTime,
          endTime: formData.endTime,
          suspendCargoOperations: formData.suspendCargoOperations,
          notes: formData.notes,
        };
        await complementaryTaskService.updateTask(editingTask.id, updateDto);
        setSuccessMessage('Task updated successfully!');
      } else {
        // Create
        await complementaryTaskService.createTask(formData);
        setSuccessMessage('Task created successfully!');
      }

      setShowForm(false);
      loadTasks();
      loadOngoingImpactingTasks();
    } catch (err: any) {
      setError(err.message || 'Failed to save task');
    }
  };

  const handleComplete = async (task: ComplementaryTask) => {
    if (!confirm('Mark this task as completed?')) return;

    try {
      setError(null);
      await complementaryTaskService.completeTask(task.id);
      setSuccessMessage('Task completed successfully!');
      loadTasks();
      loadOngoingImpactingTasks();
    } catch (err: any) {
      setError(err.message || 'Failed to complete task');
    }
  };

  const handleCancel = async (task: ComplementaryTask) => {
    if (!confirm('Are you sure you want to cancel this task?')) return;

    try {
      setError(null);
      await complementaryTaskService.cancelTask(task.id);
      setSuccessMessage('Task cancelled successfully!');
      loadTasks();
      loadOngoingImpactingTasks();
    } catch (err: any) {
      setError(err.message || 'Failed to cancel task');
    }
  };

  const handleDelete = async (task: ComplementaryTask) => {
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
      setError(null);
      await complementaryTaskService.deleteTask(task.id);
      setSuccessMessage('Task deleted successfully!');
      loadTasks();
      loadOngoingImpactingTasks();
    } catch (err: any) {
      setError(err.message || 'Failed to delete task');
    }
  };

  const formatDateTime = (date?: string) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleString();
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'Ongoing': return 'badge-warning';
      case 'Completed': return 'badge-success';
      case 'Cancelled': return 'badge-danger';
      default: return 'badge-secondary';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Maintenance': return '🔧';
      case 'Inspection': return '🔍';
      case 'Safety': return '⚠️';
      case 'Refueling': return '⛽';
      case 'Cleaning': return '🧹';
      case 'Repair': return '🛠️';
      case 'Regulatory': return '📋';
      default: return '📦';
    }
  };

  return (
    <div className="complementary-tasks-page">
      <div className="page-header">
        <h1>🏗️ Complementary Tasks Management</h1>
        <p>Record and manage non-cargo activities during vessel visits</p>
      </div>

      {/* Success/Error Messages */}
      {successMessage && (
        <div className="alert alert-success">
          ✅ {successMessage}
          <button onClick={() => setSuccessMessage(null)}>✖️</button>
        </div>
      )}
      {error && (
        <div className="alert alert-error">
          ⚠️ {error}
          <button onClick={() => setError(null)}>✖️</button>
        </div>
      )}

      {/* Ongoing Impacting Tasks Alert */}
      {ongoingImpactingTasks.length > 0 && (
        <div className="alert alert-warning">
          <strong>⚠️ {ongoingImpactingTasks.length} Ongoing Task(s) Currently Impacting Cargo Operations</strong>
          <ul>
            {ongoingImpactingTasks.map((task) => (
              <li key={task.id}>
                {getCategoryIcon(task.category)} <strong>{task.category}</strong> - {task.description}
                <small> (Started: {formatDateTime(task.startTime)})</small>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Filters Section */}
      <div className="filters-section">
        <h2>Search Filters</h2>
        <div className="filters-grid">
          <div className="filter-group">
            <label>Vessel Visit Execution</label>
            <select
              value={filters.vesselVisitExecutionId || ''}
              onChange={(e) => setFilters({ ...filters, vesselVisitExecutionId: e.target.value })}
            >
              <option value="">All Vessel Visits</option>
              {vesselVisitExecutions.map((vve) => (
                <option key={vve.id} value={vve.id}>
                  {vve.vesselName || vve.vesselId || 'Unknown'} - {String(vve.vesselVisitId || vve.visitId || vve.id)}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Status</label>
            <select
              value={filters.status || ''}
              onChange={(e) => setFilters({ ...filters, status: e.target.value as any })}
            >
              <option value="">All Statuses</option>
              <option value="Ongoing">Ongoing</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Category</label>
            <select
              value={filters.category || ''}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            >
              <option value="">All Categories</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Inspection">Inspection</option>
              <option value="Safety">Safety</option>
              <option value="Refueling">Refueling</option>
              <option value="Cleaning">Cleaning</option>
              <option value="Repair">Repair</option>
              <option value="Regulatory">Regulatory</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Start Date</label>
            <input
              type="date"
              value={filters.startDate ? new Date(filters.startDate).toISOString().split('T')[0] : ''}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
            />
          </div>

          <div className="filter-group">
            <label>End Date</label>
            <input
              type="date"
              value={filters.endDate ? new Date(filters.endDate).toISOString().split('T')[0] : ''}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
            />
          </div>

          <div className="filter-group checkbox-group">
            <label>
              <input
                type="checkbox"
                checked={filters.suspendCargoOperations || false}
                onChange={(e) => setFilters({ ...filters, suspendCargoOperations: e.target.checked })}
              />
              Only Impacting Operations
            </label>
          </div>
        </div>

        <div className="filters-actions">
          <button className="btn btn-primary" onClick={handleSearch}>
            🔍 Search
          </button>
          <button className="btn btn-secondary" onClick={handleClearFilters}>
            ✖️ Clear Filters
          </button>
          <button className="btn btn-success" onClick={handleCreate}>
            ➕ Create New Task
          </button>
        </div>
      </div>

      {/* Tasks List */}
      <div className="results-section">
        <div className="results-header">
          <h2>📋 Complementary Tasks</h2>
          <span className="results-count">{tasks.length} task(s)</span>
        </div>

        {loading ? (
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Loading tasks...</p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="alert alert-info">
            ℹ️ No tasks found. Create a new task to get started.
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Task ID</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Responsible Team</th>
                  <th>Start Time</th>
                  <th>End Time</th>
                  <th>Status</th>
                  <th>Impact</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => (
                  <tr 
                    key={task.id}
                    className={task.status === 'Ongoing' && task.suspendCargoOperations ? 'highlight-impacting' : ''}
                  >
                    <td>{task.taskId}</td>
                    <td>
                      <span className="category-badge">
                        {getCategoryIcon(task.category)} {task.category}
                      </span>
                    </td>
                    <td>{task.description}</td>
                    <td>{task.responsibleTeam}</td>
                    <td>{formatDateTime(task.startTime)}</td>
                    <td>{formatDateTime(task.endTime)}</td>
                    <td>
                      <span className={`badge ${getStatusBadgeClass(task.status)}`}>
                        {task.status}
                      </span>
                    </td>
                    <td>
                      {task.suspendCargoOperations ? (
                        <span className="badge badge-danger">⚠️ Suspends Ops</span>
                      ) : (
                        <span className="badge badge-info">✓ Parallel</span>
                      )}
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn btn-sm btn-info"
                          onClick={() => setSelectedTask(task)}
                          title="View Details"
                        >
                          👁️
                        </button>
                        {task.status === 'Ongoing' && (
                          <>
                            <button
                              className="btn btn-sm btn-success"
                              onClick={() => handleComplete(task)}
                              title="Complete Task"
                            >
                              ✅
                            </button>
                            <button
                              className="btn btn-sm btn-warning"
                              onClick={() => handleEdit(task)}
                              title="Edit Task"
                            >
                              ✏️
                            </button>
                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() => handleCancel(task)}
                              title="Cancel Task"
                            >
                              🚫
                            </button>
                          </>
                        )}
                        {task.status !== 'Ongoing' && (
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => handleDelete(task)}
                            title="Delete Task"
                          >
                            🗑️
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create/Edit Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingTask ? '✏️ Edit Task' : '➕ Create New Task'}</h2>
              <button className="close-btn" onClick={() => setShowForm(false)}>✖️</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Vessel Visit Execution *</label>
                  <select
                    required
                    value={formData.vesselVisitExecutionId}
                    onChange={(e) => setFormData({ ...formData, vesselVisitExecutionId: e.target.value })}
                  >
                    <option value="">Select Vessel Visit</option>
                    {vesselVisitExecutions.map((vve) => (
                      <option key={vve.id} value={vve.id}>
                        {vve.vesselName || vve.vesselId || 'Unknown'} - {String(vve.vesselVisitId || vve.visitId || vve.id)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Category *</label>
                  <select
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    <option value="Maintenance">Maintenance</option>
                    <option value="Inspection">Inspection</option>
                    <option value="Safety">Safety</option>
                    <option value="Refueling">Refueling</option>
                    <option value="Cleaning">Cleaning</option>
                    <option value="Repair">Repair</option>
                    <option value="Regulatory">Regulatory</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Responsible Team *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Engineering Team, Safety Team"
                    value={formData.responsibleTeam}
                    onChange={(e) => setFormData({ ...formData, responsibleTeam: e.target.value })}
                  />
                </div>

                <div className="form-group full-width">
                  <label>Description *</label>
                  <textarea
                    required
                    placeholder="Describe the task..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                  />
                </div>

                <div className="form-group">
                  <label>Start Time *</label>
                  <input
                    type="datetime-local"
                    required
                    value={typeof formData.startTime === 'string' ? formData.startTime : new Date(formData.startTime).toISOString().slice(0, 16)}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>End Time (optional)</label>
                  <input
                    type="datetime-local"
                    value={formData.endTime ? (typeof formData.endTime === 'string' ? formData.endTime : new Date(formData.endTime).toISOString().slice(0, 16)) : ''}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                  />
                </div>

                <div className="form-group full-width checkbox-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={formData.suspendCargoOperations}
                      onChange={(e) => setFormData({ ...formData, suspendCargoOperations: e.target.checked })}
                    />
                    <strong>Suspend Cargo Operations</strong> (blocks ongoing cargo activities)
                  </label>
                </div>

                <div className="form-group full-width">
                  <label>Notes (optional)</label>
                  <textarea
                    placeholder="Additional notes..."
                    value={formData.notes || ''}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={2}
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  {editingTask ? '💾 Update Task' : '➕ Create Task'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                  ✖️ Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {selectedTask && (
        <div className="modal-overlay" onClick={() => setSelectedTask(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>📋 Task Details</h2>
              <button className="close-btn" onClick={() => setSelectedTask(null)}>✖️</button>
            </div>
            <div className="modal-body">
              <div className="detail-section">
                <h3>General Information</h3>
                <div className="detail-grid">
                  <div><strong>Task ID:</strong> {selectedTask.taskId || 'N/A'}</div>
                  <div><strong>Category:</strong> {getCategoryIcon(selectedTask.category)} {selectedTask.category}</div>
                  <div><strong>Status:</strong> <span className={`badge ${getStatusBadgeClass(selectedTask.status)}`}>{selectedTask.status}</span></div>
                  <div><strong>Responsible Team:</strong> {selectedTask.responsibleTeam || 'N/A'}</div>
                </div>
              </div>

              <div className="detail-section">
                <h3>Vessel Visit Information</h3>
                <div className="detail-grid">
                  {selectedTask.vesselVisitExecutionId && typeof selectedTask.vesselVisitExecutionId === 'object' ? (
                    <>
                      <div><strong>Visit ID:</strong> {(selectedTask.vesselVisitExecutionId as any).visitId || 'N/A'}</div>
                      <div><strong>Vessel ID:</strong> {(selectedTask.vesselVisitExecutionId as any).vesselId || 'N/A'}</div>
                      <div><strong>Execution ID:</strong> {(selectedTask.vesselVisitExecutionId as any).visitExecutionId || 'N/A'}</div>
                      <div><strong>Dock ID:</strong> {(selectedTask.vesselVisitExecutionId as any).dockId || 'N/A'}</div>
                      {(selectedTask.vesselVisitExecutionId as any).plannedArrival && (
                        <div><strong>Planned Arrival:</strong> {formatDateTime((selectedTask.vesselVisitExecutionId as any).plannedArrival)}</div>
                      )}
                      {(selectedTask.vesselVisitExecutionId as any).plannedDeparture && (
                        <div><strong>Planned Departure:</strong> {formatDateTime((selectedTask.vesselVisitExecutionId as any).plannedDeparture)}</div>
                      )}
                    </>
                  ) : (
                    <div><strong>Vessel Visit Execution ID:</strong> {String(selectedTask.vesselVisitExecutionId || 'N/A')}</div>
                  )}
                  {selectedTask.vesselName && <div><strong>Vessel Name:</strong> {selectedTask.vesselName}</div>}
                </div>
              </div>

              <div className="detail-section">
                <h3>Description</h3>
                <p>{selectedTask.description}</p>
              </div>

              <div className="detail-section">
                <h3>Timeline</h3>
                <div className="detail-grid">
                  <div><strong>Start Time:</strong> {formatDateTime(selectedTask.startTime)}</div>
                  <div><strong>End Time:</strong> {formatDateTime(selectedTask.endTime)}</div>
                  <div><strong>Created:</strong> {formatDateTime(selectedTask.createdAt)}</div>
                  {selectedTask.updatedAt && <div><strong>Last Updated:</strong> {formatDateTime(selectedTask.updatedAt)}</div>}
                </div>
              </div>

              <div className="detail-section">
                <h3>Operational Impact</h3>
                <div className="impact-badge">
                  {selectedTask.suspendCargoOperations ? (
                    <span className="badge badge-danger">⚠️ Suspends Cargo Operations</span>
                  ) : (
                    <span className="badge badge-info">✓ Runs in Parallel with Cargo Operations</span>
                  )}
                </div>
              </div>

              {selectedTask.notes && (
                <div className="detail-section">
                  <h3>Notes</h3>
                  <p>{selectedTask.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComplementaryTasksPage;
