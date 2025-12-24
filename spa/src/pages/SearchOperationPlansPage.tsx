/**
 * US 4.1.3 - Search and List Operation Plans Page
 * Allows logistics operators to search and list operation plans by date range and vessel
 */

import React, { useState, useEffect } from 'react';
import operationPlanService, {
  SearchOperationPlansParams,
  OperationPlanDetailed,
} from '@/services/api/operationPlanService';
import './SearchOperationPlansPage.css';

const SearchOperationPlansPage: React.FC = () => {
  const [operationPlans, setOperationPlans] = useState<OperationPlanDetailed[]>([]);
  const [searchStartDate, setSearchStartDate] = useState<string>('');
  const [searchEndDate, setSearchEndDate] = useState<string>('');
  const [searchVesselVisitId, setSearchVesselVisitId] = useState<string>('');
  const [sortBy, setSortBy] = useState<'startTime' | 'createdAt'>('startTime');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Load all plans on initial mount
  useEffect(() => {
    handleSearch();
  }, []);

  const handleSearch = async () => {
    try {
      setLoading(true);
      setError(null);

      const params: SearchOperationPlansParams = {
        sortBy,
        sortOrder,
      };

      if (searchStartDate) params.startDate = new Date(searchStartDate).toISOString();
      if (searchEndDate) params.endDate = new Date(searchEndDate + 'T23:59:59').toISOString();
      if (searchVesselVisitId.trim()) params.vesselVisitId = searchVesselVisitId.trim();

      const response = await operationPlanService.searchOperationPlans(params);
      setOperationPlans(response.data);
      setSuccess(`Found ${response.count} operation plan(s)`);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to search operation plans');
      setOperationPlans([]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearSearch = () => {
    setSearchStartDate('');
    setSearchEndDate('');
    setSearchVesselVisitId('');
    setSortBy('startTime');
    setSortOrder('asc');
    setError(null);
    setSuccess(null);
    // Reload all plans
    handleSearch();
  };

  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString();
  };

  const formatTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="search-operation-plans-page">
      <div className="page-header">
        <h1>🔍 Search Operation Plans</h1>
        <p className="subtitle">US 4.1.3 - Search and list operation plans by date range and vessel identifier</p>
      </div>

      {/* Alerts */}
      {error && (
        <div className="alert alert-error">
          <span>❌ {error}</span>
          <button onClick={() => setError(null)} className="close-btn">×</button>
        </div>
      )}
      {success && (
        <div className="alert alert-success">
          <span>✅ {success}</span>
          <button onClick={() => setSuccess(null)} className="close-btn">×</button>
        </div>
      )}

      {/* Search Filters */}
      <div className="search-filters">
        <h2>Search Filters</h2>
        <div className="filter-grid">
          <div className="filter-group">
            <label htmlFor="start-date">Start Date:</label>
            <input
              id="start-date"
              type="date"
              value={searchStartDate}
              onChange={(e) => setSearchStartDate(e.target.value)}
              className="date-input"
            />
          </div>
          <div className="filter-group">
            <label htmlFor="end-date">End Date:</label>
            <input
              id="end-date"
              type="date"
              value={searchEndDate}
              onChange={(e) => setSearchEndDate(e.target.value)}
              className="date-input"
            />
          </div>
          <div className="filter-group">
            <label htmlFor="vessel-visit-id">Vessel Visit ID:</label>
            <input
              id="vessel-visit-id"
              type="text"
              value={searchVesselVisitId}
              onChange={(e) => setSearchVesselVisitId(e.target.value)}
              placeholder="e.g., VVN-2025-001"
              className="text-input"
            />
          </div>
          <div className="filter-group">
            <label htmlFor="sort-by">Sort By:</label>
            <select
              id="sort-by"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'startTime' | 'createdAt')}
              className="select-input"
            >
              <option value="startTime">Start Time</option>
              <option value="createdAt">Created At</option>
            </select>
          </div>
          <div className="filter-group">
            <label htmlFor="sort-order">Order:</label>
            <select
              id="sort-order"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
              className="select-input"
            >
              <option value="asc">Ascending ⬆</option>
              <option value="desc">Descending ⬇</option>
            </select>
          </div>
        </div>
        <div className="filter-actions">
          <button
            className="btn btn-primary"
            onClick={handleSearch}
            disabled={loading}
          >
            {loading ? '🔍 Searching...' : '🔍 Search'}
          </button>
          <button
            className="btn btn-secondary"
            onClick={handleClearSearch}
            disabled={loading}
          >
            🗑️ Clear Filters
          </button>
        </div>
      </div>

      {/* Results Summary */}
      {!loading && operationPlans.length > 0 && (
        <div className="results-summary">
          <p>
            Showing <strong>{operationPlans.length}</strong> operation plan(s)
            {searchStartDate && searchEndDate && (
              <span> from <strong>{formatDate(searchStartDate)}</strong> to <strong>{formatDate(searchEndDate)}</strong></span>
            )}
            {searchVesselVisitId && (
              <span> for vessel <strong>{searchVesselVisitId}</strong></span>
            )}
          </p>
        </div>
      )}

      {/* Results Table */}
      <div className="table-container">
        {loading ? (
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Searching operation plans...</p>
          </div>
        ) : operationPlans.length === 0 ? (
          <div className="alert alert-info">
            ℹ️ No operation plans found. Try adjusting your search filters or clear them to see all plans.
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Vessel Visit ID</th>
                  <th>Visit ID</th>
                  <th>Dock</th>
                  <th>Loading Window</th>
                  <th>Unloading Window</th>
                  <th>Resources</th>
                  <th>Algorithm</th>
                  <th>Created By</th>
                  <th>Created At</th>
                </tr>
              </thead>
              <tbody>
                {operationPlans.map((plan) => (
                  <tr key={plan.id}>
                    <td><strong>{plan.vesselVisitId}</strong></td>
                    <td>{plan.visitId}</td>
                    <td>
                      {plan.dockId ? (
                        <span className="dock-badge">{plan.dockId}</span>
                      ) : (
                        <span style={{ color: '#999' }}>N/A</span>
                      )}
                    </td>
                    <td>
                      <div className="time-window">
                        <div className="time-date">{formatDate(plan.timeWindowLoading.start)}</div>
                        <div className="time-range">
                          {formatTime(plan.timeWindowLoading.start)} - {formatTime(plan.timeWindowLoading.end)}
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="time-window">
                        <div className="time-date">{formatDate(plan.timeWindowUnloading.start)}</div>
                        <div className="time-range">
                          {formatTime(plan.timeWindowUnloading.start)} - {formatTime(plan.timeWindowUnloading.end)}
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="resources-list">
                        {plan.assignedResourcesIds.map((res, idx) => (
                          <span key={idx} className="resource-badge">{res}</span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <span className="algorithm-badge">{plan.metadata.algorithmUsed}</span>
                    </td>
                    <td>{plan.metadata.author}</td>
                    <td>{formatDateTime(plan.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchOperationPlansPage;
