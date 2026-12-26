import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Link2,
  Filter,
  ArrowLeft,
  RefreshCw,
  Loader2,
  CheckSquare,
  Square,
  X,
} from 'lucide-react';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Pagination from '../components/ui/Pagination';
import StatusBadge from '../components/ui/StatusBadge';
import EmptyState from '../components/ui/EmptyState';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import { useToast } from '../components/ui/ToastProvider';
import { apiService, resolveAssetUrl } from '../api/api_service';

const PAGE_SIZE = 5;

export default function ApplicationProductsPage({ globalSearch }) {
  const { addToast } = useToast();
  const [applications, setApplications] = useState([]);
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [items, setItems] = useState([]);

  const [selectedAppFilter, setSelectedAppFilter] = useState('');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [viewMode, setViewMode] = useState('list'); // 'list' | 'assign' | 'edit'
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Assign Form State (supports searching products with >= 3 chars & selecting multiple)
  const [assignAppId, setAssignAppId] = useState('');
  const [assignSearch, setAssignSearch] = useState('');
  const [assignProductResults, setAssignProductResults] = useState([]);
  const [assignSearching, setAssignSearching] = useState(false);
  const [selectedProductsMap, setSelectedProductsMap] = useState({}); // { [productId]: productName }

  // Edit Form State (single record update)
  const [editForm, setEditForm] = useState({
    id: '',
    applicationid: '',
    productid: '',
    productname: '',
  });
  const [errors, setErrors] = useState({});

  const loadLookups = useCallback(async () => {
    try {
      const [appsRes, prodsRes] = await Promise.all([
        apiService.getApplications({ status: '', search: '' }),
        apiService.getProducts({ status: '', categoryid: '', search: '' }),
      ]);
      const appList = Array.isArray(appsRes?.data) ? appsRes.data : [];
      const prodList = Array.isArray(prodsRes?.data) ? prodsRes.data : [];
      setApplications(appList);
      setCatalogProducts(prodList);
      return { appList, prodList };
    } catch {
      return { appList: [], prodList: [] };
    }
  }, []);

  const fetchAssignedProducts = useCallback(
    async (appIdOverride) => {
      setLoading(true);
      try {
        const appId = appIdOverride !== undefined ? appIdOverride : selectedAppFilter;
        const res = await apiService.getApplicationProducts({
          applicationid: appId,
        });
        const list = Array.isArray(res?.data) ? res.data : [];
        setItems(list);
      } catch (err) {
        addToast({
          type: 'error',
          title: 'Failed to Load Assigned Products',
          message: err?.message || 'Unable to fetch assigned application products.',
        });
      } finally {
        setLoading(false);
      }
    },
    [selectedAppFilter, addToast]
  );

  useEffect(() => {
    let active = true;
    (async () => {
      const { appList } = await loadLookups();
      if (!active) return;
      const defaultAppId = appList[0]?.id ? String(appList[0].id) : '';
      setSelectedAppFilter(defaultAppId);
      setAssignAppId(defaultAppId);
      await fetchAssignedProducts(defaultAppId);
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedAppFilter, globalSearch]);

  const effectiveSearch = (search || globalSearch || '').trim().toLowerCase();

  const filtered = useMemo(() => {
    return items.filter((row) => {
      if (!effectiveSearch) return true;
      const appName = (row.application?.applicationname || '').toLowerCase();
      const prodName = (row.productname || row.product?.productname || '').toLowerCase();
      return appName.includes(effectiveSearch) || prodName.includes(effectiveSearch);
    });
  }, [items, effectiveSearch]);

  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const openAssignForm = () => {
    setAssignAppId(selectedAppFilter || (applications[0]?.id ? String(applications[0].id) : ''));
    setSelectedProductsMap({});
    setAssignSearch('');
    setAssignProductResults([]);
    setAssignSearching(false);
    setErrors({});
    setViewMode('assign');
  };

  // Search products via POST /api/products/get-all once 3+ characters are entered
  useEffect(() => {
    if (viewMode !== 'assign') return;
    const query = assignSearch.trim();
    if (query.length < 3) {
      setAssignProductResults([]);
      setAssignSearching(false);
      return;
    }

    let cancelled = false;
    setAssignSearching(true);
    const timer = setTimeout(async () => {
      try {
        const res = await apiService.searchProducts(query);
        if (!cancelled) {
          setAssignProductResults(Array.isArray(res?.data) ? res.data : []);
        }
      } catch (err) {
        if (!cancelled) {
          setAssignProductResults([]);
          addToast({
            type: 'error',
            title: 'Product Search Failed',
            message: err?.message || 'Unable to search products.',
          });
        }
      } finally {
        if (!cancelled) {
          setAssignSearching(false);
        }
      }
    }, 280);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [assignSearch, viewMode, addToast]);

  const openEditForm = (row) => {
    setEditingItem(row);
    setEditForm({
      id: row.id,
      applicationid: String(row.applicationid ?? row.application?.id ?? ''),
      productid: String(row.productid ?? row.product?.id ?? ''),
      productname: row.productname ?? row.product?.productname ?? '',
    });
    setErrors({});
    setViewMode('edit');
  };

  const closeForm = () => {
    if (submitting) return;
    setViewMode('list');
    setEditingItem(null);
  };

  const toggleProductSelection = (prod) => {
    const key = String(prod.id);
    setSelectedProductsMap((prev) => {
      if (prev[key] !== undefined) {
        const next = { ...prev };
        delete next[key];
        return next;
      }
      return {
        ...prev,
        [key]: prod.productname || prod.name || '',
      };
    });
    if (errors.products) {
      setErrors((prev) => ({ ...prev, products: '' }));
    }
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!assignAppId) nextErrors.applicationid = 'Please select an application';
    const selectedEntries = Object.entries(selectedProductsMap);
    if (!selectedEntries.length) {
      nextErrors.products = 'Please select at least one product to assign';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const payload = {
      applicationid: Number(assignAppId),
      products: selectedEntries.map(([productid, productname]) => ({
        productid: Number(productid),
        productname: productname.trim(),
      })),
    };

    setSubmitting(true);
    try {
      const res = await apiService.assignApplicationProducts(payload);
      addToast({
        type: 'success',
        title: 'Products Assigned',
        message: res?.message || 'Products assigned to application successfully.',
      });
      setViewMode('list');
      setSelectedAppFilter(String(assignAppId));
      await fetchAssignedProducts(String(assignAppId));
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Assignment Failed',
        message: err?.message || 'Unable to assign products.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!editForm.applicationid) nextErrors.applicationid = 'Please select an application';
    if (!editForm.productid) nextErrors.productid = 'Please select a product';
    if (!editForm.productname.trim()) nextErrors.productname = 'Product name is required';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      const res = await apiService.updateApplicationProduct({
        id: editForm.id,
        applicationid: Number(editForm.applicationid),
        productid: Number(editForm.productid),
        productname: editForm.productname.trim(),
      });
      addToast({
        type: 'success',
        title: 'Assignment Updated',
        message: res?.message || 'Assigned application product updated successfully.',
      });
      setViewMode('list');
      setEditingItem(null);
      await fetchAssignedProducts(selectedAppFilter);
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Update Failed',
        message: err?.message || 'Unable to update assigned product.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      const res = await apiService.deleteApplicationProduct(deleteTarget.id);
      addToast({
        type: 'success',
        title: 'Assignment Removed',
        message: res?.message || 'Product removed from application.',
      });
      await fetchAssignedProducts(selectedAppFilter);
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Delete Failed',
        message: err?.message || 'Unable to delete assigned product.',
      });
    }
  };

  // PAGE-WISE ASSIGN FORM
  if (viewMode === 'assign') {
    const selectedEntries = Object.entries(selectedProductsMap);
    const selectedCount = selectedEntries.length;
    const trimmedAssignQuery = assignSearch.trim();
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={closeForm}
              disabled={submitting}
              className="mt-0.5 w-9 h-9 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-[#123C46] hover:bg-[#E8F5F1] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              title="Back to Assigned Products"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                Assign Products to Application
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Select an application, search products (min 3 characters), and assign them.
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
            Back to List
          </button>
        </div>

        <div className="admin-card p-6">
          <form onSubmit={handleAssignSubmit} className="space-y-5 max-w-4xl">
            <div className="max-w-md">
              <label className="admin-label">Select Application *</label>
              <select
                value={assignAppId}
                onChange={(e) => {
                  setAssignAppId(e.target.value);
                  setErrors((p) => ({ ...p, applicationid: '' }));
                }}
                className={`admin-select ${errors.applicationid ? 'admin-input--error' : ''}`}
              >
                <option value="">Choose Application</option>
                {applications.map((app) => (
                  <option key={app.id} value={app.id}>
                    {app.applicationname}
                  </option>
                ))}
              </select>
              {errors.applicationid && (
                <p className="text-xs text-red-600 mt-1">{errors.applicationid}</p>
              )}
            </div>

            {/* Selected Products Summary */}
            {selectedCount > 0 && (
              <div className="p-3.5 rounded-2xl bg-white border border-[#269A91]/40 space-y-2">
                <p className="text-xs font-bold text-[#123C46]">
                  Selected Products ({selectedCount})
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedEntries.map(([prodId, prodName]) => (
                    <span
                      key={prodId}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F5F1] border border-[#8BCBC1] text-xs font-semibold text-[#123C46]"
                    >
                      <span>{prodName}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedProductsMap((prev) => {
                            const next = { ...prev };
                            delete next[prodId];
                            return next;
                          })
                        }
                        className="text-slate-500 hover:text-red-600 cursor-pointer"
                        aria-label={`Remove ${prodName}`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Product Search & Multi-Select Checklist */}
            <div className="p-4 rounded-2xl bg-[#E8F5F1]/60 border border-[#8BCBC1]/50 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-[#123C46]">
                    Search &amp; Select Products ({selectedCount} selected)
                  </h4>
                  <p className="text-xs text-slate-500">
                    Type at least 3 letters to search products and check items to assign
                  </p>
                </div>

                <div className="relative w-full sm:w-72">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={assignSearch}
                    onChange={(e) => setAssignSearch(e.target.value)}
                    placeholder="Type 3+ letters (e.g., pop)..."
                    className="admin-input pl-9 py-2 text-xs"
                  />
                </div>
              </div>

              {errors.products && <p className="text-xs text-red-600">{errors.products}</p>}

              <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
                {trimmedAssignQuery.length < 3 ? (
                  <p className="text-xs text-slate-500 py-6 text-center">
                    Enter at least 3 characters to search and list products.
                  </p>
                ) : assignSearching ? (
                  <div className="py-6 flex items-center justify-center gap-2 text-xs font-semibold text-[#176B70]">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Searching products for "{trimmedAssignQuery}"...
                  </div>
                ) : assignProductResults.length === 0 ? (
                  <p className="text-xs text-slate-500 py-6 text-center">
                    No products found matching "{trimmedAssignQuery}".
                  </p>
                ) : (
                  assignProductResults.map((prod) => {
                    const key = String(prod.id);
                    const isChecked = selectedProductsMap[key] !== undefined;
                    return (
                      <div
                        key={prod.id}
                        className={`p-3 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center gap-3 ${
                          isChecked
                            ? 'bg-white border-[#269A91] shadow-xs'
                            : 'bg-white/75 border-slate-200/70 hover:bg-white'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleProductSelection(prod)}
                          className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
                        >
                          {isChecked ? (
                            <CheckSquare className="w-5 h-5 text-[#269A91] shrink-0" />
                          ) : (
                            <Square className="w-5 h-5 text-slate-400 shrink-0" />
                          )}
                          <img
                            src={resolveAssetUrl(prod.thumnailimage || prod.image || '')}
                            alt={prod.productname || prod.name}
                            className="w-10 h-10 rounded-lg object-cover border border-slate-100 shrink-0 bg-slate-50"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">
                              {prod.productname || prod.name}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">
                              ID: {prod.id} · {prod.shortdescription || prod.description}
                            </p>
                          </div>
                        </button>
                      </div>
                    );
                  })
                )}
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
                    Assigning...
                  </>
                ) : (
                  <>
                    <Link2 className="w-4 h-4" />
                    Assign Products
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // PAGE-WISE EDIT ASSIGNED PRODUCT FORM
  if (viewMode === 'edit' && editingItem) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={closeForm}
              disabled={submitting}
              className="mt-0.5 w-9 h-9 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-[#123C46] hover:bg-[#E8F5F1] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              title="Back to Assigned Products"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                Edit Assigned Product
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Update application mapping or product display name.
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
            Back to List
          </button>
        </div>

        <div className="admin-card p-6">
          <form onSubmit={handleEditSubmit} className="space-y-5 max-w-3xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="admin-label">Application *</label>
                <select
                  value={editForm.applicationid}
                  onChange={(e) => {
                    setEditForm((p) => ({ ...p, applicationid: e.target.value }));
                    setErrors((p) => ({ ...p, applicationid: '' }));
                  }}
                  className={`admin-select ${errors.applicationid ? 'admin-input--error' : ''}`}
                >
                  <option value="">Select Application</option>
                  {applications.map((app) => (
                    <option key={app.id} value={app.id}>
                      {app.applicationname}
                    </option>
                  ))}
                </select>
                {errors.applicationid && (
                  <p className="text-xs text-red-600 mt-1">{errors.applicationid}</p>
                )}
              </div>

              <div>
                <label className="admin-label">Catalog Product *</label>
                <select
                  value={editForm.productid}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    const found = catalogProducts.find((c) => String(c.id) === nextId);
                    setEditForm((p) => ({
                      ...p,
                      productid: nextId,
                      productname: found?.productname || p.productname,
                    }));
                    setErrors((p) => ({ ...p, productid: '' }));
                  }}
                  className={`admin-select ${errors.productid ? 'admin-input--error' : ''}`}
                >
                  <option value="">Select Product</option>
                  {catalogProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.productname || p.name}
                    </option>
                  ))}
                </select>
                {errors.productid && (
                  <p className="text-xs text-red-600 mt-1">{errors.productid}</p>
                )}
              </div>
            </div>

            <div>
              <label className="admin-label">Assigned Product Name *</label>
              <input
                type="text"
                value={editForm.productname}
                onChange={(e) => {
                  setEditForm((p) => ({ ...p, productname: e.target.value }));
                  setErrors((p) => ({ ...p, productname: '' }));
                }}
                placeholder="e.g., Pop-Up Rotor Sprinkler V2"
                className={`admin-input ${errors.productname ? 'admin-input--error' : ''}`}
              />
              {errors.productname && (
                <p className="text-xs text-red-600 mt-1">{errors.productname}</p>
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
                    Updating...
                  </>
                ) : (
                  'Update Assignment'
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
          <h1 className="text-2xl font-extrabold text-slate-900">
            Assign Application Products
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Link irrigation hardware products to specific application sectors.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => fetchAssignedProducts(selectedAppFilter)}
            disabled={loading}
            className="admin-btn admin-btn-outline"
            title="Refresh list"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button type="button" onClick={openAssignForm} className="admin-btn admin-btn-primary">
            <Plus className="w-4 h-4" />
            Assign Products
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
            placeholder="Search assigned products or application..."
            className="admin-input pl-10"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Filter className="w-3.5 h-3.5" />
            <span>Application:</span>
          </div>
          <select
            value={selectedAppFilter}
            onChange={(e) => {
              const nextAppId = e.target.value;
              setSelectedAppFilter(nextAppId);
              fetchAssignedProducts(nextAppId);
            }}
            className="admin-select w-56"
            aria-label="Filter by application"
          >
            <option value="">All Applications</option>
            {applications.map((app) => (
              <option key={app.id} value={app.id}>
                {app.applicationname}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Datatable */}
      <div className="admin-card overflow-hidden">
        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : paginated.length === 0 ? (
          <EmptyState
            icon={Link2}
            title="No products assigned"
            description="Assign irrigation products to the selected application."
            action={
              <button
                type="button"
                onClick={openAssignForm}
                className="admin-btn admin-btn-primary"
              >
                <Plus className="w-4 h-4" />
                Assign Products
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
                    <th>Assigned Product</th>
                    <th>Application</th>
                    <th>Product Status</th>
                    <th>Assigned Date</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((row, idx) => {
                    const sNo = (currentPage - 1) * PAGE_SIZE + idx + 1;
                    const thumb = resolveAssetUrl(row.product?.thumnailimage || '');
                    const appName =
                      row.application?.applicationname || `Application #${row.applicationid}`;
                    const prodStatus = row.product?.status || row.application?.status || 'active';
                    return (
                      <tr key={row.id}>
                        <td className="font-semibold text-slate-500">{sNo}</td>
                        <td>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditForm(row)}
                              className="p-2 rounded-xl text-slate-500 hover:text-[#123C46] hover:bg-[#E8F5F1] transition-colors cursor-pointer"
                              title="Edit assigned product"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(row)}
                              className="p-2 rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                              title="Remove assigned product"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center gap-3.5">
                            {thumb && (
                              <img
                                src={thumb}
                                alt={row.productname}
                                className="w-11 h-11 rounded-xl object-cover border border-slate-100 shrink-0 bg-slate-50"
                              />
                            )}
                            <div>
                              <p className="font-bold text-slate-900">{row.productname}</p>
                              <p className="text-[11px] text-slate-400">
                                Product ID: {row.productid}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#E8F5F1] text-[#123C46] text-xs font-semibold">
                            {appName}
                          </span>
                        </td>
                        <td>
                          <StatusBadge status={prodStatus} />
                        </td>
                        <td className="text-xs text-slate-500 whitespace-nowrap">
                          {(row.createdat || '').slice(0, 10) || '-'}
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

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Remove Assigned Product"
        message={`Are you sure you want to unassign "${deleteTarget?.productname}" from this application?`}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
