/**
 * US 4.1.14 - Complementary Task Category Management Page
 * Allows authorized users to manage complementary task categories
 * 
 * Features:
 * - List categories with filters (code, name)
 * - Create/Edit/Delete categories
 * - Statistics (total, active, deleted)
 * - Show/Hide deleted categories
 * - Soft delete support
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { 
  complementaryTaskCategoryService,
  ComplementaryTaskCategory,
  CreateComplementaryTaskCategoryRequest,
  UpdateComplementaryTaskCategoryRequest
} from '../services/api/complementaryTaskCategoryService';
import './ComplementaryTaskCategoriesPage.css';

const ComplementaryTaskCategoriesPage: React.FC = () => {
  const { hasRole } = useAuth();
  const isLogisticsOperator = hasRole('LogisticsOperator');
  const isAdmin = hasRole('Administrator');

  // Authorization check
  if (!isLogisticsOperator && !isAdmin) {
    return (
      <div className="access-denied">
        <h1>🚫 Access Denied</h1>
        <p>Only Logistics Operators and Administrators can access this page.</p>
      </div>
    );
  }

  // State
  const [categories, setCategories] = useState<ComplementaryTaskCategory[]>([]);
  const [filteredCategories, setFilteredCategories] = useState<ComplementaryTaskCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Filter state
  const [searchCode, setSearchCode] = useState('');
  const [searchName, setSearchName] = useState('');
  const [showDeleted, setShowDeleted] = useState(false);

  // Modal state - Create/Edit
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ComplementaryTaskCategory | null>(null);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    description: '',
    defaultDurationMinutes: '',
    expectedImpact: '',
  });

  // Load initial data
  useEffect(() => {
    loadCategories();
  }, []);

  // Auto-dismiss success messages
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  // Apply filters when changed
  useEffect(() => {
    applyFilters();
  }, [categories, searchCode, searchName, showDeleted]);

  const loadCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await complementaryTaskCategoryService.getComplementaryTaskCategories();
      setCategories(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load complementary task categories');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...categories];

    // Filter by deleted status
    if (!showDeleted) {
      filtered = filtered.filter(c => !c.isDeleted);
    }

    // Filter by code (case-insensitive)
    if (searchCode.trim()) {
      filtered = filtered.filter(c =>
        c.code.toLowerCase().includes(searchCode.toLowerCase())
      );
    }

    // Filter by name (case-insensitive)
    if (searchName.trim()) {
      filtered = filtered.filter(c =>
        c.name.toLowerCase().includes(searchName.toLowerCase())
      );
    }

    setFilteredCategories(filtered);
  };

  const handleClearFilters = () => {
    setSearchCode('');
    setSearchName('');
  };

  // === CREATE CATEGORY ===
  const handleOpenCreateModal = () => {
    setFormData({
      code: '',
      name: '',
      description: '',
      defaultDurationMinutes: '',
      expectedImpact: '',
    });
    setShowCreateModal(true);
  };

  const handleCloseCreateModal = () => {
    setShowCreateModal(false);
    setError(null);
    setSuccess(null);
  };

  const handleCreateCategory = async () => {
    try {
      // Validation
      if (!formData.code.trim()) {
        setError('Code is required');
        return;
      }
      if (formData.code.length < 3 || formData.code.length > 20) {
        setError('Code must be between 3 and 20 characters');
        return;
      }
      if (!formData.name.trim()) {
        setError('Name is required');
        return;
      }
      if (formData.name.length > 100) {
        setError('Name must not exceed 100 characters');
        return;
      }
      if (formData.description.length > 500) {
        setError('Description must not exceed 500 characters');
        return;
      }
      if (formData.expectedImpact.length > 200) {
        setError('Expected Impact must not exceed 200 characters');
        return;
      }
      if (formData.defaultDurationMinutes && parseFloat(formData.defaultDurationMinutes) < 0) {
        setError('Default Duration must be a positive number');
        return;
      }

      setLoading(true);
      setError(null);

      const request: CreateComplementaryTaskCategoryRequest = {
        code: formData.code.toUpperCase(),
        name: formData.name.trim(),
        description: formData.description.trim() || undefined,
        defaultDurationMinutes: formData.defaultDurationMinutes 
          ? parseFloat(formData.defaultDurationMinutes) 
          : undefined,
        expectedImpact: formData.expectedImpact.trim() || undefined,
      };

      await complementaryTaskCategoryService.createComplementaryTaskCategory(request);
      setSuccess('Category created successfully!');
      
      setTimeout(() => {
        handleCloseCreateModal();
        loadCategories();
      }, 1500);
    } catch (err: any) {
      console.error('Failed to create category:', err);
      const errorMessage = err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to create category';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // === EDIT CATEGORY ===
  const handleOpenEditModal = (category: ComplementaryTaskCategory) => {
    if (!category || !category.id) {
      console.error('Invalid category object:', category);
      return;
    }
    
    setEditingCategory(category);
    setFormData({
      code: category.code,
      name: category.name,
      description: category.description || '',
      defaultDurationMinutes: category.defaultDurationMinutes?.toString() || '',
      expectedImpact: category.expectedImpact || '',
    });
    setShowEditModal(true);
  };

  const handleCloseEditModal = () => {
    setShowEditModal(false);
    setEditingCategory(null);
    setError(null);
    setSuccess(null);
  };

  const handleUpdateCategory = async () => {
    if (!editingCategory) return;

    try {
      // Validation
      if (!formData.name.trim()) {
        setError('Name is required');
        return;
      }
      if (formData.name.length > 100) {
        setError('Name must not exceed 100 characters');
        return;
      }
      if (formData.description.length > 500) {
        setError('Description must not exceed 500 characters');
        return;
      }
      if (formData.expectedImpact.length > 200) {
        setError('Expected Impact must not exceed 200 characters');
        return;
      }
      if (formData.defaultDurationMinutes && parseFloat(formData.defaultDurationMinutes) < 0) {
        setError('Default Duration must be a positive number');
        return;
      }

      setLoading(true);
      setError(null);

      const request: UpdateComplementaryTaskCategoryRequest = {
        name: formData.name.trim(),
        description: formData.description.trim() || undefined,
        defaultDurationMinutes: formData.defaultDurationMinutes 
          ? parseFloat(formData.defaultDurationMinutes) 
          : undefined,
        expectedImpact: formData.expectedImpact.trim() || undefined,
      };

      await complementaryTaskCategoryService.updateComplementaryTaskCategory(editingCategory.id, request);
      setSuccess('Category updated successfully!');
      
      setTimeout(() => {
        handleCloseEditModal();
        loadCategories();
      }, 1500);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to update category');
    } finally {
      setLoading(false);
    }
  };

  // === DELETE CATEGORY ===
  const handleDeleteCategory = async (categoryId: string) => {
    if (!confirm('Are you sure you want to delete this category?')) return;

    try {
      setLoading(true);
      setError(null);
      await complementaryTaskCategoryService.softDeleteComplementaryTaskCategory(categoryId);
      setSuccess('Category deleted successfully!');
      setTimeout(() => {
        loadCategories();
        setSuccess(null);
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Failed to delete category');
    } finally {
      setLoading(false);
    }
  };

  // === UTILITY FUNCTIONS ===
  const formatDuration = (minutes?: number) => {
    if (!minutes) return 'N/A';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
    }
    return `${mins}m`;
  };

  // Statistics
  const totalCategories = categories.length;
  const activeCategories = categories.filter(c => !c.isDeleted).length;
  const deletedCategories = categories.filter(c => c.isDeleted).length;

  return (
    <div className="complementary-task-categories-page">
      {/* Page Header */}
      <div className="page-header">
        <h1>📁 Complementary Task Category Management</h1>
        <p className="subtitle">US 4.1.14 - Manage complementary task categories for port operations</p>
      </div>

      {/* Statistics Cards */}
      <div className="stats-cards">
        <div className="stat-card">
          <div className="stat-value">{totalCategories}</div>
          <div className="stat-label">Total Categories</div>
        </div>
        <div className="stat-card stat-active">
          <div className="stat-value">{activeCategories}</div>
          <div className="stat-label">✅ Active</div>
        </div>
        <div className="stat-card stat-deleted">
          <div className="stat-value">{deletedCategories}</div>
          <div className="stat-label">🗑️ Deleted</div>
        </div>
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

      {/* Filters Section */}
      <div className="filters-card">
        <div className="filters-header">
          <h2>🔍 Search Filters</h2>
          <div className="header-actions">
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={showDeleted}
                onChange={(e) => setShowDeleted(e.target.checked)}
              />
              <span>Show Deleted</span>
            </label>
            <button onClick={handleOpenCreateModal} className="btn btn-primary">
              ➕ Create Category
            </button>
          </div>
        </div>

        <div className="filters-grid">
          <div className="filter-group">
            <label>Search by Code</label>
            <input
              type="text"
              value={searchCode}
              onChange={(e) => setSearchCode(e.target.value)}
              placeholder="Enter code..."
              className="text-input"
            />
          </div>

          <div className="filter-group">
            <label>Search by Name</label>
            <input
              type="text"
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              placeholder="Enter name..."
              className="text-input"
            />
          </div>

          <div className="filter-actions">
            <button onClick={handleClearFilters} className="btn btn-secondary">
              ❌ Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Categories Table */}
      <div className="table-card">
        <h2>📋 Complementary Task Categories ({filteredCategories.length})</h2>
        
        {loading ? (
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Loading categories...</p>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="empty-state">
            <p>No categories found. Create one to get started.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Default Duration (mins)</th>
                  <th>Expected Impact</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCategories.map((category) => {
                  const rowClass = category.isDeleted ? 'category-deleted-row' : '';
                  
                  return (
                    <tr key={category.id} className={rowClass}>
                      <td>
                        <strong>{category.code}</strong>
                      </td>
                      <td>{category.name}</td>
                      <td className="description-cell">
                        {category.description || '—'}
                      </td>
                      <td className="text-center">
                        {category.defaultDurationMinutes 
                          ? formatDuration(category.defaultDurationMinutes)
                          : '—'}
                      </td>
                      <td>{category.expectedImpact || '—'}</td>
                      <td>
                        {category.isDeleted ? (
                          <span className="status-badge status-deleted">🗑️ Deleted</span>
                        ) : (
                          <span className="status-badge status-active">✅ Active</span>
                        )}
                      </td>
                      <td>
                        <div className="action-buttons">
                          {!category.isDeleted && (
                            <>
                              <button 
                                className="btn btn-sm btn-secondary"
                                onClick={() => handleOpenEditModal(category)}
                                title="Edit Category"
                              >
                                ✏️
                              </button>
                              <button 
                                className="btn btn-sm btn-danger"
                                onClick={() => handleDeleteCategory(category.id)}
                                title="Delete Category"
                              >
                                🗑️
                              </button>
                            </>
                          )}
                          {category.isDeleted && (
                            <span className="text-muted">No actions</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE MODAL */}
      {showCreateModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>➕ Create Category</h2>
              <button className="close-btn" onClick={handleCloseCreateModal}>×</button>
            </div>

            <div className="modal-body">
              {error && <div className="alert alert-error">{error}</div>}
              {success && <div className="alert alert-success">{success}</div>}

              <div className="form-group">
                <label>Code *</label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData(prev => ({ ...prev, code: e.target.value.toUpperCase() }))}
                  placeholder="E.g., MAINT, CLEAN, INSP"
                  maxLength={20}
                  className="text-input"
                  required
                />
                <small className="form-hint">3-20 characters, uppercase</small>
              </div>

              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="E.g., Maintenance Tasks"
                  maxLength={100}
                  className="text-input"
                  required
                />
                <small className="form-hint">Max 100 characters</small>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe the category..."
                  maxLength={500}
                  rows={4}
                />
                <small className="form-hint">Max 500 characters</small>
              </div>

              <div className="form-group">
                <label>Default Duration (minutes)</label>
                <input
                  type="number"
                  value={formData.defaultDurationMinutes}
                  onChange={(e) => setFormData(prev => ({ ...prev, defaultDurationMinutes: e.target.value }))}
                  placeholder="E.g., 60"
                  min="0"
                  step="1"
                  className="text-input"
                />
                <small className="form-hint">Optional, must be ≥ 0</small>
              </div>

              <div className="form-group">
                <label>Expected Impact</label>
                <input
                  type="text"
                  value={formData.expectedImpact}
                  onChange={(e) => setFormData(prev => ({ ...prev, expectedImpact: e.target.value }))}
                  placeholder="E.g., Low operational disruption"
                  maxLength={200}
                  className="text-input"
                />
                <small className="form-hint">Max 200 characters</small>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={handleCloseCreateModal}>
                Cancel
              </button>
              <button 
                className="btn btn-primary" 
                onClick={handleCreateCategory}
                disabled={loading || !formData.code.trim() || !formData.name.trim()}
              >
                {loading ? '⏳ Creating...' : '✅ Create Category'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {showEditModal && editingCategory && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>✏️ Edit Category</h2>
              <button className="close-btn" onClick={handleCloseEditModal}>×</button>
            </div>

            <div className="modal-body">
              {error && <div className="alert alert-error">{error}</div>}
              {success && <div className="alert alert-success">{success}</div>}

              <div className="form-group">
                <label>Code (Read-only)</label>
                <input
                  type="text"
                  value={formData.code}
                  disabled
                  className="text-input disabled-input"
                />
                <small className="form-hint">Code cannot be changed</small>
              </div>

              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="E.g., Maintenance Tasks"
                  maxLength={100}
                  className="text-input"
                  required
                />
                <small className="form-hint">Max 100 characters</small>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe the category..."
                  maxLength={500}
                  rows={4}
                />
                <small className="form-hint">Max 500 characters</small>
              </div>

              <div className="form-group">
                <label>Default Duration (minutes)</label>
                <input
                  type="number"
                  value={formData.defaultDurationMinutes}
                  onChange={(e) => setFormData(prev => ({ ...prev, defaultDurationMinutes: e.target.value }))}
                  placeholder="E.g., 60"
                  min="0"
                  step="1"
                  className="text-input"
                />
                <small className="form-hint">Optional, must be ≥ 0</small>
              </div>

              <div className="form-group">
                <label>Expected Impact</label>
                <input
                  type="text"
                  value={formData.expectedImpact}
                  onChange={(e) => setFormData(prev => ({ ...prev, expectedImpact: e.target.value }))}
                  placeholder="E.g., Low operational disruption"
                  maxLength={200}
                  className="text-input"
                />
                <small className="form-hint">Max 200 characters</small>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={handleCloseEditModal}>
                Cancel
              </button>
              <button 
                className="btn btn-primary" 
                onClick={handleUpdateCategory}
                disabled={loading || !formData.name.trim()}
              >
                {loading ? '⏳ Updating...' : '💾 Update Category'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComplementaryTaskCategoriesPage;
