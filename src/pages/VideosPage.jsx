import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  Search,
  Play,
  Pencil,
  Trash2,
  Video as VideoIcon,
  ExternalLink,
} from 'lucide-react';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Pagination from '../components/ui/Pagination';
import EmptyState from '../components/ui/EmptyState';
import { useToast } from '../components/ui/ToastProvider';

const PAGE_SIZE = 6;

const extractYouTubeId = (url = '') => {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  return match ? match[1] : null;
};

const EMPTY_VIDEO = {
  customerName: '',
  company: '',
  videoUrl: '',
  thumbnail: '',
  description: '',
};

export default function VideosPage({
  videos,
  onAddVideo,
  onUpdateVideo,
  onDeleteVideo,
  globalSearch,
  triggerOpenNew,
  onClearTrigger,
}) {
  const { addToast } = useToast();
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [playingItem, setPlayingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState(EMPTY_VIDEO);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (triggerOpenNew) {
      openCreate();
      onClearTrigger?.();
    }
  }, [triggerOpenNew, onClearTrigger]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, globalSearch]);

  const effectiveSearch = (search || globalSearch || '').trim().toLowerCase();

  const filtered = useMemo(() => {
    return videos.filter(
      (v) =>
        !effectiveSearch ||
        v.customerName.toLowerCase().includes(effectiveSearch) ||
        v.company.toLowerCase().includes(effectiveSearch) ||
        v.description.toLowerCase().includes(effectiveSearch)
    );
  }, [videos, effectiveSearch]);

  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const openCreate = () => {
    setEditingItem(null);
    setForm(EMPTY_VIDEO);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setForm({
      customerName: item.customerName,
      company: item.company,
      videoUrl: item.videoUrl,
      thumbnail: item.thumbnail,
      description: item.description,
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!form.customerName.trim()) next.customerName = 'Customer name is required';
    if (!form.company.trim()) next.company = 'Designation / Company name is required';
    if (!form.videoUrl.trim() || !/^https?:\/\/.+/i.test(form.videoUrl)) {
      next.videoUrl = 'Enter a valid YouTube or video URL (https://...)';
    }
    if (!form.description.trim()) next.description = 'Testimonial description is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const ytPreviewId = extractYouTubeId(form.videoUrl);
  const resolvedThumbnail =
    form.thumbnail.trim() ||
    (ytPreviewId ? `https://img.youtube.com/vi/${ytPreviewId}/hqdefault.jpg` : '');

  const handleSave = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      ...form,
      thumbnail: resolvedThumbnail || videos[0]?.thumbnail || '',
    };

    if (editingItem) {
      onUpdateVideo({ ...editingItem, ...payload });
      addToast({
        type: 'success',
        title: 'Testimonial Updated',
        message: `Video testimonial from ${form.customerName} updated.`,
      });
    } else {
      onAddVideo({
        ...payload,
        id: `vid-${Date.now()}`,
        createdAt: new Date().toISOString().slice(0, 10),
      });
      addToast({
        type: 'success',
        title: 'Testimonial Added',
        message: `Video testimonial from ${form.customerName} published.`,
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Video Testimonials</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Showcase customer stories with YouTube or video URLs and embedded previews.
          </p>
        </div>

        <button type="button" onClick={openCreate} className="admin-btn admin-btn-primary">
          <Plus className="w-4 h-4" />
          Add Testimonial
        </button>
      </div>

      {/* Search Bar */}
      <div className="admin-card p-4 flex items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name, farm/company, or quote..."
            className="admin-input pl-10"
          />
        </div>
        <span className="text-xs font-semibold text-slate-500 hidden sm:inline">
          {filtered.length} testimonials
        </span>
      </div>

      {/* Video Cards Grid */}
      {paginated.length === 0 ? (
        <div className="admin-card">
          <EmptyState
            icon={VideoIcon}
            title="No video testimonials found"
            description="Add a YouTube or direct video URL to feature customer feedback."
            action={
              <button type="button" onClick={openCreate} className="admin-btn admin-btn-primary">
                <Plus className="w-4 h-4" />
                Add Testimonial
              </button>
            }
          />
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {paginated.map((vid) => (
              <div
                key={vid.id}
                className="admin-card admin-card--interactive overflow-hidden flex flex-col"
              >
                {/* Thumbnail with Play Button Overlay */}
                <div
                  onClick={() => setPlayingItem(vid)}
                  className="relative h-48 bg-slate-900 cursor-pointer group overflow-hidden"
                >
                  <img
                    src={vid.thumbnail}
                    alt={vid.customerName}
                    className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-slate-900/35 group-hover:bg-slate-900/50 transition-colors flex items-center justify-center">
                    <div className="w-14 h-14 rounded-full bg-[#22A447] text-white flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                      <Play className="w-6 h-6 fill-white ml-0.5" />
                    </div>
                  </div>
                  <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-slate-900/75 text-white text-[10px] font-semibold">
                    Click to Preview
                  </span>
                </div>

                {/* Details */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{vid.customerName}</h3>
                    <p className="text-xs font-semibold text-[#22A447] mt-0.5">{vid.company}</p>
                    <p className="text-xs text-slate-600 mt-3 leading-relaxed line-clamp-3">
                      "{vid.description}"
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <a
                      href={vid.videoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-slate-500 hover:text-[#14532D] inline-flex items-center gap-1"
                    >
                      Source Link <ExternalLink className="w-3 h-3" />
                    </a>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(vid)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-[#14532D] hover:bg-emerald-50 transition-colors cursor-pointer"
                        title="Edit testimonial"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(vid)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        title="Delete testimonial"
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

      {/* Add / Edit Video Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Video Testimonial' : 'Add Video Testimonial'}
        subtitle="Provide a YouTube or video URL along with customer details."
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="admin-btn admin-btn-outline"
            >
              Cancel
            </button>
            <button type="submit" form="video-form" className="admin-btn admin-btn-primary">
              {editingItem ? 'Save Changes' : 'Add Testimonial'}
            </button>
          </>
        }
      >
        <form id="video-form" onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="admin-label">YouTube or Video URL *</label>
            <input
              type="url"
              value={form.videoUrl}
              onChange={(e) => {
                setForm((p) => ({ ...p, videoUrl: e.target.value }));
                setErrors((p) => ({ ...p, videoUrl: '' }));
              }}
              placeholder="https://www.youtube.com/watch?v=..."
              className={`admin-input ${errors.videoUrl ? 'admin-input--error' : ''}`}
            />
            {errors.videoUrl && <p className="text-xs text-red-600 mt-1">{errors.videoUrl}</p>}
          </div>

          {/* Live Thumbnail Preview */}
          {resolvedThumbnail && (
            <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
              <div className="px-3 py-1.5 bg-slate-100 text-[11px] font-semibold text-slate-600">
                Video Thumbnail Preview
              </div>
              <img
                src={resolvedThumbnail}
                alt="Video thumbnail preview"
                className="w-full h-40 object-cover"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="admin-label">Customer Name *</label>
              <input
                type="text"
                value={form.customerName}
                onChange={(e) => {
                  setForm((p) => ({ ...p, customerName: e.target.value }));
                  setErrors((p) => ({ ...p, customerName: '' }));
                }}
                placeholder="e.g., Rajeshwar Naidu"
                className={`admin-input ${errors.customerName ? 'admin-input--error' : ''}`}
              />
              {errors.customerName && (
                <p className="text-xs text-red-600 mt-1">{errors.customerName}</p>
              )}
            </div>

            <div>
              <label className="admin-label">Designation / Company *</label>
              <input
                type="text"
                value={form.company}
                onChange={(e) => {
                  setForm((p) => ({ ...p, company: e.target.value }));
                  setErrors((p) => ({ ...p, company: '' }));
                }}
                placeholder="e.g., MD, GreenHorizon Farms"
                className={`admin-input ${errors.company ? 'admin-input--error' : ''}`}
              />
              {errors.company && <p className="text-xs text-red-600 mt-1">{errors.company}</p>}
            </div>
          </div>

          <div>
            <label className="admin-label">Custom Thumbnail URL (Optional)</label>
            <input
              type="text"
              value={form.thumbnail}
              onChange={(e) => setForm((p) => ({ ...p, thumbnail: e.target.value }))}
              placeholder="Auto-detected for YouTube links or paste custom image URL"
              className="admin-input"
            />
          </div>

          <div>
            <label className="admin-label">Testimonial Description *</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => {
                setForm((p) => ({ ...p, description: e.target.value }));
                setErrors((p) => ({ ...p, description: '' }));
              }}
              placeholder="Customer experience with Design Irrigation products..."
              className={`admin-textarea ${errors.description ? 'admin-input--error' : ''}`}
            />
            {errors.description && (
              <p className="text-xs text-red-600 mt-1">{errors.description}</p>
            )}
          </div>
        </form>
      </Modal>

      {/* Embedded Video Player Modal */}
      <Modal
        isOpen={Boolean(playingItem)}
        onClose={() => setPlayingItem(null)}
        title={playingItem?.customerName || 'Video Preview'}
        subtitle={playingItem?.company}
        size="lg"
      >
        {playingItem && (
          <div className="space-y-4">
            <div className="aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-slate-200">
              {extractYouTubeId(playingItem.videoUrl) ? (
                <iframe
                  className="w-full h-full"
                  src={`https://www.youtube.com/embed/${extractYouTubeId(playingItem.videoUrl)}`}
                  title={playingItem.customerName}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video
                  src={playingItem.videoUrl}
                  controls
                  poster={playingItem.thumbnail}
                  className="w-full h-full"
                />
              )}
            </div>
            <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
              "{playingItem.description}"
            </p>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Video Testimonial"
        message={`Are you sure you want to delete the testimonial from "${deleteTarget?.customerName}"?`}
        onConfirm={() => {
          onDeleteVideo(deleteTarget.id);
          addToast({
            type: 'success',
            title: 'Testimonial Deleted',
            message: `Video testimonial from ${deleteTarget.customerName} removed.`,
          });
        }}
      />
    </div>
  );
}
