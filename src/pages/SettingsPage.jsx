import React, { useState } from 'react';
import {
  Building2,
  Phone,
  Share2,
  Globe,
  Save,
  RotateCcw,
} from 'lucide-react';
import ImageUpload from '../components/ui/ImageUpload';
import { useToast } from '../components/ui/ToastProvider';

export default function SettingsPage({ settings, onSaveSettings }) {
  const { addToast } = useToast();
  const [form, setForm] = useState(settings);
  const [errors, setErrors] = useState({});

  const updateField = (key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.companyName.trim()) nextErrors.companyName = 'Company name is required';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = 'Enter a valid primary email address';
    }
    if (!form.phone.trim()) nextErrors.phone = 'Primary phone number is required';
    if (!form.address.trim()) nextErrors.address = 'Business address is required';
    if (!form.seoTitle.trim()) nextErrors.seoTitle = 'SEO Meta Title is required';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) {
      addToast({
        type: 'error',
        title: 'Validation Error',
        message: 'Please fix the highlighted fields before saving settings.',
      });
      return;
    }
    onSaveSettings(form);
    addToast({
      type: 'success',
      title: 'Settings Saved',
      message: 'Company information, contact details, and SEO settings have been updated.',
    });
  };

  const handleReset = () => {
    setForm(settings);
    setErrors({});
    addToast({
      type: 'info',
      title: 'Changes Discarded',
      message: 'Form values reverted to last saved settings.',
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Settings</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Configure Design Irrigation company profile, contact details, social links, and SEO.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button type="button" onClick={handleReset} className="admin-btn admin-btn-outline">
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
          <button type="submit" className="admin-btn admin-btn-primary">
            <Save className="w-4 h-4" />
            Save All Settings
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Company Info & Logo */}
        <div className="lg:col-span-7 space-y-6">
          {/* Company Information */}
          <div className="admin-card p-6 space-y-5">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#14532D] flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Company Information</h2>
                <p className="text-xs text-slate-500">Brand identity displayed across the website</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="admin-label">Company Name *</label>
                <input
                  type="text"
                  value={form.companyName}
                  onChange={(e) => updateField('companyName', e.target.value)}
                  className={`admin-input ${errors.companyName ? 'admin-input--error' : ''}`}
                  placeholder="Design Irrigation Systems Pvt. Ltd."
                />
                {errors.companyName && (
                  <p className="text-xs text-red-600 mt-1">{errors.companyName}</p>
                )}
              </div>

              <div>
                <label className="admin-label">Company Tagline</label>
                <input
                  type="text"
                  value={form.tagline}
                  onChange={(e) => updateField('tagline', e.target.value)}
                  className="admin-input"
                  placeholder="Precision Water Solutions..."
                />
              </div>

              <ImageUpload
                label="Company Logo"
                value={form.logoUrl}
                onChange={(val) => updateField('logoUrl', val)}
                hint="Recommended: Square PNG or SVG with transparent background"
              />
            </div>
          </div>

          {/* Contact Details */}
          <div className="admin-card p-6 space-y-5">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
              <div className="w-9 h-9 rounded-xl bg-green-50 text-[#22A447] flex items-center justify-center">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Contact Details & Address</h2>
                <p className="text-xs text-slate-500">Public inquiry channels and office location</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="admin-label">Primary Email *</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  className={`admin-input ${errors.email ? 'admin-input--error' : ''}`}
                />
                {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
              </div>

              <div>
                <label className="admin-label">Support Email</label>
                <input
                  type="email"
                  value={form.supportEmail}
                  onChange={(e) => updateField('supportEmail', e.target.value)}
                  className="admin-input"
                />
              </div>

              <div>
                <label className="admin-label">Primary Phone Number *</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  className={`admin-input ${errors.phone ? 'admin-input--error' : ''}`}
                />
                {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
              </div>

              <div>
                <label className="admin-label">Alternate / Landline Phone</label>
                <input
                  type="text"
                  value={form.alternatePhone}
                  onChange={(e) => updateField('alternatePhone', e.target.value)}
                  className="admin-input"
                />
              </div>
            </div>

            <div>
              <label className="admin-label">Business Address *</label>
              <textarea
                rows={2}
                value={form.address}
                onChange={(e) => updateField('address', e.target.value)}
                className={`admin-textarea ${errors.address ? 'admin-input--error' : ''}`}
              />
              {errors.address && <p className="text-xs text-red-600 mt-1">{errors.address}</p>}
            </div>

            <div>
              <label className="admin-label">Working Hours</label>
              <input
                type="text"
                value={form.workingHours}
                onChange={(e) => updateField('workingHours', e.target.value)}
                className="admin-input"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Social Links & SEO Settings */}
        <div className="lg:col-span-5 space-y-6">
          {/* Social Media Links */}
          <div className="admin-card p-6 space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
              <div className="w-9 h-9 rounded-xl bg-lime-50 text-lime-700 flex items-center justify-center">
                <Share2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Social Media Links</h2>
                <p className="text-xs text-slate-500">Official social handles linked in footer</p>
              </div>
            </div>

            <div>
              <label className="admin-label">Facebook URL</label>
              <input
                type="url"
                value={form.facebook}
                onChange={(e) => updateField('facebook', e.target.value)}
                className="admin-input"
                placeholder="https://facebook.com/..."
              />
            </div>
            <div>
              <label className="admin-label">Instagram URL</label>
              <input
                type="url"
                value={form.instagram}
                onChange={(e) => updateField('instagram', e.target.value)}
                className="admin-input"
                placeholder="https://instagram.com/..."
              />
            </div>
            <div>
              <label className="admin-label">LinkedIn URL</label>
              <input
                type="url"
                value={form.linkedin}
                onChange={(e) => updateField('linkedin', e.target.value)}
                className="admin-input"
                placeholder="https://linkedin.com/company/..."
              />
            </div>
            <div>
              <label className="admin-label">YouTube Channel URL</label>
              <input
                type="url"
                value={form.youtube}
                onChange={(e) => updateField('youtube', e.target.value)}
                className="admin-input"
                placeholder="https://youtube.com/@..."
              />
            </div>
          </div>

          {/* Website SEO Settings */}
          <div className="admin-card p-6 space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
              <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Website SEO Settings</h2>
                <p className="text-xs text-slate-500">Global search engine metadata</p>
              </div>
            </div>

            <div>
              <label className="admin-label">Meta Title *</label>
              <input
                type="text"
                value={form.seoTitle}
                onChange={(e) => updateField('seoTitle', e.target.value)}
                className={`admin-input ${errors.seoTitle ? 'admin-input--error' : ''}`}
              />
              {errors.seoTitle && <p className="text-xs text-red-600 mt-1">{errors.seoTitle}</p>}
              <p className="text-[11px] text-slate-400 mt-1">
                {form.seoTitle.length} / 70 characters recommended
              </p>
            </div>

            <div>
              <label className="admin-label">Meta Description</label>
              <textarea
                rows={3}
                value={form.seoDescription}
                onChange={(e) => updateField('seoDescription', e.target.value)}
                className="admin-textarea"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                {form.seoDescription.length} / 160 characters recommended
              </p>
            </div>

            <div>
              <label className="admin-label">Meta Keywords</label>
              <textarea
                rows={2}
                value={form.seoKeywords}
                onChange={(e) => updateField('seoKeywords', e.target.value)}
                className="admin-textarea"
                placeholder="Comma-separated keywords"
              />
            </div>

            {/* Live Search Preview Snippet */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Google Search Preview
              </span>
              <p className="text-sm font-semibold text-blue-700 mt-1 line-clamp-1">
                {form.seoTitle || 'Design Irrigation'}
              </p>
              <p className="text-[11px] text-[#14532D]">https://www.designirrigation.com</p>
              <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                {form.seoDescription}
              </p>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
