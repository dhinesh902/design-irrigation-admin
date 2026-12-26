import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Search,
  Play,
  Pencil,
  Trash2,
  Video as VideoIcon,
  ExternalLink,
  ArrowLeft,
  RefreshCw,
  Loader2,
} from 'lucide-react';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Pagination from '../components/ui/Pagination';
import EmptyState from '../components/ui/EmptyState';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import { useToast } from '../components/ui/ToastProvider';
import { apiService } from '../api/api_service';

const PAGE_SIZE = 10;

const extractYouTubeId = (url = '') => {
  if (typeof url !== 'string') return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  return match ? match[1] : null;
};

const normalizeVideo = (item) => {
  const videourl = String(item.videourl ?? item.videoUrl ?? '');
  const ytId = extractYouTubeId(videourl);
  return {
    id: item.id,
    videoname: String(item.videoname ?? ''),
    videourl,
    thumbnail: ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : '',
    createdAt: String(item.createdat ?? item.createdAt ?? '').slice(0, 10),
    updatedAt: String(item.updatedat ?? item.updatedAt ?? '').slice(0, 10),
  };
};

const EMPTY_VIDEO = {
  videoname: '',
  videourl: '',
};

export default function VideosPage({
  onSyncVideos,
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
  const [playingItem, setPlayingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState(EMPTY_VIDEO);
  const [errors, setErrors] = useState({});

  const effectiveSearch = (search || globalSearch || '').trim();

  const fetchVideos = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiService.getVideoTestimonials({
        page: currentPage,
        limit: PAGE_SIZE,
        search: effectiveSearch,
      });
      const list = Array.isArray(res?.data) ? res.data.map(normalizeVideo) : [];
      setItems(list);
      setTotalItems(res?.meta?.totalitems ?? list.length);
      onSyncVideos?.(list);
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Failed to Load Videos',
        message: err?.message || 'Unable to fetch video testimonials from server.',
      });
    } finally {
      setLoading(false);
    }
  }, [currentPage, effectiveSearch, addToast, onSyncVideos]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchVideos();
    }, effectiveSearch ? 250 : 0);
    return () => clearTimeout(timer);
  }, [fetchVideos, effectiveSearch]);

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
    setForm(EMPTY_VIDEO);
    setErrors({});
    setViewMode('form');
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setForm({
      videoname: item.videoname,
      videourl: item.videourl,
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
    if (!form.videoname.trim()) next.videoname = 'Video name / title is required';
    if (!form.videourl.trim() || !/^https?:\/\/.+/i.test(form.videourl)) {
      next.videourl = 'Enter a valid YouTube or video URL (https://...)';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const ytPreviewId = extractYouTubeId(form.videourl);
  const resolvedThumbnail = ytPreviewId
    ? `https://img.youtube.com/vi/${ytPreviewId}/hqdefault.jpg`
    : '';

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      if (editingItem) {
        const res = await apiService.updateVideoTestimonial({
          id: editingItem.id,
          videourl: form.videourl.trim(),
          videoname: form.videoname.trim(),
        });
        addToast({
          type: 'success',
          title: 'Video Updated',
          message: res?.message || `"${form.videoname}" updated successfully.`,
        });
      } else {
        const res = await apiService.addVideoTestimonial({
          videourl: form.videourl.trim(),
          videoname: form.videoname.trim(),
        });
        addToast({
          type: 'success',
          title: 'Video Added',
          message: res?.message || `"${form.videoname}" published successfully.`,
        });
      }
      setViewMode('list');
      setEditingItem(null);
      await fetchVideos();
    } catch (err) {
      addToast({
        type: 'error',
        title: editingItem ? 'Update Failed' : 'Create Failed',
        message: err?.message || 'Unable to save video testimonial.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      const res = await apiService.deleteVideoTestimonial(deleteTarget.id);
      addToast({
        type: 'success',
        title: 'Video Deleted',
        message: res?.message || `"${deleteTarget.videoname}" has been removed.`,
      });
      await fetchVideos();
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Delete Failed',
        message: err?.message || 'Unable to delete video testimonial.',
      });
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
              title="Back to Video Testimonials"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                {editingItem ? 'Edit Video Testimonial' : 'Add Video Testimonial'}
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Provide a YouTube or video URL along with the testimonial title.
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
            Back to Testimonials
          </button>
        </div>

        <div className="admin-card p-6">
          <form onSubmit={handleSave} className="space-y-5 max-w-3xl">
            <div>
              <label className="admin-label">Video Name / Title *</label>
              <input
                type="text"
                value={form.videoname}
                onChange={(e) => {
                  setForm((p) => ({ ...p, videoname: e.target.value }));
                  setErrors((p) => ({ ...p, videoname: '' }));
                }}
                placeholder="e.g., Greenfield Golf Course Client Review"
                className={`admin-input ${errors.videoname ? 'admin-input--error' : ''}`}
              />
              {errors.videoname && (
                <p className="text-xs text-red-600 mt-1">{errors.videoname}</p>
              )}
            </div>

            <div>
              <label className="admin-label">YouTube or Video URL *</label>
              <input
                type="url"
                value={form.videourl}
                onChange={(e) => {
                  setForm((p) => ({ ...p, videourl: e.target.value }));
                  setErrors((p) => ({ ...p, videourl: '' }));
                }}
                placeholder="https://www.youtube.com/watch?v=..."
                className={`admin-input ${errors.videourl ? 'admin-input--error' : ''}`}
              />
              {errors.videourl && (
                <p className="text-xs text-red-600 mt-1">{errors.videourl}</p>
              )}
            </div>

            {resolvedThumbnail && (
              <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50 max-w-md">
                <div className="px-3 py-1.5 bg-slate-100 text-[11px] font-semibold text-slate-600">
                  Video Thumbnail Preview
                </div>
                <img
                  src={resolvedThumbnail}
                  alt="Video thumbnail preview"
                  className="w-full h-44 object-cover"
                />
              </div>
            )}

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
                    {editingItem ? 'Updating...' : 'Adding...'}
                  </>
                ) : editingItem ? (
                  'Save Changes'
                ) : (
                  'Add Testimonial'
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
          <h1 className="text-2xl font-extrabold text-slate-900">Video Testimonials</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Showcase customer stories with YouTube or video URLs and embedded previews.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchVideos}
            disabled={loading}
            className="admin-btn admin-btn-outline"
            title="Refresh video testimonials"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button type="button" onClick={openCreate} className="admin-btn admin-btn-primary">
            <Plus className="w-4 h-4" />
            Add Testimonial
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="admin-card p-4 flex items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by video name or URL..."
            className="admin-input pl-10"
          />
        </div>
        <span className="text-xs font-semibold text-slate-500 hidden sm:inline">
          {totalItems} testimonials
        </span>
      </div>

      {/* Datatable */}
      <div className="admin-card overflow-hidden">
        {loading ? (
          <LoadingSkeleton rows={5} />
        ) : items.length === 0 ? (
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
        ) : (
          <div className="p-5 pt-2">
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th className="w-16">S.No</th>
                    <th>Actions</th>
                    <th>Video Testimonial</th>
                    <th>Video URL</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((vid, idx) => {
                    const sNo = (currentPage - 1) * PAGE_SIZE + idx + 1;
                    return (
                      <tr key={vid.id}>
                        <td className="font-semibold text-slate-500">{sNo}</td>
                        <td>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setPlayingItem(vid)}
                              className="p-2 rounded-xl text-slate-500 hover:text-[#269A91] hover:bg-[#E8F5F1] transition-colors cursor-pointer"
                              title="Play video preview"
                            >
                              <Play className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEdit(vid)}
                              className="p-2 rounded-xl text-slate-500 hover:text-[#123C46] hover:bg-[#E8F5F1] transition-colors cursor-pointer"
                              title="Edit testimonial"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(vid)}
                              className="p-2 rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                              title="Delete testimonial"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center gap-3.5">
                            <div
                              onClick={() => setPlayingItem(vid)}
                              className="relative w-20 h-12 rounded-xl overflow-hidden bg-slate-900 border border-slate-100 shrink-0 cursor-pointer group"
                            >
                              {vid.thumbnail ? (
                                <img
                                  src={vid.thumbnail}
                                  alt={vid.videoname}
                                  className="w-full h-full object-cover opacity-90"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-white/70">
                                  <VideoIcon className="w-5 h-5" />
                                </div>
                              )}
                              <div className="absolute inset-0 bg-slate-900/35 flex items-center justify-center">
                                <Play className="w-4 h-4 text-white fill-white" />
                              </div>
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate max-w-[260px]">
                                {vid.videoname}
                              </p>
                              <p className="text-[11px] text-slate-400">ID: {vid.id}</p>
                            </div>
                          </div>
                        </td>
                        <td>
                          <a
                            href={vid.videourl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-semibold text-[#176B70] hover:text-[#123C46] inline-flex items-center gap-1 max-w-[260px] truncate"
                          >
                            <span className="truncate">{vid.videourl}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        </td>
                        <td className="text-xs text-slate-500 whitespace-nowrap">
                          {vid.createdAt || '-'}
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

      {/* Embedded Video Player Modal */}
      <Modal
        isOpen={Boolean(playingItem)}
        onClose={() => setPlayingItem(null)}
        title={playingItem?.videoname || 'Video Preview'}
        subtitle={playingItem?.createdAt ? `Added ${playingItem.createdAt}` : undefined}
        size="lg"
      >
        {playingItem && (
          <div className="space-y-4">
            <div className="aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-slate-200">
              {extractYouTubeId(playingItem.videourl) ? (
                <iframe
                  className="w-full h-full"
                  src={`https://www.youtube.com/embed/${extractYouTubeId(playingItem.videourl)}`}
                  title={playingItem.videoname}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video
                  src={playingItem.videourl}
                  controls
                  poster={playingItem.thumbnail}
                  className="w-full h-full"
                />
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Video Testimonial"
        message={`Are you sure you want to delete "${deleteTarget?.videoname}"?`}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
