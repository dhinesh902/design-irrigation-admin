import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Images,
  Eye,
  Upload,
  ArrowLeft,
  RefreshCw,
  Loader2,
} from 'lucide-react';
import Modal from '../components/ui/Modal';
import Pagination from '../components/ui/Pagination';
import ImageUpload from '../components/ui/ImageUpload';
import EmptyState from '../components/ui/EmptyState';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import { useToast } from '../components/ui/ToastProvider';
import { apiService, resolveAssetUrl } from '../api/api_service';

const PAGE_SIZE = 6;

const EMPTY_GALLERY_FORM = {
  title: '',
  shortdescription: '',
  imagePreview: '',
  imageFile: null,
};

const extractImageString = (raw) => {
  if (!raw) return '';
  if (Array.isArray(raw)) return typeof raw[0] === 'string' ? raw[0] : '';
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed) && typeof parsed[0] === 'string') return parsed[0];
      } catch {
        // Ignore parse error and use raw string
      }
    }
    return trimmed;
  }
  return '';
};

const normalizeGalleryItem = (item) => {
  if (!item || typeof item !== 'object') return null;
  const rawImg = extractImageString(item.image ?? item.imageurl ?? '');
  return {
    id: item.id ?? `${Date.now()}-${Math.random()}`,
    title: String(item.title ?? ''),
    shortdescription: String(item.shortdescription ?? item.description ?? ''),
    image: resolveAssetUrl(rawImg),
    rawImage: rawImg,
    createdAt: String(item.createdat ?? item.createdAt ?? '').slice(0, 10),
    updatedAt: String(item.updatedat ?? item.updatedAt ?? '').slice(0, 10),
  };
};

