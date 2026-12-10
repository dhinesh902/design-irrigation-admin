import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Images,
  Eye,
  Filter,
  Upload,
} from 'lucide-react';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Pagination from '../components/ui/Pagination';
import ImageUpload from '../components/ui/ImageUpload';
import EmptyState from '../components/ui/EmptyState';
import { useToast } from '../components/ui/ToastProvider';

const PAGE_SIZE = 6;

export default function GalleryPage({
  gallery,
  categories,
  onAddGalleryImages,
  onUpdateGalleryItem,
  onDeleteGalleryItem,
  globalSearch,
  triggerOpenNew,
  onClearTrigger,
}) {
  const { addToast } = useToast();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [previewItem, setPreviewItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [uploadForm, setUploadForm] = useState({
    images: [],
    title: '',
    description: '',
    categoryId: categories[0]?.id || '',
  });
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    categoryId: '',
    image: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (triggerOpenNew) {
      openUpload();
      onClearTrigger?.();
    }
  }, [triggerOpenNew, onClearTrigger]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, categoryFilter, globalSearch]);

  const effectiveSearch = (search || globalSearch || '').trim().toLowerCase();

  const filtered = useMemo(() => {
    return gallery.filter((item) => {
      const matchesSearch =
        !effectiveSearch ||
        item.title.toLowerCase().includes(effectiveSearch) ||
        item.description.toLowerCase().includes(effectiveSearch) ||
        item.categoryName.toLowerCase().includes(effectiveSearch);
      const matchesCat = categoryFilter === 'All' || item.categoryId === categoryFilter;
      return matchesSearch && matchesCat;
    });
  }, [gallery, effectiveSearch, categoryFilter]);

  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const openUpload = () => {
    setUploadForm({
      images: [],
      title: '',
      description: '',
      categoryId: categories[0]?.id || '',
    });
    setErrors({});
    setUploadModalOpen(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setEditForm({
      title: item.title,
      description: item.description,
      categoryId: item.categoryId,
      image: item.image,
    });
    setErrors({});
  };

  const handleUploadSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!uploadForm.images.length) next.images = 'Select at least one image to upload';
    if (!uploadForm.title.trim()) next.title = 'Image title is required';
    if (!uploadForm.categoryId) next.categoryId = 'Select a category';
    setErrors(next);
    if (Object.keys(next).length) return;

    const cat = categories.find((c) => c.id === uploadForm.categoryId);
    const today = new Date().toISOString().slice(0, 10);

    const newEntries = uploadForm.images.map((imgUrl, idx) => ({
      id: `gal-${Date.now()}-${idx}`,
      title:
        uploadForm.images.length > 1
          ? `${uploadForm.title.trim()} (${idx + 1})`
          : uploadForm.title.trim(),
      description: uploadForm.description.trim() || 'Design Irrigation field installation photo.',
      categoryId: uploadForm.categoryId,
      categoryName: cat?.name || 'General',
      image: imgUrl,
      uploadedAt: today,
    }));

    onAddGalleryImages(newEntries);
    addToast({
      type: 'success',
      title: 'Images Uploaded',
      message: `${newEntries.length} image${newEntries.length > 1 ? 's' : ''} added to the gallery.`,
    });
    setUploadModalOpen(false);
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!editForm.title.trim()) next.title = 'Title is required';
    if (!editForm.categoryId) next.categoryId = 'Category is required';
    if (!editForm.image) next.image = 'Image is required';
    setErrors(next);
    if (Object.keys(next).length) return;

    const cat = categories.find((c) => c.id === editForm.categoryId);
    onUpdateGalleryItem({
      ...editItem,
      ...editForm,
      categoryName: cat?.name || 'General',
    });
    addToast({
      type: 'success',
      title: 'Gallery Updated',
      message: `"${editForm.title}" details saved.`,
    });
    setEditItem(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Gallery Management</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Upload multiple project installation photos, organize by category, and manage captions.
          </p>
        </div>

        <button type="button" onClick={openUpload} className="admin-btn admin-btn-primary">
          <Upload className="w-4 h-4" />
          Upload Images
        </button>
      </div>

      {/* Filters */}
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

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Filter className="w-3.5 h-3.5" />
            <span>Category:</span>
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="admin-select w-52"
            aria-label="Filter gallery by category"
          >
            <option value="All">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid-Based Gallery Layout */}
      {paginated.length === 0 ? (
        <div className="admin-card">
          <EmptyState
            icon={Images}
            title="No gallery images found"
            description="Upload project installation images or adjust your category filter."
            action={
              <button type="button" onClick={openUpload} className="admin-btn admin-btn-primary">
                <Plus className="w-4 h-4" />
                Upload Images
              </button>
            }
          />
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {paginated.map((item) => (
              <div
                key={item.id}
                className="admin-card admin-card--interactive overflow-hidden flex flex-col group"
              >
                <div className="relative h-48 bg-slate-100 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3">
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      className="px-3 py-1.5 rounded-xl bg-white/90 text-slate-900 text-xs font-semibold flex items-center gap-1.5 hover:bg-white cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> Preview
                    </button>
                  </div>
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#14532D]/85 text-white text-[11px] font-semibold backdrop-blur-xs">
                    {item.categoryName}
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 line-clamp-1">{item.title}</h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] font-medium text-slate-400">
                      Uploaded {item.uploadedAt}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-[#14532D] hover:bg-emerald-50 transition-colors cursor-pointer"
                        title="Edit image info"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        title="Delete image"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="admin-card px-5 pb-4">
            <Pagination
              currentPage={currentPage}
              totalItems={filtered.length}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
            />
          </div>
        </div>
      )}

      {/* Multi-Image Upload Modal */}
      <Modal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        title="Upload Gallery Images"
        subtitle="Select one or multiple project photos to publish to the gallery."
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setUploadModalOpen(false)}
              className="admin-btn admin-btn-outline"
            >
              Cancel
            </button>
            <button type="submit" form="gallery-upload-form" className="admin-btn admin-btn-primary">
              <Upload className="w-4 h-4" /> Upload to Gallery
            </button>
          </>
        }
      >
        <form id="gallery-upload-form" onSubmit={handleUploadSubmit} className="space-y-4">
          <ImageUpload
            label="Select Multiple Images *"
            multiple
            value={uploadForm.images}
            onChange={(imgs) => {
              setUploadForm((p) => ({ ...p, images: imgs }));
              setErrors((p) => ({ ...p, images: '' }));
            }}
            error={errors.images}
            hint="Drag & drop multiple project images at once"
          />

          <div>
            <label className="admin-label">Image Title *</label>
            <input
              type="text"
              value={uploadForm.title}
              onChange={(e) => {
                setUploadForm((p) => ({ ...p, title: e.target.value }));
                setErrors((p) => ({ ...p, title: '' }));
              }}
              placeholder="e.g., 25-Acre Vineyard Drip Project"
              className={`admin-input ${errors.title ? 'admin-input--error' : ''}`}
            />
            {errors.title && <p className="text-xs text-red-600 mt-1">{errors.title}</p>}
          </div>

          <div>
            <label className="admin-label">Category *</label>
            <select
              value={uploadForm.categoryId}
              onChange={(e) => {
                setUploadForm((p) => ({ ...p, categoryId: e.target.value }));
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
            {errors.categoryId && <p className="text-xs text-red-600 mt-1">{errors.categoryId}</p>}
          </div>

          <div>
            <label className="admin-label">Description</label>
            <textarea
              rows={2}
              value={uploadForm.description}
              onChange={(e) => setUploadForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Location, crop type, or system capacity details..."
              className="admin-textarea"
            />
          </div>
        </form>
      </Modal>

      {/* Edit Gallery Item Modal */}
      <Modal
        isOpen={Boolean(editItem)}
        onClose={() => setEditItem(null)}
        title="Edit Gallery Image"
        subtitle="Update image title, description, or category."
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditItem(null)}
              className="admin-btn admin-btn-outline"
            >
              Cancel
            </button>
            <button type="submit" form="gallery-edit-form" className="admin-btn admin-btn-primary">
              Save Changes
            </button>
          </>
        }
      >
        <form id="gallery-edit-form" onSubmit={handleEditSubmit} className="space-y-4">
          <ImageUpload
            label="Image *"
            value={editForm.image}
            onChange={(val) => {
              setEditForm((p) => ({ ...p, image: val }));
              setErrors((p) => ({ ...p, image: '' }));
            }}
            error={errors.image}
          />
          <div>
            <label className="admin-label">Image Title *</label>
            <input
              type="text"
              value={editForm.title}
              onChange={(e) => {
                setEditForm((p) => ({ ...p, title: e.target.value }));
                setErrors((p) => ({ ...p, title: '' }));
              }}
              className={`admin-input ${errors.title ? 'admin-input--error' : ''}`}
            />
            {errors.title && <p className="text-xs text-red-600 mt-1">{errors.title}</p>}
          </div>
          <div>
            <label className="admin-label">Category *</label>
            <select
              value={editForm.categoryId}
              onChange={(e) => setEditForm((p) => ({ ...p, categoryId: e.target.value }))}
              className="admin-select"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="admin-label">Description</label>
            <textarea
              rows={3}
              value={editForm.description}
              onChange={(e) => setEditForm((p) => ({ ...p, description: e.target.value }))}
              className="admin-textarea"
            />
          </div>
        </form>
      </Modal>

      {/* Lightbox Image Preview Modal */}
      <Modal
        isOpen={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        title={previewItem?.title || 'Image Preview'}
        subtitle={previewItem?.categoryName}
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
            <p className="text-sm text-slate-600 leading-relaxed">{previewItem.description}</p>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Gallery Image"
        message={`Remove "${deleteTarget?.title}" from the project gallery?`}
        onConfirm={() => {
          onDeleteGalleryItem(deleteTarget.id);
          addToast({
            type: 'success',
            title: 'Image Deleted',
            message: `"${deleteTarget.title}" removed from gallery.`,
          });
        }}
      />
    </div>
  );
}
