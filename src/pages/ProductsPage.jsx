import React, { useState, useEffect, useCallback } from 'react';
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
  ArrowLeft,
  RefreshCw,
  Loader2,
  ShieldCheck,
  Gauge,
  Droplets,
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

const safeParseJson = (value, fallback) => {
  if (value === null || value === undefined || value === '') return fallback;
  if (typeof value === 'object') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

const normalizeProduct = (item, categoryList = []) => {
  const rawSpecs = safeParseJson(item.specifications, {});
  const specsArray = Array.isArray(rawSpecs)
    ? rawSpecs
    : Object.entries(rawSpecs || {}).map(([label, value]) => ({
        label,
        value: String(value ?? ''),
      }));

  const rawFeatures = safeParseJson(item.features, []);
  const featuresArray = Array.isArray(rawFeatures) ? rawFeatures : [];

  const rawImages = safeParseJson(item.productimages, []);
  const productImagesResolved = Array.isArray(rawImages)
    ? rawImages.map((img) => resolveAssetUrl(img))
    : [];

  const matchedCat = categoryList.find(
    (c) => String(c.id) === String(item.categoryid ?? item.categoryId)
  );

  const categoryName =
    item.category?.categoryname ||
    matchedCat?.name ||
    matchedCat?.categoryname ||
    item.categoryName ||
    `Category #${item.categoryid ?? item.categoryId ?? '-'}`;

  return {
    id: item.id,
    categoryid: item.categoryid ?? item.categoryId ?? '',
    categoryId: item.categoryid ?? item.categoryId ?? '',
    categoryName,
    name: item.productname ?? item.name ?? '',
    productname: item.productname ?? item.name ?? '',
    image: resolveAssetUrl(item.thumnailimage ?? item.image ?? ''),
    thumnailimage: item.thumnailimage ?? '',
    productimages: productImagesResolved,
    radius: item.radius ?? '',
    precipitationrate: item.precipitationrate ?? '',
    shortdescription: item.shortdescription ?? '',
    description: item.description ?? '',
    specs: specsArray,
    features: featuresArray,
    keybenefits: item.keybenefits ?? '',
    warranty: item.warranty ?? '',
    status: (item.status || 'active').toLowerCase(),
    createdAt: (item.createdat || item.createdAt || '').slice(0, 10),
    updatedAt: (item.updatedat || item.updatedAt || '').slice(0, 10),
    category: item.category || null,
    user: item.user || null,
  };
};

const createEmptyProduct = (defaultCategoryId = '') => ({
  categoryid: defaultCategoryId ? String(defaultCategoryId) : '',
  productname: '',
  thumnailPreview: '',
  thumnailFile: null,
  productImagePreviews: [],
  productImageFiles: [],
  radius: '',
  precipitationrate: '',
  shortdescription: '',
  description: '',
  specs: [{ label: '', value: '' }],
  features: [''],
  keybenefits: '',
  warranty: '',
  status: 'active',
});

export default function ProductsPage({
  categories: initialCategories = [],
  onSyncProducts,
  onSyncCategories,
  globalSearch,
  triggerOpenNew,
  onClearTrigger,
}) {
  const { addToast } = useToast();
  const [items, setItems] = useState([]);
  const [categoryOptions, setCategoryOptions] = useState(initialCategories);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [viewMode, setViewMode] = useState('list');
  const [editingItem, setEditingItem] = useState(null);
  const [viewItem, setViewItem] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState(createEmptyProduct(initialCategories[0]?.id || ''));
  const [errors, setErrors] = useState({});

  const effectiveSearch = (search || globalSearch || '').trim();

  // Fetch live categories for dropdowns
  const fetchCategories = useCallback(async () => {
    try {
      const res = await apiService.getCategories({ status: '', search: '' });
      if (Array.isArray(res?.data)) {
        const mapped = res.data.map((c) => ({
          ...c,
          id: c.id,
          name: c.categoryname ?? c.name ?? '',
          categoryname: c.categoryname ?? c.name ?? '',
        }));
        setCategoryOptions(mapped);
        onSyncCategories?.(mapped);
        return mapped;
      }
    } catch {
      // Keep fallback categories if request fails
    }
    return initialCategories;
  }, [onSyncCategories]);

  // Fetch live products from POST /api/products/get-all
  const fetchProducts = useCallback(
    async (catsOverride) => {
      setLoading(true);
      try {
        const res = await apiService.getProducts({
          status: statusFilter,
          categoryid: categoryFilter,
          search: effectiveSearch,
        });
        const cats = catsOverride || categoryOptions;
        const list = Array.isArray(res?.data)
          ? res.data.map((p) => normalizeProduct(p, cats))
          : [];
        setItems(list);
        onSyncProducts?.(list);
      } catch (err) {
        addToast({
          type: 'error',
          title: 'Failed to Load Products',
          message: err?.message || 'Unable to fetch products from server.',
        });
      } finally {
        setLoading(false);
      }
    },
    [statusFilter, categoryFilter, effectiveSearch, addToast, onSyncProducts]
  );

  useEffect(() => {
    let active = true;
    (async () => {
      const cats = await fetchCategories();
      if (active) {
        await fetchProducts(cats);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts();
    }, effectiveSearch ? 250 : 0);
    return () => clearTimeout(timer);
  }, [statusFilter, categoryFilter, effectiveSearch]);

  useEffect(() => {
    if (triggerOpenNew) {
      openCreate();
      onClearTrigger?.();
    }
  }, [triggerOpenNew, onClearTrigger]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, categoryFilter, statusFilter, globalSearch]);

  const paginated = items.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const openCreate = () => {
    setEditingItem(null);
    setForm(createEmptyProduct(categoryOptions[0]?.id || ''));
    setErrors({});
    setViewMode('form');
  };

  const populateEditForm = (prod) => {
    setEditingItem(prod);
    setForm({
      categoryid: String(prod.categoryid ?? ''),
      productname: prod.productname || '',
      thumnailPreview: prod.image || '',
      thumnailFile: null,
      productImagePreviews: prod.productimages || [],
      productImageFiles: (prod.productimages || []).map(() => null),
      radius: prod.radius || '',
      precipitationrate: prod.precipitationrate || '',
      shortdescription: prod.shortdescription || '',
      description: prod.description || '',
      specs: prod.specs?.length ? prod.specs.map((s) => ({ ...s })) : [{ label: '', value: '' }],
      features: prod.features?.length ? [...prod.features] : [''],
      keybenefits: prod.keybenefits || '',
      warranty: prod.warranty || '',
      status: prod.status || 'active',
    });
    setErrors({});
    setViewMode('form');
  };

  const openEdit = async (prod) => {
    populateEditForm(prod);
    try {
      const res = await apiService.getProductDetails(prod.id);
      if (res?.data) {
        const fresh = normalizeProduct(res.data, categoryOptions);
        populateEditForm(fresh);
      }
    } catch {
      // Fallback to already populated row data
    }
  };

  const openDetails = async (prod) => {
    setViewItem(prod);
    setViewMode('details');
    setDetailsLoading(true);
    try {
      const res = await apiService.getProductDetails(prod.id);
      if (res?.data) {
        setViewItem(normalizeProduct(res.data, categoryOptions));
      }
    } catch (err) {
      addToast({
        type: 'warning',
        title: 'Details Notice',
        message: err?.message || 'Showing cached product details.',
      });
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeDetails = () => {
    setViewMode('list');
    setViewItem(null);
  };

  const closeForm = () => {
    if (submitting) return;
    setViewMode('list');
    setEditingItem(null);
  };

  const validate = () => {
    const next = {};
    if (!form.categoryid) next.categoryid = 'Please select a category';
    if (!form.productname.trim()) next.productname = 'Product name is required';
    if (!form.shortdescription.trim()) next.shortdescription = 'Short description is required';
    if (!form.description.trim()) next.description = 'Full description is required';
    if (!editingItem && !form.thumnailFile) {
      next.thumnailimage = 'Please upload a thumbnail image file';
    } else if (!form.thumnailPreview) {
      next.thumnailimage = 'Please upload a thumbnail image';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const specsObject = {};
    form.specs.forEach((s) => {
      if (s.label.trim() && s.value.trim()) {
        specsObject[s.label.trim()] = s.value.trim();
      }
    });
    const cleanedFeatures = form.features.map((f) => f.trim()).filter(Boolean);

    const formData = new FormData();
    if (editingItem) {
      formData.append('id', editingItem.id);
    }
    formData.append('categoryid', form.categoryid);
    formData.append('productname', form.productname.trim());
    if (form.thumnailFile) {
      formData.append('thumnailimage', form.thumnailFile);
    }
    form.productImageFiles.filter(Boolean).forEach((file) => {
      formData.append('productimages', file);
    });
    formData.append('radius', form.radius.trim());
    formData.append('precipitationrate', form.precipitationrate.trim());
    formData.append('shortdescription', form.shortdescription.trim());
    formData.append('description', form.description.trim());
    formData.append('specifications', JSON.stringify(specsObject));
    formData.append('features', JSON.stringify(cleanedFeatures));
    formData.append('keybenefits', form.keybenefits.trim());
    formData.append('warranty', form.warranty.trim());
    formData.append('status', form.status);

    setSubmitting(true);
    try {
      if (editingItem) {
        const res = await apiService.updateProduct(formData);
        addToast({
          type: 'success',
          title: 'Product Updated',
          message: res?.message || `"${form.productname}" updated successfully.`,
        });
      } else {
        const res = await apiService.addProduct(formData);
        addToast({
          type: 'success',
          title: 'Product Added',
          message: res?.message || `"${form.productname}" added to catalog.`,
        });
      }
      setViewMode('list');
      setEditingItem(null);
      await fetchProducts();
    } catch (err) {
      addToast({
        type: 'error',
        title: editingItem ? 'Update Failed' : 'Create Failed',
        message: err?.message || 'Unable to save product.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      const res = await apiService.deleteProduct(deleteTarget.id);
      addToast({
        type: 'success',
        title: 'Product Deleted',
        message: res?.message || `"${deleteTarget.name}" has been deleted.`,
      });
      await fetchProducts();
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Delete Failed',
        message: err?.message || 'Unable to delete product.',
      });
    }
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

  // PAGE-WISE PRODUCT DETAILS VIEW (/api/products/details)
  if (viewMode === 'details' && viewItem) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={closeDetails}
              className="mt-0.5 w-9 h-9 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-[#123C46] hover:bg-[#E8F5F1] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              title="Back to Products"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">{viewItem.name}</h1>
              <p className="text-sm text-slate-500 mt-0.5">{viewItem.categoryName}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <button type="button" onClick={closeDetails} className="admin-btn admin-btn-outline">
              <ArrowLeft className="w-4 h-4" />
              Back to Products
            </button>
            <button
              type="button"
              onClick={() => openEdit(viewItem)}
              className="admin-btn admin-btn-primary"
            >
              <Pencil className="w-4 h-4" />
              Edit Product
            </button>
          </div>
        </div>

        <div className="admin-card p-6 space-y-6">
          {detailsLoading && (
            <div className="flex items-center gap-2 text-xs text-[#269A91] font-semibold">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Loading full product details...
            </div>
          )}

          <div className="flex flex-col md:flex-row gap-6">
            <img
              src={viewItem.image}
              alt={viewItem.name}
              className="w-full md:w-56 h-56 rounded-2xl object-cover border border-slate-200 shrink-0 bg-slate-50"
            />
            <div className="space-y-3.5 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <StatusBadge status={viewItem.status} />
                <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#E8F5F1] text-[#123C46] text-xs font-semibold">
                  {viewItem.categoryName}
                </span>
                {viewItem.createdAt && (
                  <span className="text-xs font-medium text-slate-400">
                    Added {viewItem.createdAt}
                  </span>
                )}
              </div>

              {viewItem.shortdescription && (
                <p className="text-base font-bold text-[#123C46]">{viewItem.shortdescription}</p>
              )}

              <p className="text-sm text-slate-700 leading-relaxed">{viewItem.description}</p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                {viewItem.radius && (
                  <div className="px-3.5 py-2.5 rounded-xl bg-[#E8F5F1]/75 border border-[#8BCBC1]/40 text-xs">
                    <span className="text-slate-500 flex items-center gap-1">
                      <Gauge className="w-3.5 h-3.5 text-[#269A91]" /> Radius
                    </span>
                    <span className="font-bold text-[#123C46] text-sm mt-0.5 block">
                      {viewItem.radius}
                    </span>
                  </div>
                )}
                {viewItem.precipitationrate && (
                  <div className="px-3.5 py-2.5 rounded-xl bg-[#E8F5F1]/75 border border-[#8BCBC1]/40 text-xs">
                    <span className="text-slate-500 flex items-center gap-1">
                      <Droplets className="w-3.5 h-3.5 text-[#269A91]" /> Precipitation Rate
                    </span>
                    <span className="font-bold text-[#123C46] text-sm mt-0.5 block">
                      {viewItem.precipitationrate}
                    </span>
                  </div>
                )}
                {viewItem.warranty && (
                  <div className="px-3.5 py-2.5 rounded-xl bg-[#E8F5F1]/75 border border-[#8BCBC1]/40 text-xs">
                    <span className="text-slate-500 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#B69A62]" /> Warranty
                    </span>
                    <span className="font-bold text-[#123C46] text-sm mt-0.5 block">
                      {viewItem.warranty}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {viewItem.productimages?.length > 0 && (
            <div>
              <h4 className="text-sm font-bold text-slate-900 mb-3">Product Gallery</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                {viewItem.productimages.map((imgUrl, idx) => (
                  <img
                    key={idx}
                    src={imgUrl}
                    alt={`${viewItem.name} ${idx + 1}`}
                    className="w-full h-24 object-cover rounded-xl border border-slate-200 bg-slate-50"
                  />
                ))}
              </div>
            </div>
          )}

          {viewItem.keybenefits && (
            <div className="p-4 rounded-2xl bg-[#E8F5F1]/60 border border-[#8BCBC1]/50">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#176B70]">
                Key Benefits
              </span>
              <p className="text-sm text-slate-800 mt-1 leading-relaxed">{viewItem.keybenefits}</p>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {viewItem.specs?.length > 0 && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                <h4 className="text-sm font-bold text-slate-900 mb-3">
                  Technical Specifications
                </h4>
                <div className="space-y-2">
                  {viewItem.specs.map((s, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white border border-slate-100 text-xs"
                    >
                      <span className="text-slate-500 font-medium capitalize">{s.label}</span>
                      <span className="font-bold text-slate-900">{s.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {viewItem.features?.length > 0 && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                <h4 className="text-sm font-bold text-slate-900 mb-3">Key Features</h4>
                <ul className="space-y-2.5">
                  {viewItem.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-[#269A91] shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {viewItem.user && (
            <div className="pt-4 border-t border-slate-100 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2">
              <span>
                Created by <strong className="text-slate-700">{viewItem.user.name}</strong> (
                {viewItem.user.email})
              </span>
              {viewItem.updatedAt && <span>Last updated {viewItem.updatedAt}</span>}
            </div>
          )}
        </div>
      </div>
    );
  }

  // PAGE-WISE ADD / EDIT FORM VIEW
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
              title="Back to Products"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                {editingItem ? 'Edit Product' : 'Add New Product'}
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Enter product details, images, hydraulic parameters, specifications, and features.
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
            Back to Products
          </button>
        </div>

        <div className="admin-card p-6">
          <form id="product-form" onSubmit={handleSave} className="space-y-5 max-w-4xl">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="admin-label">Category *</label>
                <select
                  value={form.categoryid}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, categoryid: e.target.value }));
                    setErrors((p) => ({ ...p, categoryid: '' }));
                  }}
                  className={`admin-select ${errors.categoryid ? 'admin-input--error' : ''}`}
                >
                  <option value="">Select Category</option>
                  {categoryOptions.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name || c.categoryname}
                    </option>
                  ))}
                </select>
                {errors.categoryid && (
                  <p className="text-xs text-red-600 mt-1">{errors.categoryid}</p>
                )}
              </div>

              <div>
                <label className="admin-label">Product Name *</label>
                <input
                  type="text"
                  value={form.productname}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, productname: e.target.value }));
                    setErrors((p) => ({ ...p, productname: '' }));
                  }}
                  placeholder="e.g., Pop-Up Rotor Sprinkler"
                  className={`admin-input ${errors.productname ? 'admin-input--error' : ''}`}
                />
                {errors.productname && (
                  <p className="text-xs text-red-600 mt-1">{errors.productname}</p>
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

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="admin-label">Radius</label>
                <input
                  type="text"
                  value={form.radius}
                  onChange={(e) => setForm((p) => ({ ...p, radius: e.target.value }))}
                  placeholder="e.g., 5m - 15m"
                  className="admin-input"
                />
              </div>

              <div>
                <label className="admin-label">Precipitation Rate</label>
                <input
                  type="text"
                  value={form.precipitationrate}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, precipitationrate: e.target.value }))
                  }
                  placeholder="e.g., 12 mm/hr"
                  className="admin-input"
                />
              </div>

              <div>
                <label className="admin-label">Warranty</label>
                <input
                  type="text"
                  value={form.warranty}
                  onChange={(e) => setForm((p) => ({ ...p, warranty: e.target.value }))}
                  placeholder="e.g., 5 Years"
                  className="admin-input"
                />
              </div>
            </div>

            <div>
              <label className="admin-label">Short Description *</label>
              <input
                type="text"
                value={form.shortdescription}
                onChange={(e) => {
                  setForm((p) => ({ ...p, shortdescription: e.target.value }));
                  setErrors((p) => ({ ...p, shortdescription: '' }));
                }}
                placeholder="e.g., Heavy-duty gear-driven rotor sprinkler"
                className={`admin-input ${errors.shortdescription ? 'admin-input--error' : ''}`}
              />
              {errors.shortdescription && (
                <p className="text-xs text-red-600 mt-1">{errors.shortdescription}</p>
              )}
            </div>

            <div>
              <label className="admin-label">Full Description *</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => {
                  setForm((p) => ({ ...p, description: e.target.value }));
                  setErrors((p) => ({ ...p, description: '' }));
                }}
                placeholder="Full description for turf and commercial landscape irrigation."
                className={`admin-textarea ${errors.description ? 'admin-input--error' : ''}`}
              />
              {errors.description && (
                <p className="text-xs text-red-600 mt-1">{errors.description}</p>
              )}
            </div>

            <div>
              <label className="admin-label">Key Benefits</label>
              <textarea
                rows={2}
                value={form.keybenefits}
                onChange={(e) => setForm((p) => ({ ...p, keybenefits: e.target.value }))}
                placeholder="e.g., Uniform water distribution with low water waste"
                className="admin-textarea"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <ImageUpload
                label="Thumbnail Image *"
                value={form.thumnailPreview}
                onChange={(val) => {
                  setForm((p) => ({ ...p, thumnailPreview: val }));
                  setErrors((p) => ({ ...p, thumnailimage: '' }));
                }}
                onFileSelect={(file) => setForm((p) => ({ ...p, thumnailFile: file }))}
                error={errors.thumnailimage}
              />

              <ImageUpload
                label="Product Gallery Images (Multiple)"
                multiple
                value={form.productImagePreviews}
                onChange={(vals) => setForm((p) => ({ ...p, productImagePreviews: vals }))}
                onFileSelect={(files) =>
                  setForm((p) => ({
                    ...p,
                    productImageFiles: [...p.productImageFiles, ...files],
                  }))
                }
                onRemoveIndex={(idx) =>
                  setForm((p) => ({
                    ...p,
                    productImageFiles: p.productImageFiles.filter((_, i) => i !== idx),
                  }))
                }
                hint="Select multiple product photos"
              />
            </div>

            {/* Technical Specifications */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Technical Specifications</h4>
                  <p className="text-xs text-slate-500">
                    Key-value pairs (e.g., pressure: 30-70 PSI, inlet: 3/4 inch)
                  </p>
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
                      placeholder="Key (e.g., pressure)"
                      className="admin-input flex-1"
                    />
                    <input
                      type="text"
                      value={spec.value}
                      onChange={(e) => updateSpec(idx, 'value', e.target.value)}
                      placeholder="Value (e.g., 30-70 PSI)"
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
            <div className="p-4 rounded-2xl bg-[#E8F5F1]/60 border border-[#8BCBC1]/50 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-[#123C46]">Product Features</h4>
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
                      placeholder="e.g., Adjustable arc"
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
                  'Save Changes'
                ) : (
                  'Create Product'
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
          <h1 className="text-2xl font-extrabold text-slate-900">Products Management</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage irrigation products, specifications, hydraulic rates, and features.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => fetchProducts()}
            disabled={loading}
            className="admin-btn admin-btn-outline"
            title="Refresh products"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button type="button" onClick={openCreate} className="admin-btn admin-btn-primary">
            <Plus className="w-4 h-4" />
            Add Product
          </button>
        </div>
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
            <option value="">All Categories</option>
            {categoryOptions.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name || c.categoryname}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="admin-select w-36"
            aria-label="Filter products by status"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Product Listing Table */}
      <div className="admin-card overflow-hidden">
        {loading ? (
          <LoadingSkeleton rows={5} />
        ) : paginated.length === 0 ? (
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
                    <th className="w-16">S.No</th>
                    <th>Actions</th>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Specs &amp; Warranty</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((prod, idx) => {
                    const sNo = (currentPage - 1) * PAGE_SIZE + idx + 1;
                    return (
                      <tr key={prod.id}>
                        <td className="font-semibold text-slate-500">{sNo}</td>
                        <td>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openDetails(prod)}
                              className="p-2 rounded-xl text-slate-500 hover:text-[#269A91] hover:bg-[#E8F5F1] transition-colors cursor-pointer"
                              title="View product details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEdit(prod)}
                              className="p-2 rounded-xl text-slate-500 hover:text-[#123C46] hover:bg-[#E8F5F1] transition-colors cursor-pointer"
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
                        <td>
                          <div className="flex items-center gap-3.5">
                            <img
                              src={prod.image}
                              alt={prod.name}
                              className="w-12 h-12 rounded-xl object-cover border border-slate-100 shrink-0 bg-slate-50"
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate max-w-[230px]">
                                {prod.name}
                              </p>
                              <p className="text-xs text-slate-500 truncate max-w-[250px]">
                                {prod.shortdescription || prod.description}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#E8F5F1] text-[#123C46] text-xs font-semibold">
                            {prod.categoryName}
                          </span>
                        </td>
                        <td className="text-xs text-slate-600">
                          <div>{prod.specs?.length || 0} specs · {prod.features?.length || 0} features</div>
                          {(prod.radius || prod.warranty) && (
                            <div className="text-[11px] text-slate-400 mt-0.5">
                              {[prod.radius, prod.warranty].filter(Boolean).join(' · ')}
                            </div>
                          )}
                        </td>
                        <td>
                          <StatusBadge status={prod.status} />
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
        title="Delete Product"
        message={`Are you sure you want to permanently remove "${deleteTarget?.name}" from the catalog?`}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
