import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  Package,
  Filter,
  CheckCircle2,
  X,
} from 'lucide-react';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Pagination from '../components/ui/Pagination';
import ImageUpload from '../components/ui/ImageUpload';
import StatusBadge from '../components/ui/StatusBadge';
import EmptyState from '../components/ui/EmptyState';
import { useToast } from '../components/ui/ToastProvider';

const PAGE_SIZE = 5;

const createEmptyProduct = (defaultCategoryId = '') => ({
  name: '',
  categoryId: defaultCategoryId,
  status: 'Active',
  image: '',
  description: '',
  specs: [{ label: '', value: '' }],
  features: [''],
  seoTitle: '',
  seoDescription: '',
});

export default function ProductsPage({
  products,
  categories,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  globalSearch,
  triggerOpenNew,
  onClearTrigger,
}) {
  const { addToast } = useToast();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [viewItem, setViewItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState(createEmptyProduct(categories[0]?.id || ''));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (triggerOpenNew) {
      openCreate();
      onClearTrigger?.();
    }
  }, [triggerOpenNew, onClearTrigger]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, categoryFilter, statusFilter, globalSearch]);

  const effectiveSearch = (search || globalSearch || '').trim().toLowerCase();

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        !effectiveSearch ||
        p.name.toLowerCase().includes(effectiveSearch) ||
        p.categoryName.toLowerCase().includes(effectiveSearch) ||
        p.description.toLowerCase().includes(effectiveSearch);
      const matchesCat = categoryFilter === 'All' || p.categoryId === categoryFilter;
      const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
      return matchesSearch && matchesCat && matchesStatus;
    });
  }, [products, effectiveSearch, categoryFilter, statusFilter]);

  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const openCreate = () => {
    setEditingItem(null);
    setForm(createEmptyProduct(categories[0]?.id || ''));
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (prod) => {
    setEditingItem(prod);
    setForm({
      name: prod.name,
      categoryId: prod.categoryId,
      status: prod.status,
      image: prod.image,
      description: prod.description,
      specs: prod.specs?.length ? prod.specs.map((s) => ({ ...s })) : [{ label: '', value: '' }],
      features: prod.features?.length ? [...prod.features] : [''],
      seoTitle: prod.seoTitle || '',
      seoDescription: prod.seoDescription || '',
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Product name is required';
    if (!form.categoryId) next.categoryId = 'Please select a category';
    if (!form.description.trim()) next.description = 'Product description is required';
    if (!form.image) next.image = 'Please upload a product image';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const categoryObj = categories.find((c) => c.id === form.categoryId);
    const cleanedSpecs = form.specs.filter((s) => s.label.trim() && s.value.trim());
    const cleanedFeatures = form.features.filter((f) => f.trim());

    const payload = {
      ...form,
      categoryName: categoryObj?.name || 'Uncategorized',
      specs: cleanedSpecs,
      features: cleanedFeatures,
      seoTitle: form.seoTitle.trim() || `${form.name} | Design Irrigation`,
      seoDescription: form.seoDescription.trim() || form.description.slice(0, 155),
    };

    if (editingItem) {
      onUpdateProduct({ ...editingItem, ...payload });
      addToast({
        type: 'success',
        title: 'Product Updated',
        message: `"${form.name}" specifications and details saved.`,
      });
    } else {
      onAddProduct({
        ...payload,
        id: `prod-${Date.now()}`,
        createdAt: new Date().toISOString().slice(0, 10),
      });
      addToast({
        type: 'success',
        title: 'Product Added',
        message: `"${form.name}" is now in the catalog.`,
      });
    }
    setModalOpen(false);
  };

  // Dynamic Specs & Features helpers
  const updateSpec = (index, key, val) => {
    setForm((prev) => {
      const copy = [...prev.specs];
      copy[index] = { ...copy[index], [key]: val };
      return { ...prev, specs: copy };
    });
  };

  const addSpecRow = () => {
    setForm((prev) => ({ ...prev, specs: [...prev.specs, { label: '', value: '' }] }));
  };

  const removeSpecRow = (index) => {
    setForm((prev) => ({
      ...prev,
      specs: prev.specs.length > 1 ? prev.specs.filter((_, i) => i !== index) : prev.specs,
    }));
  };

  const updateFeature = (index, val) => {
    setForm((prev) => {
      const copy = [...prev.features];
      copy[index] = val;
      return { ...prev, features: copy };
    });
  };

  const addFeatureRow = () => {
    setForm((prev) => ({ ...prev, features: [...prev.features, ''] }));
  };

  const removeFeatureRow = (index) => {
    setForm((prev) => ({
      ...prev,
      features: prev.features.length > 1 ? prev.features.filter((_, i) => i !== index) : prev.features,
    }));
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Products Management</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage irrigation products, technical specifications, features, and SEO metadata.
          </p>
        </div>

        <button type="button" onClick={openCreate} className="admin-btn admin-btn-primary">
          <Plus className="w-4 h-4" />
          Add Product
        </button>
      </div>

      {/* Filters */}
      <div className="admin-card p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by name, category, or description..."
            className="admin-input pl-10"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Filter className="w-3.5 h-3.5" />
            <span>Filter:</span>
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="admin-select w-48"
            aria-label="Filter products by category"
          >
            <option value="All">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="admin-select w-36"
            aria-label="Filter products by status"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Product Listing Table */}
      <div className="admin-card overflow-hidden">
        {paginated.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No products found"
            description="No irrigation products match your current filters."
            action={
              <button type="button" onClick={openCreate} className="admin-btn admin-btn-primary">
                <Plus className="w-4 h-4" />
                Add Product
              </button>
            }
          />
        ) : (
          <div className="p-5 pt-2">
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Specs</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((prod) => (
                    <tr key={prod.id}>
                      <td>
                        <div className="flex items-center gap-3.5">
                          <img
                            src={prod.image}
                            alt={prod.name}
                            className="w-12 h-12 rounded-xl object-cover border border-slate-100 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 truncate max-w-[230px]">
                              {prod.name}
                            </p>
                            <p className="text-xs text-slate-500 truncate max-w-[250px]">
                              {prod.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-emerald-50 text-[#14532D] text-xs font-semibold">
                          {prod.categoryName}
                        </span>
                      </td>
                      <td className="text-xs text-slate-600">
                        {prod.specs?.length || 0} specs · {prod.features?.length || 0} features
                      </td>
                      <td>
                        <StatusBadge status={prod.status} />
                      </td>
                      <td>
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setViewItem(prod)}
                            className="p-2 rounded-xl text-slate-500 hover:text-[#22A447] hover:bg-emerald-50 transition-colors cursor-pointer"
                            title="View product details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(prod)}
                            className="p-2 rounded-xl text-slate-500 hover:text-[#14532D] hover:bg-emerald-50 transition-colors cursor-pointer"
                            title="Edit product"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(prod)}
                            className="p-2 rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                            title="Delete product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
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

      {/* Add / Edit Product Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Product' : 'Add New Product'}
        subtitle="Enter product details, technical specifications, features, and SEO metadata."
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="admin-btn admin-btn-outline"
            >
              Cancel
            </button>
            <button type="submit" form="product-form" className="admin-btn admin-btn-primary">
              {editingItem ? 'Save Changes' : 'Create Product'}
            </button>
          </>
        }
      >
        <form id="product-form" onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="admin-label">Product Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => {
                  setForm((p) => ({ ...p, name: e.target.value }));
                  setErrors((p) => ({ ...p, name: '' }));
                }}
                placeholder="e.g., AquaFlow PC Inline Dripper 16mm"
                className={`admin-input ${errors.name ? 'admin-input--error' : ''}`}
              />
              {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="admin-label">Category *</label>
              <select
                value={form.categoryId}
                onChange={(e) => {
                  setForm((p) => ({ ...p, categoryId: e.target.value }));
                  setErrors((p) => ({ ...p, categoryId: '' }));
                }}
                className={`admin-select ${errors.categoryId ? 'admin-input--error' : ''}`}
              >
                <option value="">Select Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {errors.categoryId && (
                <p className="text-xs text-red-600 mt-1">{errors.categoryId}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="admin-label">Product Description *</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => {
                  setForm((p) => ({ ...p, description: e.target.value }));
                  setErrors((p) => ({ ...p, description: '' }));
                }}
                placeholder="Detailed description of irrigation product performance and applications..."
                className={`admin-textarea ${errors.description ? 'admin-input--error' : ''}`}
              />
              {errors.description && (
                <p className="text-xs text-red-600 mt-1">{errors.description}</p>
              )}
            </div>

            <div>
              <label className="admin-label">Publication Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                className="admin-select"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <ImageUpload
            label="Product Image *"
            value={form.image}
            onChange={(val) => {
              setForm((p) => ({ ...p, image: val }));
              setErrors((p) => ({ ...p, image: '' }));
            }}
            error={errors.image}
          />

          {/* Technical Specifications */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Technical Specifications</h4>
                <p className="text-xs text-slate-500">Add parameter & value pairs</p>
              </div>
              <button
                type="button"
                onClick={addSpecRow}
                className="admin-btn admin-btn-outline text-xs py-1.5 px-3"
              >
                <Plus className="w-3.5 h-3.5" /> Add Spec
              </button>
            </div>

            <div className="space-y-2">
              {form.specs.map((spec, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={spec.label}
                    onChange={(e) => updateSpec(idx, 'label', e.target.value)}
                    placeholder="Parameter (e.g., Flow Rate)"
                    className="admin-input flex-1"
                  />
                  <input
                    type="text"
                    value={spec.value}
                    onChange={(e) => updateSpec(idx, 'value', e.target.value)}
                    placeholder="Value (e.g., 4.0 LPH)"
                    className="admin-input flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => removeSpecRow(idx)}
                    className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    aria-label="Remove specification"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Product Features */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Product Features</h4>
                <p className="text-xs text-slate-500">Key selling points shown on product page</p>
              </div>
              <button
                type="button"
                onClick={addFeatureRow}
                className="admin-btn admin-btn-outline text-xs py-1.5 px-3"
              >
                <Plus className="w-3.5 h-3.5" /> Add Feature
              </button>
            </div>

            <div className="space-y-2">
              {form.features.map((feat, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={feat}
                    onChange={(e) => updateFeature(idx, e.target.value)}
                    placeholder="e.g., UV stabilized virgin polymer construction"
                    className="admin-input flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => removeFeatureRow(idx)}
                    className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    aria-label="Remove feature"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* SEO Fields */}
          <div className="p-4 rounded-2xl bg-emerald-50/40 border border-emerald-100 space-y-3">
            <h4 className="text-sm font-bold text-[#14532D]">Product SEO Fields</h4>
            <div>
              <label className="admin-label">SEO Meta Title</label>
              <input
                type="text"
                value={form.seoTitle}
                onChange={(e) => setForm((p) => ({ ...p, seoTitle: e.target.value }))}
                placeholder="Defaults to Product Name | Design Irrigation"
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">SEO Meta Description</label>
              <textarea
                rows={2}
                value={form.seoDescription}
                onChange={(e) => setForm((p) => ({ ...p, seoDescription: e.target.value }))}
                placeholder="Search engine snippet description..."
                className="admin-textarea"
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* View Product Details Modal */}
      <Modal
        isOpen={Boolean(viewItem)}
        onClose={() => setViewItem(null)}
        title={viewItem?.name || 'Product Details'}
        subtitle={viewItem?.categoryName}
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setViewItem(null)}
              className="admin-btn admin-btn-outline"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                const target = viewItem;
                setViewItem(null);
                openEdit(target);
              }}
              className="admin-btn admin-btn-primary"
            >
              <Pencil className="w-4 h-4" /> Edit Product
            </button>
          </>
        }
      >
        {viewItem && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-5">
              <img
                src={viewItem.image}
                alt={viewItem.name}
                className="w-full sm:w-44 h-44 rounded-2xl object-cover border border-slate-200 shrink-0"
              />
              <div className="space-y-3 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={viewItem.status} />
                  <span className="text-xs font-medium text-slate-400">
                    Added {viewItem.createdAt}
                  </span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">{viewItem.description}</p>
              </div>
            </div>

            {viewItem.specs?.length > 0 && (
              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-2.5">
                  Technical Specifications
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {viewItem.specs.map((s, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                    >
                      <span className="text-slate-500 font-medium">{s.label}</span>
                      <span className="font-bold text-slate-900">{s.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {viewItem.features?.length > 0 && (
              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-2.5">Key Features</h4>
                <ul className="space-y-2">
                  {viewItem.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-[#22A447] shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                SEO Metadata
              </span>
              <p className="text-sm font-semibold text-blue-700">{viewItem.seoTitle}</p>
              <p className="text-xs text-slate-600">{viewItem.seoDescription}</p>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Product"
        message={`Are you sure you want to permanently remove "${deleteTarget?.name}" from the catalog?`}
        onConfirm={() => {
          onDeleteProduct(deleteTarget.id);
          addToast({
            type: 'success',
            title: 'Product Deleted',
            message: `"${deleteTarget.name}" has been deleted.`,
          });
        }}
      />
    </div>
  );
}
