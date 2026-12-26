import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  FolderKanban,
  Filter,
  Loader2,
  RefreshCw,
  ArrowLeft,
} from 'lucide-react';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Pagination from '../components/ui/Pagination';
import ImageUpload from '../components/ui/ImageUpload';
import StatusBadge from '../components/ui/StatusBadge';
import EmptyState from '../components/ui/EmptyState';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import { useToast } from '../components/ui/ToastProvider';
import { apiService, resolveAssetUrl } from '../api/api_service';

const PAGE_SIZE = 5;

const EMPTY_CATEGORY = {
  categoryname: '',
  description: '',
  imagePreview: '',
  imageFile: null,
  status: 'active',
};

const normalizeCategory = (item) => ({
  id: item.id,
  name: item.categoryname ?? item.name ?? '',
  categoryname: item.categoryname ?? item.name ?? '',
  description: item.description ?? '',
  image: resolveAssetUrl(item.categoryimage ?? item.image ?? ''),
  categoryimage: item.categoryimage ?? item.image ?? '',
  status: (item.status || 'active').toLowerCase(),
  createdAt: (item.createdat || item.createdAt || '').slice(0, 10),
});

export default function CategoriesPage({
  products = [],
  onSyncCategories,
  globalSearch,
  triggerOpenNew,
  onClearTrigger,
}) {
  const { addToast } = useToast();
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_CATEGORY);
  const [errors, setErrors] = useState({});

  const [deleteTarget, setDeleteTarget] = useState(null);

  const effectiveSearch = (search || globalSearch || '').trim();

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiService.getCategories({
        status: statusFilter,
        search: effectiveSearch,
      });
      const list = Array.isArray(res?.data) ? res.data.map(normalizeCategory) : [];
      setItems(list);
      onSyncCategories?.(list);
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Failed to Load Categories',
        message: err?.message || 'Unable to fetch categories from server.',
      });
    } finally {
      setLoading(false);
    }
  }, [statusFilter, effectiveSearch, addToast, onSyncCategories]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCategories();
    }, effectiveSearch ? 250 : 0);
    const closeForm = () => {
    if (submitting) return;
    setModalOpen(false);
    setEditingItem(null);
  };

  if (modalOpen) {
    return (
      <div className="space-y-6">
        {/* Page-Wise Form Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={closeForm}
              disabled={submitting}
              className="mt-0.5 w-9 h-9 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-[#123C46] hover:bg-[#E8F5F1] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              title="Back to Categories"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                {editingItem ? 'Edit Category' : 'Add New Category'}
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Provide category title, image, description, and publication status.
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
            Back to Categories
          </button>
        </div>

        {/* Full-Page Form Card */}
        <div className="admin-card p-6">
          <form id="category-form" onSubmit={handleSave} className="space-y-5 max-w-3xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="admin-label">Category Name *</label>
                <input
                  type="text"
                  value={form.categoryname}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, categoryname: e.target.value }));
                    setErrors((p) => ({ ...p, categoryname: '' }));
                  }}
                  placeholder="e.g., Drip Irrigation"
                  className={`admin-input ${errors.categoryname ? 'admin-input--error' : ''}`}
                />
                {errors.categoryname && (
                  <p className="text-xs text-red-600 mt-1">{errors.categoryname}</p>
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
                rows={3}
                value={form.description}
                onChange={(e) => {
                  setForm((p) => ({ ...p, description: e.target.value }));
                  setErrors((p) => ({ ...p, description: '' }));
                }}
                placeholder="Precision drip irrigation systems"
                className={`admin-textarea ${errors.description ? 'admin-input--error' : ''}`}
              />
              {errors.description && (
                <p className="text-xs text-red-600 mt-1">{errors.description}</p>
              )}
            </div>

            <ImageUpload
              label="Category Image *"
              value={form.imagePreview}
              onChange={(val) => {
                setForm((p) => ({ ...p, imagePreview: val }));
                setErrors((p) => ({ ...p, image: '' }));
              }}
              onFileSelect={(file) => {
                setForm((p) => ({ ...p, imageFile: file }));
              }}
              error={errors.image}
            />

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={submitting}
                onClick={closeForm}
                className="admin-btn admin-btn-outline"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="admin-btn admin-btn-primary"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {editingItem ? 'Updating...' : 'Creating...'}
                  </>
                ) : editingItem ? (
                  'Update Category'
                ) : (
                  'Create Category'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return () => clearTimeout(timer);
  }, [fetchCategories, effectiveSearch]);

  useEffect(() => {
    if (triggerOpenNew) {
      openCreate();
      onClearTrigger?.();
    }
  }, [triggerOpenNew, onClearTrigger]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, globalSearch]);

  const paginated = items.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const openCreate = () => {
    setEditingItem(null);
    setForm(EMPTY_CATEGORY);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditingItem(cat);
    setForm({
      categoryname: cat.categoryname,
      description: cat.description,
      imagePreview: cat.image,
      imageFile: null,
      status: cat.status || 'active',
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!form.categoryname.trim()) next.categoryname = 'Category name is required';
    if (!form.description.trim()) next.description = 'Description is required';
    if (!editingItem && !form.imageFile) {
      next.image = 'Please upload a category image file';
    } else if (!form.imagePreview) {
      next.image = 'Please upload a category image';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const formData = new FormData();
    if (editingItem) {
      formData.append('id', editingItem.id);
    }
    formData.append('categoryname', form.categoryname.trim());
    formData.append('description', form.description.trim());
    formData.append('status', form.status);
    if (form.imageFile) {
      formData.append('categoryimage', form.imageFile);
    }

    setSubmitting(true);
    try {
      if (editingItem) {
        const res = await apiService.updateCategory(formData);
        addToast({
          type: 'success',
          title: 'Category Updated',
          message: res?.message || `"${form.categoryname}" has been updated.`,
        });
      } else {
        const res = await apiService.addCategory(formData);
        addToast({
          type: 'success',
          title: 'Category Created',
          message: res?.message || `"${form.categoryname}" has been added.`,
        });
      }
      setModalOpen(false);
      await fetchCategories();
    } catch (err) {
      addToast({
        type: 'error',
        title: editingItem ? 'Update Failed' : 'Create Failed',
        message: err?.message || 'Unable to save category.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      const res = await apiService.deleteCategory(deleteTarget.id);
      addToast({
        type: 'success',
        title: 'Category Deleted',
        message: res?.message || `"${deleteTarget.name}" has been removed.`,
      });
      await fetchCategories();
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Delete Failed',
        message: err?.message || 'Unable to delete category.',
      });
    }
  };

  const closeForm = () => {
    if (submitting) return;
    setModalOpen(false);
    setEditingItem(null);
  };

  if (modalOpen) {
    return (
      <div className="space-y-6">
        {/* Page-Wise Form Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={closeForm}
              disabled={submitting}
              className="mt-0.5 w-9 h-9 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-[#123C46] hover:bg-[#E8F5F1] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              title="Back to Categories"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                {editingItem ? 'Edit Category' : 'Add New Category'}
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Provide category title, image, description, and publication status.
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
            Back to Categories
          </button>
        </div>

        {/* Full-Page Form Card */}
        <div className="admin-card p-6">
          <form id="category-form" onSubmit={handleSave} className="space-y-5 max-w-3xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="admin-label">Category Name *</label>
                <input
                  type="text"
                  value={form.categoryname}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, categoryname: e.target.value }));
                    setErrors((p) => ({ ...p, categoryname: '' }));
                  }}
                  placeholder="e.g., Drip Irrigation"
                  className={`admin-input ${errors.categoryname ? 'admin-input--error' : ''}`}
                />
                {errors.categoryname && (
                  <p className="text-xs text-red-600 mt-1">{errors.categoryname}</p>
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
                rows={3}
                value={form.description}
                onChange={(e) => {
                  setForm((p) => ({ ...p, description: e.target.value }));
                  setErrors((p) => ({ ...p, description: '' }));
                }}
                placeholder="Precision drip irrigation systems"
                className={`admin-textarea ${errors.description ? 'admin-input--error' : ''}`}
              />
              {errors.description && (
                <p className="text-xs text-red-600 mt-1">{errors.description}</p>
              )}
            </div>

            <ImageUpload
              label="Category Image *"
              value={form.imagePreview}
              onChange={(val) => {
                setForm((p) => ({ ...p, imagePreview: val }));
                setErrors((p) => ({ ...p, image: '' }));
              }}
              onFileSelect={(file) => {
                setForm((p) => ({ ...p, imageFile: file }));
              }}
              error={errors.image}
            />

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={submitting}
                onClick={closeForm}
                className="admin-btn admin-btn-outline"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="admin-btn admin-btn-primary"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {editingItem ? 'Updating...' : 'Creating...'}
                  </>
                ) : editingItem ? (
                  'Update Category'
                ) : (
                  'Create Category'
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
          <h1 className="text-2xl font-extrabold text-slate-900">Category Management</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Organize irrigation product lines, thumbnails, and visibility status.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchCategories}
            disabled={loading}
            className="admin-btn admin-btn-outline"
            title="Refresh categories"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button type="button" onClick={openCreate} className="admin-btn admin-btn-primary">
            <Plus className="w-4 h-4" />
            Add Category
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="admin-card p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search categories by name or description..."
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
            aria-label="Filter categories by status"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Table Card */}
      <div className="admin-card overflow-hidden">
        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : paginated.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="No categories match your filters"
            description="Create a new irrigation category or reset your search filters."
            action={
              <button type="button" onClick={openCreate} className="admin-btn admin-btn-primary">
                <Plus className="w-4 h-4" />
                Add First Category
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
                    <th>Category</th>
                    <th>Description</th>
                    <th>Products</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((cat, idx) => {
                    const count = products.filter((p) => p.categoryId === cat.id).length;
                    const sNo = (currentPage - 1) * PAGE_SIZE + idx + 1;
                    const closeForm = () => {
    if (submitting) return;
    setModalOpen(false);
    setEditingItem(null);
  };

  if (modalOpen) {
    return (
      <div className="space-y-6">
        {/* Page-Wise Form Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={closeForm}
              disabled={submitting}
              className="mt-0.5 w-9 h-9 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-[#123C46] hover:bg-[#E8F5F1] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              title="Back to Categories"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                {editingItem ? 'Edit Category' : 'Add New Category'}
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Provide category title, image, description, and publication status.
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
            Back to Categories
          </button>
        </div>

        {/* Full-Page Form Card */}
        <div className="admin-card p-6">
          <form id="category-form" onSubmit={handleSave} className="space-y-5 max-w-3xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="admin-label">Category Name *</label>
                <input
                  type="text"
                  value={form.categoryname}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, categoryname: e.target.value }));
                    setErrors((p) => ({ ...p, categoryname: '' }));
                  }}
                  placeholder="e.g., Drip Irrigation"
                  className={`admin-input ${errors.categoryname ? 'admin-input--error' : ''}`}
                />
                {errors.categoryname && (
                  <p className="text-xs text-red-600 mt-1">{errors.categoryname}</p>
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
                rows={3}
                value={form.description}
                onChange={(e) => {
                  setForm((p) => ({ ...p, description: e.target.value }));
                  setErrors((p) => ({ ...p, description: '' }));
                }}
                placeholder="Precision drip irrigation systems"
                className={`admin-textarea ${errors.description ? 'admin-input--error' : ''}`}
              />
              {errors.description && (
                <p className="text-xs text-red-600 mt-1">{errors.description}</p>
              )}
            </div>

            <ImageUpload
              label="Category Image *"
              value={form.imagePreview}
              onChange={(val) => {
                setForm((p) => ({ ...p, imagePreview: val }));
                setErrors((p) => ({ ...p, image: '' }));
              }}
              onFileSelect={(file) => {
                setForm((p) => ({ ...p, imageFile: file }));
              }}
              error={errors.image}
            />

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={submitting}
                onClick={closeForm}
                className="admin-btn admin-btn-outline"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="admin-btn admin-btn-primary"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {editingItem ? 'Updating...' : 'Creating...'}
                  </>
                ) : editingItem ? (
                  'Update Category'
                ) : (
                  'Create Category'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
                      <tr key={cat.id}>
                        <td className="font-semibold text-slate-500">{sNo}</td>
                        <td>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEdit(cat)}
                              className="p-2 rounded-xl text-slate-500 hover:text-[#123C46] hover:bg-[#E8F5F1] transition-colors cursor-pointer"
                              title="Edit category"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(cat)}
                              className="p-2 rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                              title="Delete category"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center gap-3.5">
                            <img
                              src={cat.image}
                              alt={cat.name}
                              className="w-12 h-12 rounded-xl object-cover border border-slate-100 shrink-0 bg-slate-50"
                            />
                            <div>
                              <p className="font-bold text-slate-900">{cat.name}</p>
                              <p className="text-[11px] text-slate-400">
                                {cat.createdAt ? `Added ${cat.createdAt}` : `ID: ${cat.id}`}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="max-w-xs">
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                            {cat.description}
                          </p>
                        </td>
                        <td>
                          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-bold text-slate-700">
                            {count} items
                          </span>
                        </td>
                        <td>
                          <StatusBadge status={cat.status} />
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

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Category"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? Products linked to this category will remain unassigned until updated.`}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
