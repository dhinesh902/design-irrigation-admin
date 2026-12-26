import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  BookOpen,
  Filter,
  X,
  ArrowLeft,
  RefreshCw,
  Loader2,
  Calendar,
  User,
  Tag,
  HelpCircle,
} from 'lucide-react';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Pagination from '../components/ui/Pagination';
import ImageUpload from '../components/ui/ImageUpload';
import StatusBadge from '../components/ui/StatusBadge';
import EmptyState from '../components/ui/EmptyState';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import { useToast } from '../components/ui/ToastProvider';
import { apiService, resolveAssetUrl } from '../api/api_service';

const PAGE_SIZE = 10;

const safeParseJson = (value, fallback) => {
  if (value === null || value === undefined || value === '') return fallback;
  if (typeof value === 'object') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

const toDateTimeLocalValue = (isoString) => {
  if (!isoString) return '';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

const toIsoUtcString = (localVal) => {
  if (!localVal) return new Date().toISOString();
  const d = new Date(localVal);
  if (Number.isNaN(d.getTime())) return new Date().toISOString();
  return d.toISOString();
};

const normalizeBlog = (item) => {
  const rawTags = safeParseJson(item.tags, []);
  const tagsList = Array.isArray(rawTags) ? rawTags.map((t) => String(t)) : [];

  const rawFaqs = safeParseJson(item.faqs, []);
  const faqsList = Array.isArray(rawFaqs)
    ? rawFaqs.map((f) => ({
        question: f?.question || '',
        answer: f?.answer || '',
      }))
    : [];

  const rawImages = safeParseJson(item.images, []);
  const resolvedImages = Array.isArray(rawImages) ? rawImages.map((img) => resolveAssetUrl(img)) : [];

  return {
    id: item.id,
    title: item.title || '',
    thumnailimage: item.thumnailimage || '',
    image: resolveAssetUrl(item.thumnailimage || ''),
    images: resolvedImages,
    shortdescription: item.shortdescription || '',
    description: item.description || '',
    content: item.content || '',
    tags: tagsList,
    authorname: item.authorname || '',
    faqs: faqsList,
    status: (item.status || 'active').toLowerCase(),
    publishedat: item.publishedat || '',
    publishedDateDisplay: (item.publishedat || item.createdat || '').slice(0, 10),
    createdAt: (item.createdat || '').slice(0, 10),
    updatedAt: (item.updatedat || '').slice(0, 10),
  };
};

const createEmptyBlog = () => ({
  title: '',
  thumnailPreview: '',
  thumnailFile: null,
  imagePreviews: [],
  imageFiles: [],
  shortdescription: '',
  description: '',
  content: '',
  tags: [''],
  tagInput: '',
  authorname: 'Design Irrigation Team',
  faqs: [{ question: '', answer: '' }],
  status: 'active',
  publishedat: toDateTimeLocalValue(new Date().toISOString()),
});

export default function BlogsPage({ globalSearch }) {
  const { addToast } = useToast();
  const [items, setItems] = useState([]);
  const [totalItems, setTotalItems] = useState(0);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [viewMode, setViewMode] = useState('list'); // 'list' | 'form' | 'details'
  const [editingItem, setEditingItem] = useState(null);
  const [viewItem, setViewItem] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState(createEmptyBlog);
  const [errors, setErrors] = useState({});

  const effectiveSearch = (search || globalSearch || '').trim();

  const fetchBlogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiService.getBlogs({
        status: statusFilter,
        page: currentPage,
        limit: PAGE_SIZE,
        search: effectiveSearch,
      });
      const list = Array.isArray(res?.data) ? res.data.map(normalizeBlog) : [];
      setItems(list);
      setTotalItems(res?.meta?.totalitems ?? list.length);
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Failed to Load Blogs',
        message: err?.message || 'Unable to fetch blogs from server.',
      });
    } finally {
      setLoading(false);
    }
  }, [statusFilter, currentPage, effectiveSearch, addToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBlogs();
    }, effectiveSearch ? 250 : 0);
    return () => clearTimeout(timer);
  }, [fetchBlogs, effectiveSearch]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, globalSearch]);

  const openCreate = () => {
    setEditingItem(null);
    setForm(createEmptyBlog());
    setErrors({});
    setViewMode('form');
  };

  const populateEditForm = (blog) => {
    setEditingItem(blog);
    setForm({
      title: blog.title || '',
      thumnailPreview: blog.image || '',
      thumnailFile: null,
      imagePreviews: blog.images || [],
      imageFiles: (blog.images || []).map(() => null),
      shortdescription: blog.shortdescription || '',
      description: blog.description || '',
      content: blog.content || '',
      tags: blog.tags?.length ? [...blog.tags] : [],
      tagInput: '',
      authorname: blog.authorname || '',
      faqs: blog.faqs?.length
        ? blog.faqs.map((f) => ({ ...f }))
        : [{ question: '', answer: '' }],
      status: blog.status || 'active',
      publishedat: toDateTimeLocalValue(blog.publishedat),
    });
    setErrors({});
    setViewMode('form');
  };

  const openEdit = async (blog) => {
    populateEditForm(blog);
    try {
      const res = await apiService.getBlogDetails(blog.id);
      if (res?.data) {
        populateEditForm(normalizeBlog(res.data));
      }
    } catch {
      // Fallback to row data
    }
  };

  const openDetails = async (blog) => {
    setViewItem(blog);
    setViewMode('details');
    setDetailsLoading(true);
    try {
      const res = await apiService.getBlogDetails(blog.id);
      if (res?.data) {
        setViewItem(normalizeBlog(res.data));
      }
    } catch (err) {
      addToast({
        type: 'warning',
        title: 'Details Notice',
        message: err?.message || 'Showing cached blog details.',
      });
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeForm = () => {
    if (submitting) return;
    setViewMode('list');
    setEditingItem(null);
  };

  const closeDetails = () => {
    setViewMode('list');
    setViewItem(null);
  };

  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = 'Blog title is required';
    if (!form.authorname.trim()) next.authorname = 'Author name is required';
    if (!form.shortdescription.trim()) next.shortdescription = 'Short description is required';
    if (!form.description.trim()) next.description = 'Description is required';
    if (!form.content.trim()) next.content = 'Article content is required';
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

    const cleanedTags = form.tags.map((t) => t.trim()).filter(Boolean);
    const cleanedFaqs = form.faqs
      .filter((f) => f.question.trim() && f.answer.trim())
      .map((f) => ({ question: f.question.trim(), answer: f.answer.trim() }));

    const formData = new FormData();
    if (editingItem) {
      formData.append('id', editingItem.id);
    }
    formData.append('title', form.title.trim());
    if (form.thumnailFile) {
      formData.append('thumnailimage', form.thumnailFile);
    }
    form.imageFiles.filter(Boolean).forEach((file) => {
      formData.append('images', file);
    });
    formData.append('shortdescription', form.shortdescription.trim());
    formData.append('description', form.description.trim());
    formData.append('content', form.content.trim());
    formData.append('tags', JSON.stringify(cleanedTags));
    formData.append('authorname', form.authorname.trim());
    formData.append('faqs', JSON.stringify(cleanedFaqs));
    formData.append('status', form.status);
    formData.append('publishedat', toIsoUtcString(form.publishedat));

    setSubmitting(true);
    try {
      if (editingItem) {
        const res = await apiService.updateBlog(formData);
        addToast({
          type: 'success',
          title: 'Blog Updated',
          message: res?.message || `"${form.title}" updated successfully.`,
        });
      } else {
        const res = await apiService.addBlog(formData);
        addToast({
          type: 'success',
          title: 'Blog Added',
          message: res?.message || `"${form.title}" published successfully.`,
        });
      }
      setViewMode('list');
      setEditingItem(null);
      await fetchBlogs();
    } catch (err) {
      addToast({
        type: 'error',
        title: editingItem ? 'Update Failed' : 'Create Failed',
        message: err?.message || 'Unable to save blog post.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      const res = await apiService.deleteBlog(deleteTarget.id);
      addToast({
        type: 'success',
        title: 'Blog Deleted',
        message: res?.message || `"${deleteTarget.title}" has been removed.`,
      });
      await fetchBlogs();
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Delete Failed',
        message: err?.message || 'Unable to delete blog post.',
      });
    }
  };

  // Tags helpers
  const addTag = () => {
    const val = form.tagInput.trim();
    if (!val) return;
    if (!form.tags.includes(val)) {
      setForm((prev) => ({
        ...prev,
        tags: [...prev.tags.filter(Boolean), val],
        tagInput: '',
      }));
    } else {
      setForm((prev) => ({ ...prev, tagInput: '' }));
    }
  };

  const removeTag = (idx) => {
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.filter((_, i) => i !== idx),
    }));
  };

  // FAQs helpers
  const updateFaq = (index, key, val) => {
    setForm((prev) => {
      const copy = [...prev.faqs];
      copy[index] = { ...copy[index], [key]: val };
      return { ...prev, faqs: copy };
    });
  };

  const addFaqRow = () => {
    setForm((prev) => ({
      ...prev,
      faqs: [...prev.faqs, { question: '', answer: '' }],
    }));
  };

  const removeFaqRow = (index) => {
    setForm((prev) => ({
      ...prev,
      faqs: prev.faqs.length > 1 ? prev.faqs.filter((_, i) => i !== index) : prev.faqs,
    }));
  };

  // PAGE-WISE BLOG DETAILS VIEW
  if (viewMode === 'details' && viewItem) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={closeDetails}
              className="mt-0.5 w-9 h-9 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-[#123C46] hover:bg-[#E8F5F1] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              title="Back to Blogs"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">{viewItem.title}</h1>
              <p className="text-sm text-slate-500 mt-0.5">
                By {viewItem.authorname || 'Design Irrigation Team'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <button type="button" onClick={closeDetails} className="admin-btn admin-btn-outline">
              <ArrowLeft className="w-4 h-4" />
              Back to Blogs
            </button>
            <button
              type="button"
              onClick={() => openEdit(viewItem)}
              className="admin-btn admin-btn-primary"
            >
              <Pencil className="w-4 h-4" />
              Edit Blog
            </button>
          </div>
        </div>

        <div className="admin-card p-6 space-y-6">
          {detailsLoading && (
            <div className="flex items-center gap-2 text-xs text-[#269A91] font-semibold">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Loading full blog details...
            </div>
          )}

          <div className="flex flex-col md:flex-row gap-6">
            <img
              src={viewItem.image}
              alt={viewItem.title}
              className="w-full md:w-64 h-52 rounded-2xl object-cover border border-slate-200 shrink-0 bg-slate-50"
            />
            <div className="space-y-3 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <StatusBadge status={viewItem.status} />
                {viewItem.publishedDateDisplay && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                    <Calendar className="w-3.5 h-3.5 text-[#269A91]" />
                    Published {viewItem.publishedDateDisplay}
                  </span>
                )}
                {viewItem.authorname && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                    <User className="w-3.5 h-3.5 text-[#176B70]" />
                    {viewItem.authorname}
                  </span>
                )}
              </div>

              {viewItem.shortdescription && (
                <p className="text-base font-bold text-[#123C46]">{viewItem.shortdescription}</p>
              )}

              <p className="text-sm text-slate-700 leading-relaxed">{viewItem.description}</p>

              {viewItem.tags?.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Tag className="w-3.5 h-3.5 text-[#B69A62]" />
                  {viewItem.tags.map((tag, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-0.5 rounded-full bg-[#E8F5F1] text-[#123C46] text-xs font-semibold"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {viewItem.content && (
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#176B70]">
                Article Content
              </span>
              <div
                className="text-sm text-slate-800 leading-relaxed prose max-w-none"
                dangerouslySetInnerHTML={{ __html: viewItem.content }}
              />
            </div>
          )}

          {viewItem.images?.length > 0 && (
            <div>
              <h4 className="text-sm font-bold text-slate-900 mb-3">Blog Gallery Images</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
                {viewItem.images.map((imgUrl, idx) => (
                  <img
                    key={idx}
                    src={imgUrl}
                    alt={`${viewItem.title} ${idx + 1}`}
                    className="w-full h-24 object-cover rounded-xl border border-slate-200 bg-slate-50"
                  />
                ))}
              </div>
            </div>
          )}

          {viewItem.faqs?.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-[#269A91]" />
                Frequently Asked Questions
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {viewItem.faqs.map((faq, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-[#E8F5F1]/60 border border-[#8BCBC1]/45"
                  >
                    <p className="text-xs font-bold text-[#123C46]">{faq.question}</p>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{faq.answer}</p>
                  </div>
                ))}
              </div>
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
              title="Back to Blogs"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                {editingItem ? 'Edit Blog Post' : 'Add New Blog Post'}
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Publish irrigation articles with images, tags, author info, and FAQs.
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
            Back to Blogs
          </button>
        </div>

        <div className="admin-card p-6">
          <form id="blog-form" onSubmit={handleSave} className="space-y-5 max-w-4xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="admin-label">Blog Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, title: e.target.value }));
                    setErrors((p) => ({ ...p, title: '' }));
                  }}
                  placeholder="e.g., How Drip Irrigation Saves 60% Water"
                  className={`admin-input ${errors.title ? 'admin-input--error' : ''}`}
                />
                {errors.title && <p className="text-xs text-red-600 mt-1">{errors.title}</p>}
              </div>

              <div>
                <label className="admin-label">Author Name *</label>
                <input
                  type="text"
                  value={form.authorname}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, authorname: e.target.value }));
                    setErrors((p) => ({ ...p, authorname: '' }));
                  }}
                  placeholder="e.g., Design Irrigation Team"
                  className={`admin-input ${errors.authorname ? 'admin-input--error' : ''}`}
                />
                {errors.authorname && (
                  <p className="text-xs text-red-600 mt-1">{errors.authorname}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="admin-label">Published Date &amp; Time</label>
                <input
                  type="datetime-local"
                  value={form.publishedat}
                  onChange={(e) => setForm((p) => ({ ...p, publishedat: e.target.value }))}
                  className="admin-input"
                />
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
              <label className="admin-label">Short Description *</label>
              <input
                type="text"
                value={form.shortdescription}
                onChange={(e) => {
                  setForm((p) => ({ ...p, shortdescription: e.target.value }));
                  setErrors((p) => ({ ...p, shortdescription: '' }));
                }}
                placeholder="Practical water-saving guide for landscapes and farms."
                className={`admin-input ${errors.shortdescription ? 'admin-input--error' : ''}`}
              />
              {errors.shortdescription && (
                <p className="text-xs text-red-600 mt-1">{errors.shortdescription}</p>
              )}
            </div>

            <div>
              <label className="admin-label">Overview Description *</label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => {
                  setForm((p) => ({ ...p, description: e.target.value }));
                  setErrors((p) => ({ ...p, description: '' }));
                }}
                placeholder="Overview of drip irrigation design principles."
                className={`admin-textarea ${errors.description ? 'admin-input--error' : ''}`}
              />
              {errors.description && (
                <p className="text-xs text-red-600 mt-1">{errors.description}</p>
              )}
            </div>

            <div>
              <label className="admin-label">Full Article Content (HTML / Markdown) *</label>
              <textarea
                rows={6}
                value={form.content}
                onChange={(e) => {
                  setForm((p) => ({ ...p, content: e.target.value }));
                  setErrors((p) => ({ ...p, content: '' }));
                }}
                placeholder="<p>Full article HTML or markdown content...</p>"
                className={`admin-textarea font-mono text-xs ${
                  errors.content ? 'admin-input--error' : ''
                }`}
              />
              {errors.content && <p className="text-xs text-red-600 mt-1">{errors.content}</p>}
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
                label="Blog Gallery Images (Multiple)"
                multiple
                value={form.imagePreviews}
                onChange={(vals) => setForm((p) => ({ ...p, imagePreviews: vals }))}
                onFileSelect={(files) =>
                  setForm((p) => ({
                    ...p,
                    imageFiles: [...p.imageFiles, ...files],
                  }))
                }
                onRemoveIndex={(idx) =>
                  setForm((p) => ({
                    ...p,
                    imageFiles: p.imageFiles.filter((_, i) => i !== idx),
                  }))
                }
                hint="Select multiple article images"
              />
            </div>

            {/* Tags Builder */}
            <div className="p-4 rounded-2xl bg-[#E8F5F1]/60 border border-[#8BCBC1]/50 space-y-3">
              <div>
                <h4 className="text-sm font-bold text-[#123C46]">Tags</h4>
                <p className="text-xs text-slate-500">
                  Add topic tags (e.g., drip, water-saving, landscape)
                </p>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={form.tagInput}
                  onChange={(e) => setForm((p) => ({ ...p, tagInput: e.target.value }))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTag();
                    }
                  }}
                  placeholder="Type tag and press Enter or Add"
                  className="admin-input flex-1"
                />
                <button
                  type="button"
                  onClick={addTag}
                  className="admin-btn admin-btn-outline text-xs py-2 px-3.5"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Tag
                </button>
              </div>

              {form.tags.filter(Boolean).length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {form.tags.map((tag, idx) =>
                    tag ? (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#8BCBC1] text-xs font-semibold text-[#123C46]"
                      >
                        #{tag}
                        <button
                          type="button"
                          onClick={() => removeTag(idx)}
                          className="text-slate-400 hover:text-red-600 cursor-pointer"
                          aria-label={`Remove tag ${tag}`}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ) : null
                  )}
                </div>
              )}
            </div>

            {/* FAQs Builder */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">FAQs</h4>
                  <p className="text-xs text-slate-500">
                    Question and answer pairs displayed with this article
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addFaqRow}
                  className="admin-btn admin-btn-outline text-xs py-1.5 px-3"
                >
                  <Plus className="w-3.5 h-3.5" /> Add FAQ
                </button>
              </div>

              <div className="space-y-3">
                {form.faqs.map((faq, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-white border border-slate-200/70 space-y-2 relative"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[#176B70]">
                        FAQ #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFaqRow(idx)}
                        className="p-1 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                        aria-label="Remove FAQ"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) => updateFaq(idx, 'question', e.target.value)}
                      placeholder="Question (e.g., How deep are drip lines laid?)"
                      className="admin-input"
                    />
                    <textarea
                      rows={2}
                      value={faq.answer}
                      onChange={(e) => updateFaq(idx, 'answer', e.target.value)}
                      placeholder="Answer (e.g., Typically 4 to 6 inches below mulch.)"
                      className="admin-textarea"
                    />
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
                    {editingItem ? 'Updating...' : 'Publishing...'}
                  </>
                ) : editingItem ? (
                  'Save Changes'
                ) : (
                  'Publish Blog'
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
          <h1 className="text-2xl font-extrabold text-slate-900">Blog Management</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Create and manage irrigation guides, case studies, tags, and FAQs.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchBlogs}
            disabled={loading}
            className="admin-btn admin-btn-outline"
            title="Refresh blogs"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button type="button" onClick={openCreate} className="admin-btn admin-btn-primary">
            <Plus className="w-4 h-4" />
            Add Blog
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
            placeholder="Search blogs by title, author, or tags..."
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
            aria-label="Filter blogs by status"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="admin-card overflow-hidden">
        {loading ? (
          <LoadingSkeleton rows={5} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No blogs found"
            description="Publish your first irrigation guide or reset your search filters."
            action={
              <button type="button" onClick={openCreate} className="admin-btn admin-btn-primary">
                <Plus className="w-4 h-4" />
                Add Blog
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
                    <th>Blog</th>
                    <th>Author &amp; Tags</th>
                    <th>Published</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((blog, idx) => {
                    const sNo = (currentPage - 1) * PAGE_SIZE + idx + 1;
                    return (
                      <tr key={blog.id}>
                        <td className="font-semibold text-slate-500">{sNo}</td>
                        <td>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openDetails(blog)}
                              className="p-2 rounded-xl text-slate-500 hover:text-[#269A91] hover:bg-[#E8F5F1] transition-colors cursor-pointer"
                              title="View blog details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEdit(blog)}
                              className="p-2 rounded-xl text-slate-500 hover:text-[#123C46] hover:bg-[#E8F5F1] transition-colors cursor-pointer"
                              title="Edit blog"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(blog)}
                              className="p-2 rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                              title="Delete blog"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center gap-3.5">
                            <img
                              src={blog.image}
                              alt={blog.title}
                              className="w-12 h-12 rounded-xl object-cover border border-slate-100 shrink-0 bg-slate-50"
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate max-w-[240px]">
                                {blog.title}
                              </p>
                              <p className="text-xs text-slate-500 truncate max-w-[260px]">
                                {blog.shortdescription || blog.description}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td>
                          <p className="text-xs font-semibold text-slate-800">
                            {blog.authorname || 'Design Irrigation Team'}
                          </p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {blog.tags?.slice(0, 3).map((tag, i) => (
                              <span
                                key={i}
                                className="px-2 py-0.5 rounded-full bg-[#E8F5F1] text-[#123C46] text-[10px] font-semibold"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="text-xs text-slate-500 whitespace-nowrap">
                          {blog.publishedDateDisplay || blog.createdAt || '-'}
                        </td>
                        <td>
                          <StatusBadge status={blog.status} />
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

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Blog"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
