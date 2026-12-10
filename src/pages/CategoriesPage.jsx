import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Search, Pencil, Trash2, FolderKanban, Filter } from 'lucide-react';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Pagination from '../components/ui/Pagination';
import ImageUpload from '../components/ui/ImageUpload';
import StatusBadge from '../components/ui/StatusBadge';
import EmptyState from '../components/ui/EmptyState';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import { useToast } from '../components/ui/ToastProvider';

const PAGE_SIZE = 5;

const EMPTY_CATEGORY = {
  name: '',
  description: '',
  image: '',
  status: 'Active',
};

export default function CategoriesPage({
  categories,
  products,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  globalSearch,
  triggerOpenNew,
  onClearTrigger,
}) {
  const { addToast } = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_CATEGORY);
  const [errors, setErrors] = useState({});

  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    if (triggerOpenNew) {
      openCreate();
      onClearTrigger?.();
    }
  }, [triggerOpenNew, onClearTrigger]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, globalSearch]);

  const effectiveSearch = (search || globalSearch || '').trim().toLowerCase();

  const filtered = useMemo(() => {
    return categories.filter((cat) => {
      const matchesSearch =
        !effectiveSearch ||
        cat.name.toLowerCase().includes(effectiveSearch) ||
        cat.description.toLowerCase().includes(effectiveSearch);
      const matchesStatus = statusFilter === 'All' || cat.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [categories, effectiveSearch, statusFilter]);

  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const openCreate = () => {
    setEditingItem(null);
    setForm(EMPTY_CATEGORY);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditingItem(cat);
    setForm({
      name: cat.name,
      description: cat.description,
      image: cat.image,
      status: cat.status,
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Category name is required';
    if (!form.description.trim()) next.description = 'Description is required';
    if (!form.image) next.image = 'Please upload a category image';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (editingItem) {
      onUpdateCategory({ ...editingItem, ...form });
      addToast({
        type: 'success',
        title: 'Category Updated',
        message: `"${form.name}" has been updated.`,
      });
    } else {
      onAddCategory({
        ...form,
        id: `cat-${Date.now()}`,
        createdAt: new Date().toISOString().slice(0, 10),
      });
      addToast({
        type: 'success',
        title: 'Category Created',
        message: `"${form.name}" has been added to catalog categories.`,
      });
    }
    setModalOpen(false);
  };

  const handleToggleRefresh = (val) => {
    setLoading(true);
    setStatusFilter(val);
    setTimeout(() => setLoading(false), 180);
  };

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

        <button type="button" onClick={openCreate} className="admin-btn admin-btn-primary">
          <Plus className="w-4 h-4" />
          Add Category
        </button>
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
            onChange={(e) => handleToggleRefresh(e.target.value)}
            className="admin-select w-36"
            aria-label="Filter categories by status"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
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
                    <th>Category</th>
                    <th>Description</th>
                    <th>Products</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((cat) => {
                    const count = products.filter((p) => p.categoryId === cat.id).length;
                    return (
                      <tr key={cat.id}>
                        <td>
                          <div className="flex items-center gap-3.5">
                            <img
                              src={cat.image}
                              alt={cat.name}
                              className="w-12 h-12 rounded-xl object-cover border border-slate-100 shrink-0"
                            />
                            <div>
                              <p className="font-bold text-slate-900">{cat.name}</p>
                              <p className="text-[11px] text-slate-400">Added {cat.createdAt}</p>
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
                        <td>
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEdit(cat)}
                              className="p-2 rounded-xl text-slate-500 hover:text-[#14532D] hover:bg-emerald-50 transition-colors cursor-pointer"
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
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={currentPage}
              totalItems={filtered.length}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>

      {/* Add / Edit Category Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Category' : 'Add New Category'}
        subtitle="Provide category title, image, description, and publication status."
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="admin-btn admin-btn-outline"
            >
              Cancel
            </button>
            <button type="submit" form="category-form" className="admin-btn admin-btn-primary">
              {editingItem ? 'Update Category' : 'Create Category'}
            </button>
          </>
        }
      >
        <form id="category-form" onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="admin-label">Category Name *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => {
                setForm((p) => ({ ...p, name: e.target.value }));
                setErrors((p) => ({ ...p, name: '' }));
              }}
              placeholder="e.g., Drip Irrigation Systems"
              className={`admin-input ${errors.name ? 'admin-input--error' : ''}`}
            />
            {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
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
              placeholder="Brief summary of products in this category..."
              className={`admin-textarea ${errors.description ? 'admin-input--error' : ''}`}
            />
            {errors.description && (
              <p className="text-xs text-red-600 mt-1">{errors.description}</p>
            )}
          </div>

          <div>
            <label className="admin-label">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              className="admin-select"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <ImageUpload
            label="Category Image *"
            value={form.image}
            onChange={(val) => {
              setForm((p) => ({ ...p, image: val }));
              setErrors((p) => ({ ...p, image: '' }));
            }}
            error={errors.image}
          />
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Category"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? Products linked to this category will remain unassigned until updated.`}
        onConfirm={() => {
          onDeleteCategory(deleteTarget.id);
          addToast({
            type: 'success',
            title: 'Category Deleted',
            message: `"${deleteTarget.name}" has been removed.`,
          });
        }}
      />
    </div>
  );
}