export default function GalleryPage({
  onSyncGallery,
  globalSearch,
  triggerOpenNew,
  onClearTrigger,
}) {
  const { addToast } = useToast();
  const [items, setItems] = useState([]);
  const [totalItems, setTotalItems] = useState(0);

  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [viewMode, setViewMode] = useState('list'); // 'list' | 'form'
  const [editingItem, setEditingItem] = useState(null);
  const [previewItem, setPreviewItem] = useState(null);

  const [form, setForm] = useState(EMPTY_GALLERY_FORM);
  const [errors, setErrors] = useState({});

  const effectiveSearch = (search || globalSearch || '').trim();

  const fetchGalleries = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiService.getGalleries({
        page: currentPage,
        limit: PAGE_SIZE,
        search: effectiveSearch,
      });
      const rawData = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res?.data?.rows)
        ? res.data.rows
        : Array.isArray(res?.data?.items)
        ? res.data.items
        : [];
      const list = rawData.map(normalizeGalleryItem).filter(Boolean);
      setItems(list);
      const metaTotal = Number(res?.meta?.totalitems);
      setTotalItems(Number.isFinite(metaTotal) ? metaTotal : list.length);
      onSyncGallery?.(list);
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Failed to Load Gallery',
        message: err?.message || 'Unable to fetch gallery items from server.',
      });
    } finally {
      setLoading(false);
    }
  }, [currentPage, effectiveSearch, addToast, onSyncGallery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchGalleries();
    }, effectiveSearch ? 250 : 0);
    return () => clearTimeout(timer);
  }, [fetchGalleries, effectiveSearch]);

  useEffect(() => {
    if (triggerOpenNew) {
      openCreate();
      onClearTrigger?.();
    }
  }, [triggerOpenNew, onClearTrigger]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, globalSearch]);

  const openCreate = () => {
    setEditingItem(null);
    setForm(EMPTY_GALLERY_FORM);
    setErrors({});
    setViewMode('form');
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setForm({
      title: item.title,
      shortdescription: item.shortdescription,
      imagePreview: item.image,
      imageFile: null,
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
    if (!form.title.trim()) next.title = 'Title is required';
    if (!form.shortdescription.trim()) next.shortdescription = 'Short description is required';
    if (!editingItem && !form.imageFile) {
      next.image = 'Please upload an image file';
    } else if (!form.imagePreview) {
      next.image = 'Please upload an image';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const formData = new FormData();
    if (editingItem) {
      formData.append('id', editingItem.id);
    }
    formData.append('title', form.title.trim());
    formData.append('shortdescription', form.shortdescription.trim());
    if (form.imageFile) {
      formData.append('image', form.imageFile);
    }

    setSubmitting(true);
    try {
      if (editingItem) {
        const res = await apiService.editGallery(formData);
        addToast({
          type: 'success',
          title: 'Gallery Updated',
          message: res?.message || `"${form.title}" details saved.`,
        });
      } else {
        const res = await apiService.addGallery(formData);
        addToast({
          type: 'success',
          title: 'Gallery Image Added',
          message: res?.message || `"${form.title}" added to gallery.`,
        });
      }
      setViewMode('list');
      setEditingItem(null);
      await fetchGalleries();
    } catch (err) {
      addToast({
        type: 'error',
        title: editingItem ? 'Update Failed' : 'Upload Failed',
        message: err?.message || 'Unable to save gallery item.',
      });
    } finally {
      setSubmitting(false);
    }
  };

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
              title="Back to Gallery"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                {editingItem ? 'Edit Gallery Item' : 'Add Gallery Image'}
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                {editingItem
                  ? 'Update gallery image, title, and short description.'
                  : 'Upload a field installation photo with title and short description.'}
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
            Back to Gallery
          </button>
        </div>

        <div className="admin-card p-6">
          <form onSubmit={handleSubmit} className="space-y-5 max-w-3xl">
            <ImageUpload
              label="Gallery Image *"
              value={form.imagePreview}
              onChange={(val) => {
                setForm((p) => ({ ...p, imagePreview: val }));
                setErrors((p) => ({ ...p, image: '' }));
              }}
              onFileSelect={(file) => setForm((p) => ({ ...p, imageFile: file }))}
              error={errors.image}
            />

            <div>
              <label className="admin-label">Title *</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => {
                  setForm((p) => ({ ...p, title: e.target.value }));
                  setErrors((p) => ({ ...p, title: '' }));
                }}
                placeholder="e.g., Park Lawn Sprinklers"
                className={`admin-input ${errors.title ? 'admin-input--error' : ''}`}
              />
              {errors.title && <p className="text-xs text-red-600 mt-1">{errors.title}</p>}
            </div>

            <div>
              <label className="admin-label">Short Description *</label>
              <textarea
                rows={3}
                value={form.shortdescription}
                onChange={(e) => {
                  setForm((p) => ({ ...p, shortdescription: e.target.value }));
                  setErrors((p) => ({ ...p, shortdescription: '' }));
                }}
                placeholder="e.g., Evening test run of pop-up sprinklers"
                className={`admin-textarea ${errors.shortdescription ? 'admin-input--error' : ''}`}
              />
              {errors.shortdescription && (
                <p className="text-xs text-red-600 mt-1">{errors.shortdescription}</p>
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
                    {editingItem ? 'Updating...' : 'Uploading...'}
                  </>
                ) : editingItem ? (
                  'Save Changes'
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Add to Gallery
                  </>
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Gallery Management</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Upload project installation photos and manage gallery titles and descriptions.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchGalleries}
            disabled={loading}
            className="admin-btn admin-btn-outline"
            title="Refresh gallery"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button type="button" onClick={openCreate} className="admin-btn admin-btn-primary">
            <Plus className="w-4 h-4" />
            Add Gallery
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="admin-card p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search gallery by title or description..."
            className="admin-input pl-10"
          />
        </div>
        <span className="text-xs font-semibold text-slate-500">
          {totalItems} gallery items
        </span>
      </div>

      {/* Gallery Datatable */}
      <div className="admin-card overflow-hidden">
        {loading ? (
          <LoadingSkeleton rows={5} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Images}
            title="No gallery images found"
            description="Add a new project installation image or clear your search filter."
            action={
              <button type="button" onClick={openCreate} className="admin-btn admin-btn-primary">
                <Plus className="w-4 h-4" />
                Add Gallery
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
                    <th>Gallery Item</th>
                    <th>Short Description</th>
                    <th>Uploaded</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, idx) => {
                    const sNo = (currentPage - 1) * PAGE_SIZE + idx + 1;
                    return (
                      <tr key={item.id}>
                        <td className="font-semibold text-slate-500">{sNo}</td>
                        <td>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setPreviewItem(item)}
                              className="p-2 rounded-xl text-slate-500 hover:text-[#269A91] hover:bg-[#E8F5F1] transition-colors cursor-pointer"
                              title="Preview image"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEdit(item)}
                              className="p-2 rounded-xl text-slate-500 hover:text-[#123C46] hover:bg-[#E8F5F1] transition-colors cursor-pointer"
                              title="Edit gallery item"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center gap-3.5">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.title}
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                }}
                                className="w-12 h-12 rounded-xl object-cover border border-slate-100 shrink-0 bg-slate-50"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-xl border border-slate-100 bg-slate-50 flex items-center justify-center text-slate-400 shrink-0">
                                <Images className="w-5 h-5" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate max-w-[230px]">
                                {item.title}
                              </p>
                              <p className="text-[11px] text-slate-400">ID: {item.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="max-w-md">
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                            {item.shortdescription}
                          </p>
                        </td>
                        <td className="text-xs text-slate-500 whitespace-nowrap">
                          {item.createdAt || '-'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={currentPage}
              totalItems={totalItems}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>

      {/* Lightbox Image Preview Modal */}
      <Modal
        isOpen={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        title={previewItem?.title || 'Image Preview'}
        subtitle={previewItem?.createdAt ? `Uploaded ${previewItem.createdAt}` : undefined}
        size="lg"
      >
        {previewItem && (
          <div className="space-y-4">
            <div className="rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 max-h-[60vh] flex items-center justify-center">
              <img
                src={previewItem.image}
                alt={previewItem.title}
                className="w-full max-h-[55vh] object-contain"
              />
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              {previewItem.shortdescription}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
