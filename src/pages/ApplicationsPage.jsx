import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Layers,
  Filter,
  ArrowLeft,
  RefreshCw,
  Loader2,
} from 'lucide-react';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Pagination from '../components/ui/Pagination';
import StatusBadge from '../components/ui/StatusBadge';
import EmptyState from '../components/ui/EmptyState';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import { useToast } from '../components/ui/ToastProvider';
import { apiService } from '../api/api_service';

const PAGE_SIZE = 5;

const EMPTY_APPLICATION = {
  applicationname: '',
  description: '',
  status: 'active',
};

const normalizeApplication = (item) => ({
  id: item.id,
  applicationname: item.applicationname ?? item.name ?? '',
  description: item.description ?? '',
  status: (item.status || 'active').toLowerCase(),
  createdAt: (item.createdat || item.createdAt || '').slice(0, 10),
  updatedAt: (item.updatedat || item.updatedAt || '').slice(0, 10),
});

export default function ApplicationsPage({ globalSearch }) {
  const { addToast } = useToast();
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [viewMode, setViewMode] = useState('list'); // 'list' | 'form'
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_APPLICATION);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  const effectiveSearch = (search || globalSearch || '').trim();

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiService.getApplications({
        status: statusFilter,
        search: effectiveSearch,
      });
      const list = Array.isArray(res?.data) ? res.data.map(normalizeApplication) : [];
      setItems(list);
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Failed to Load Applications',
        message: err?.message || 'Unable to fetch applications from server.',
      });
    } finally {
      setLoading(false);
    }
  }, [statusFilter, effectiveSearch, addToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchApplications();
    }, effectiveSearch ? 250 : 0);
    return () => clearTimeout(timer);
  }, [fetchApplications, effectiveSearch]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, globalSearch]);

  const paginated = items.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const openCreate = () => {
    setEditingItem(null);
    setForm(EMPTY_APPLICATION);
    setErrors({});
    setViewMode('form');
  };

  const openEdit = (app) => {
    setEditingItem(app);
    setForm({
      applicationname: app.applicationname,
      description: app.description,
      status: app.status || 'active',
    });
    setErrors({});
    setViewMode('form');
  };

  const closeForm = () => {
    if (submitting) return;
    setViewMode('list');
    setEditingItem(null);
  };

  const validate = () => {
    const next = {};
    if (!form.applicationname.trim()) next.applicationname = 'Application name is required';
    if (!form.description.trim()) next.description = 'Description is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      if (editingItem) {
        const res = await apiService.updateApplication({
          id: editingItem.id,
          applicationname: form.applicationname.trim(),
          description: form.description.trim(),
          status: form.status,
        });
        addToast({
          type: 'success',
          title: 'Application Updated',
          message: res?.message || `"${form.applicationname}" updated successfully.`,
        });
      } else {
        const res = await apiService.addApplication({
          applicationname: form.applicationname.trim(),
          description: form.description.trim(),
          status: form.status,
        });
        addToast({
          type: 'success',
          title: 'Application Added',
          message: res?.message || `"${form.applicationname}" added successfully.`,
        });
      }
      setViewMode('list');
      setEditingItem(null);
      await fetchApplications();
    } catch (err) {
      addToast({
        type: 'error',
        title: editingItem ? 'Update Failed' : 'Create Failed',
        message: err?.message || 'Unable to save application.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      const res = await apiService.deleteApplication(deleteTarget.id);
      addToast({
        type: 'success',
        title: 'Application Deleted',
        message: res?.message || `"${deleteTarget.applicationname}" removed.`,
      });
      await fetchApplications();
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Delete Failed',
        message: err?.message || 'Unable to delete application.',
      });
    }
  };

  // PAGE-WISE ADD / UPDATE FORM VIEW
  if (viewMode === 'form') {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={closeForm}
              disabled={submitting}
              className="mt-0.5 w-9 h-9 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-[#123C46] hover:bg-[#E8F5F1] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              title="Back to Applications"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                {editingItem ? 'Edit Application' : 'Add New Application'}
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Define irrigation application area, description, and active status.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={closeForm}
            className="admin-btn admin-btn-outline self-start sm:self-auto"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Applications
          </button>
        </div>

        <div className="admin-card p-6">
          <form onSubmit={handleSave} className="space-y-5 max-w-3xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="admin-label">Application Name *</label>
                <input
                  type="text"
                  value={form.applicationname}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, applicationname: e.target.value }));
                    setErrors((p) => ({ ...p, applicationname: '' }));
                  }}
                  placeholder="e.g., Golf Course Irrigation"
                  className={`admin-input ${errors.applicationname ? 'admin-input--error' : ''}`}
                />
                {errors.applicationname && (
                  <p className="text-xs text-red-600 mt-1">{errors.applicationname}</p>
                )}
              </div>

              <div>
                <label className="admin-label">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                  className="admin-select"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div>
              <label className="admin-label">Description *</label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => {
                  setForm((p) => ({ ...p, description: e.target.value }));
                  setErrors((p) => ({ ...p, description: '' }));
                }}
                placeholder="Automated turf watering for golf courses"
                className={`admin-textarea ${errors.description ? 'admin-input--error' : ''}`}
              />
              {errors.description && (
                <p className="text-xs text-red-600 mt-1">{errors.description}</p>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={submitting}
                onClick={closeForm}
                className="admin-btn admin-btn-outline"
              >
                Cancel
              </button>
              <button type="submit" disabled={submitting} className="admin-btn admin-btn-primary">
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {editingItem ? 'Updating...' : 'Creating...'}
                  </>
                ) : editingItem ? (
                  'Update Application'
                ) : (
                  'Create Application'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Applications</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage irrigation application sectors such as golf courses, orchards, and landscapes.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchApplications}
            disabled={loading}
            className="admin-btn admin-btn-outline"
            title="Refresh applications"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button type="button" onClick={openCreate} className="admin-btn admin-btn-primary">
            <Plus className="w-4 h-4" />
            Add Application
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="admin-card p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search applications by name or description..."
            className="admin-input pl-10"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Filter className="w-3.5 h-3.5" />
            <span>Status:</span>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="admin-select w-36"
            aria-label="Filter applications by status"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Datatable */}
      <div className="admin-card overflow-hidden">
        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : paginated.length === 0 ? (
          <EmptyState
            icon={Layers}
            title="No applications found"
            description="Create a new irrigation application or adjust your filters."
            action={
              <button type="button" onClick={openCreate} className="admin-btn admin-btn-primary">
                <Plus className="w-4 h-4" />
                Add Application
              </button>
            }
          />
        ) : (
          <div className="p-5 pt-2">
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th className="w-16">S.No</th>
                    <th>Actions</th>
                    <th>Application Name</th>
                    <th>Description</th>
                    <th>Created</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((app, idx) => {
                    const sNo = (currentPage - 1) * PAGE_SIZE + idx + 1;
                    return (
                      <tr key={app.id}>
                        <td className="font-semibold text-slate-500">{sNo}</td>
                        <td>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEdit(app)}
                              className="p-2 rounded-xl text-slate-500 hover:text-[#123C46] hover:bg-[#E8F5F1] transition-colors cursor-pointer"
                              title="Edit application"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(app)}
                              className="p-2 rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                              title="Delete application"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                        <td>
                          <p className="font-bold text-slate-900">{app.applicationname}</p>
                        </td>
                        <td className="max-w-md">
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                            {app.description}
                          </p>
                        </td>
                        <td className="text-xs text-slate-500 whitespace-nowrap">
                          {app.createdAt || '-'}
                        </td>
                        <td>
                          <StatusBadge status={app.status} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={currentPage}
              totalItems={items.length}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Application"
        message={`Are you sure you want to delete "${deleteTarget?.applicationname}"?`}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
