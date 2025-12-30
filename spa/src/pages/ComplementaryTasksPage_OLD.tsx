import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { complementaryTaskService, vesselVisitService } from '@/services';
import { 
  ComplementaryTask, 
  UpdateComplementaryTaskDto 
} from '@/services/api/complementaryTaskService';
import { VesselVisit } from '@/types/vesselVisit.types';
import { useAuth } from '@/contexts/AuthContext';
import './ComplementaryTasksPage.css';

/**
 * ComplementaryTasks Page
 * US 4.1.15 - Manage complementary tasks performed during vessel visits
 * 
 * Features:
 * - CRUD operations for complementary tasks
 * - Filter by vessel visit, date range, status
 * - Highlight ongoing tasks impacting cargo operations
 * 
 * Roles: LogisticsOperator, PortAuthorityOfficer, Administrator
 */
const ComplementaryTasksPage = () => {
  const { hasRole } = useAuth();
  const { t } = useTranslation();

  // Role-based permissions
  const isLogisticsOperator = hasRole('LogisticsOperator');
  const isPortOfficer = hasRole('PortAuthorityOfficer');
  const isAdmin = hasRole('Administrator');

  const canCreate = isLogisticsOperator || isAdmin;
  const canEdit = isLogisticsOperator || isAdmin;
  const canDelete = isPortOfficer || isAdmin;

  // State management
  const [tasks, setTasks] = useState<ComplementaryTask[]>([]);
  const [vesselVisits, setVesselVisits] = useState<VesselVisit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<ComplementaryTask | null>(null);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState<ComplementaryTask | null>(null);

  // Filter state
  const [filterVesselVisitId, setFilterVesselVisitId] = useState('');
  const [filterStatus, setFilterStatus] = useState<'Ongoing' | 'Completed' | 'Cancelled' | ''>('');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [filterImpactingOps, setFilterImpactingOps] = useState(false);

  // Form state
  const [formData, setFormData] = useState<{
    taskId: string;
    category: string;
    description: string;
    startTime: string;
    endTime?: string;
    suspendCargoOperations: boolean;
    vesselVisitId: string;
    notes?: string;
  }>({
    taskId: '',
    category: '',
    description: '',
    startTime: '',
    endTime: '',
    suspendCargoOperations: false,
    vesselVisitId: '',
    notes: ''
  });

  const [completeEndTime, setCompleteEndTime] = useState('');

  // Fetch data
  useEffect(() => {
    fetchTasks();
    fetchVesselVisits();
  }, []);

  const fetchTasks = async (applyFilters = false) => {
    try {
      setLoading(true);
      setError(null);

      const filters = applyFilters ? {
        vesselVisitId: filterVesselVisitId || undefined,
        status: filterStatus || undefined,
        startDate: filterStartDate || undefined,
        endDate: filterEndDate || undefined,
        impactingOperations: filterImpactingOps || undefined
      } : undefined;

      const data = await complementaryTaskService.getAllTasks(filters);
      setTasks(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch complementary tasks');
    } finally {
      setLoading(false);
    }
  };

  const fetchVesselVisits = async () => {
    try {
      const data = await vesselVisitService.getAllVesselVisits();
      setVesselVisits(data);
    } catch (err: any) {
      console.error('Failed to fetch vessel visits:', err);
    }
  };

  const handleFilterApply = () => {
    fetchTasks(true);
  };

  const handleFilterClear = () => {
    setFilterVesselVisitId('');
    setFilterStatus('');
    setFilterStartDate('');
    setFilterEndDate('');
    setFilterImpactingOps(false);
    fetchTasks(false);
  };

  const handleCreate = () => {
    setEditingTask(null);
    setFormData({
      taskId: '',
      category: '',
      description: '',
      startTime: '',
      endTime: '',
      suspendCargoOperations: false,
      vesselVisitId: '',
      notes: ''
    });
    setShowForm(true);
  };

  const handleEdit = (task: ComplementaryTask) => {
    setEditingTask(task);
    setFormData({
      taskId: task.taskId,
      category: task.category,
      description: task.description,
      startTime: new Date(task.startTime).toISOString().slice(0, 16),
      endTime: task.endTime ? new Date(task.endTime).toISOString().slice(0, 16) : '',
      suspendCargoOperations: task.suspendCargoOperations,
      vesselVisitId: task.vesselVisitExecutionId || '',
      notes: task.notes || ''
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
          startTime: formData.startTime,
          endTime: formData.endTime || undefined,
          suspendCargoOperations: formData.suspendCargoOperations,
          notes: formData.notes || undefined
        };
        await complementaryTaskService.updateTask(editingTask.id, updateDto);
        setSuccessMessage('Task updated successfully');
      } else {
        // Create
        await complementaryTaskService.createTask({
          taskId: formData.taskId,
          vesselVisitExecutionId: formData.vesselVisitId,
          category: formData.category,
          description: formData.description,
          responsibleTeam: 'Default Team', // TODO: Get from user selection
          startTime: formData.startTime,
          endTime: formData.endTime || undefined,
          suspendCargoOperations: formData.suspendCargoOperations,
          notes: formData.notes || undefined
        });
        setSuccessMessage('Task created successfully');
      }

      setShowForm(false);
      fetchTasks();
    } catch (err: any) {
      setError(err.message || 'Failed to save task');
    }
  };

  const handleComplete = async () => {
    if (!selectedTask || !completeEndTime) return;

    try {
      setError(null);
      await complementaryTaskService.completeTask(selectedTask.id);
      setSuccessMessage('Task completed successfully');
      setShowCompleteModal(false);
      setSelectedTask(null);
      setCompleteEndTime('');
      fetchTasks();
    } catch (err: any) {
      setError(err.message || 'Failed to complete task');
    }
  };

  const handleCancel = async (task: ComplementaryTask) => {
    if (!confirm('Are you sure you want to cancel this task?')) return;

    try {
      setError(null);
      await complementaryTaskService.cancelTask(task.id);
      setSuccessMessage('Task cancelled successfully');
      fetchTasks();
    } catch (err: any) {
      setError(err.message || 'Failed to cancel task');
    }
  };

  const handleDelete = async (task: ComplementaryTask) => {
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
      setError(null);
      await complementaryTaskService.deleteTask(task.id);
      setSuccessMessage('Task deleted successfully');
      fetchTasks();
    } catch (err: any) {
      setError(err.message || 'Failed to delete task');
    }
  };

  const formatDateTime = (date: Date | string) => {
    return new Date(date).toLocaleString();
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'Ongoing':
        return 'badge-ongoing';
      case 'Completed':
        return 'badge-completed';
      case 'Cancelled':
        return 'badge-cancelled';
      default:
        return '';
    }
  };

  return (
    <div className="complementary-tasks-page">
      <div className="page-header">
        <h1>{t('complementaryTasks.title', 'Complementary Tasks')}</h1>
        {canCreate && (
          <button className="btn-primary" onClick={handleCreate}>
            + {t('complementaryTasks.createNew', 'Create New Task')}
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="filters-section">
        <h3>{t('complementaryTasks.filters', 'Filters')}</h3>
        <div className="filters-grid">
          <div className="filter-group">
            <label>{t('complementaryTasks.vesselVisit', 'Vessel Visit')}</label>
            <select
              value={filterVesselVisitId}
              onChange={(e) => setFilterVesselVisitId(e.target.value)}
            >
              <option value="">{t('complementaryTasks.allVesselVisits', 'All Vessel Visits')}</option>
              {vesselVisits.map((vv) => (
                <option key={vv.id} value={vv.id}>
                  {vv.visitId} - {vv.vessel?.vesselName}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>{t('complementaryTasks.status', 'Status')}</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
            >
              <option value="">{t('complementaryTasks.allStatuses', 'All Statuses')}</option>
              <option value="Ongoing">Ongoing</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          <div className="filter-group">
            <label>{t('complementaryTasks.startDate', 'Start Date')}</label>
            <input
              type="datetime-local"
              value={filterStartDate}
              onChange={(e) => setFilterStartDate(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <label>{t('complementaryTasks.endDate', 'End Date')}</label>
            <input
              type="datetime-local"
              value={filterEndDate}
              onChange={(e) => setFilterEndDate(e.target.value)}
            />
          </div>

          <div className="filter-group checkbox-group">
            <label>
              <input
                type="checkbox"
                checked={filterImpactingOps}
                onChange={(e) => setFilterImpactingOps(e.target.checked)}
              />
              {t('complementaryTasks.impactingOperations', 'Impacting Operations Only')}
            </label>
          </div>
        </div>

        <div className="filter-buttons">
          <button className="btn-secondary" onClick={handleFilterApply}>
            {t('complementaryTasks.applyFilters', 'Apply Filters')}
          </button>
          <button className="btn-secondary" onClick={handleFilterClear}>
            {t('complementaryTasks.clearFilters', 'Clear Filters')}
          </button>
        </div>
      </div>

      {/* Messages */}
      {error && <div className="alert alert-error">{error}</div>}
      {successMessage && <div className="alert alert-success">{successMessage}</div>}

      {/* Task List */}
      {loading ? (
        <div className="loading">{t('common.loading', 'Loading...')}</div>
      ) : (
        <div className="tasks-table-container">
          <table className="tasks-table">
            <thead>
              <tr>
                <th>{t('complementaryTasks.taskId', 'Task ID')}</th>
                <th>{t('complementaryTasks.category', 'Category')}</th>
                <th>{t('complementaryTasks.responsibleTeam', 'Responsible Team')}</th>
                <th>{t('complementaryTasks.vesselVisit', 'Vessel Visit')}</th>
                <th>{t('complementaryTasks.startTime', 'Start Time')}</th>
                <th>{t('complementaryTasks.endTime', 'End Time')}</th>
                <th>{t('complementaryTasks.status', 'Status')}</th>
                <th>{t('complementaryTasks.impactsOps', 'Impacts Ops')}</th>
                <th>{t('complementaryTasks.actions', 'Actions')}</th>
              </tr>
            </thead>
            <tbody>
              {tasks.length === 0 ? (
                <tr>
                  <td colSpan={9} className="no-data">
                    {t('complementaryTasks.noTasks', 'No complementary tasks found')}
                  </td>
                </tr>
              ) : (
                tasks.map((task) => (
                  <tr
                    key={task.id}
                    className={task.status === 'Ongoing' && task.suspendCargoOperations ? 'highlight-impacting' : ''}
                  >
                    <td>{task.taskId}</td>
                    <td>
                      <div>
                        <strong>{task.category}</strong>
                        {task.description && (
                          <div className="text-muted">{task.description}</div>
                        )}
                      </div>
                    </td>
                    <td>{task.notes || '-'}</td>
                    <td>{task.vesselVisitId}</td>
                    <td>{formatDateTime(task.startTime)}</td>
                    <td>{task.endTime ? formatDateTime(task.endTime) : '-'}</td>
                    <td>
                      <span className={`badge ${getStatusBadgeClass(task.status)}`}>
                        {task.status}
                      </span>
                    </td>
                    <td>
                      {task.suspendCargoOperations ? (
                        <span className="badge badge-warning">Yes</span>
                      ) : (
                        'No'
                      )}
                    </td>
                    <td className="actions">
                      {canEdit && task.status === 'Ongoing' && (
                        <>
                          <button
                            className="btn-icon btn-edit"
                            onClick={() => handleEdit(task)}
                            title="Edit"
                          >
                            ✏️
                          </button>
                          <button
                            className="btn-icon btn-complete"
                            onClick={() => {
                              setSelectedTask(task);
                              setCompleteEndTime('');
                              setShowCompleteModal(true);
                            }}
                            title="Complete"
                          >
                            ✓
                          </button>
                          <button
                            className="btn-icon btn-cancel"
                            onClick={() => handleCancel(task)}
                            title="Cancel"
                          >
                            ✖
                          </button>
                        </>
                      )}
                      {canDelete && (
                        <button
                          className="btn-icon btn-delete"
                          onClick={() => handleDelete(task)}
                          title="Delete"
                        >
                          🗑️
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Create/Edit Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>
              {editingTask
                ? t('complementaryTasks.editTask', 'Edit Task')
                : t('complementaryTasks.createTask', 'Create Task')}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>{t('complementaryTasks.taskId', 'Task ID')} *</label>
                <input
                  type="text"
                  value={formData.taskId}
                  onChange={(e) => setFormData({ ...formData, taskId: e.target.value })}
                  required
                  disabled={!!editingTask}
                />
              </div>

              <div className="form-group">
                <label>{t('complementaryTasks.vesselVisit', 'Vessel Visit')} *</label>
                <select
                  value={formData.vesselVisitId}
                  onChange={(e) => setFormData({ ...formData, vesselVisitId: e.target.value })}
                  required
                  disabled={!!editingTask}
                >
                  <option value="">Select Vessel Visit</option>
                  {vesselVisits.map((vv) => (
                    <option key={vv.id} value={vv.id}>
                      {vv.visitId} - {vv.vessel?.vesselName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>{t('complementaryTasks.category', 'Category')} *</label>
                <input
                  type="text"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  required
                  placeholder="e.g., Inspection, Cleaning, Maintenance, Refueling, Safety"
                />
              </div>

              <div className="form-group">
                <label>{t('complementaryTasks.description', 'Description')} *</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                  placeholder="Task description"
                />
              </div>

              <div className="form-group">
                <label>{t('complementaryTasks.notes', 'Notes')}</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Additional notes (optional)"
                />
              </div>

              <div className="form-group">
                <label>{t('complementaryTasks.startTime', 'Start Time')} *</label>
                <input
                  type="datetime-local"
                  value={formData.startTime}
                  onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>{t('complementaryTasks.endTime', 'End Time')}</label>
                <input
                  type="datetime-local"
                  value={formData.endTime}
                  onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                />
              </div>

              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    checked={formData.suspendCargoOperations}
                    onChange={(e) =>
                      setFormData({ ...formData, suspendCargoOperations: e.target.checked })
                    }
                  />
                  {t('complementaryTasks.suspendCargoOps', 'Suspend Cargo Operations')}
                </label>
              </div>

              <div className="form-buttons">
                <button type="submit" className="btn-primary">
                  {editingTask
                    ? t('complementaryTasks.update', 'Update')
                    : t('complementaryTasks.create', 'Create')}
                </button>
                <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>
                  {t('common.cancel', 'Cancel')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Complete Task Modal */}
      {showCompleteModal && selectedTask && (
        <div className="modal-overlay" onClick={() => setShowCompleteModal(false)}>
          <div className="modal-content modal-small" onClick={(e) => e.stopPropagation()}>
            <h2>{t('complementaryTasks.completeTask', 'Complete Task')}</h2>
            <p>
              {t('complementaryTasks.completeTaskMessage', 'Enter the end time for task')}:{' '}
              <strong>{selectedTask.taskId}</strong>
            </p>

            <div className="form-group">
              <label>{t('complementaryTasks.endTime', 'End Time')} *</label>
              <input
                type="datetime-local"
                value={completeEndTime}
                onChange={(e) => setCompleteEndTime(e.target.value)}
                required
              />
            </div>

            <div className="form-buttons">
              <button className="btn-primary" onClick={handleComplete}>
                {t('complementaryTasks.complete', 'Complete')}
              </button>
              <button className="btn-secondary" onClick={() => setShowCompleteModal(false)}>
                {t('common.cancel', 'Cancel')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComplementaryTasksPage;
