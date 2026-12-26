import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Eye,
  Trash2,
  MessageSquareText,
  Mail,
  Phone,
  Calendar,
  ArrowLeft,
  RefreshCw,
  Tag,
} from 'lucide-react';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Pagination from '../components/ui/Pagination';
import EmptyState from '../components/ui/EmptyState';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import { useToast } from '../components/ui/ToastProvider';
import { apiService } from '../api/api_service';

const PAGE_SIZE = 10;

const normalizeContact = (item) => ({
  id: item.id,
  fullname: item.fullname ?? item.name ?? '',
  name: item.fullname ?? item.name ?? '',
  mobile: item.mobile ?? item.phone ?? '',
  email: item.email ?? '',
  interested: item.interested ?? item.subject ?? '',
  description: item.description ?? item.message ?? '',
  createdAt: (item.createdat || item.date || '').slice(0, 10),
  updatedAt: (item.updatedat || '').slice(0, 10),
});

export default function EnquiriesPage({ onSyncEnquiries, globalSearch }) {
  const { addToast } = useToast();
  const [items, setItems] = useState([]);
  const [totalItems, setTotalItems] = useState(0);

  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [viewItem, setViewItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const effectiveSearch = (search || globalSearch || '').trim();

  const fetchContacts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiService.getContacts({
        page: currentPage,
        limit: PAGE_SIZE,
        search: effectiveSearch,
      });
      const list = Array.isArray(res?.data) ? res.data.map(normalizeContact) : [];
      setItems(list);
      setTotalItems(res?.meta?.totalitems ?? list.length);
      onSyncEnquiries?.(list);
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Failed to Load Enquiries',
        message: err?.message || 'Unable to fetch contact enquiries from server.',
      });
    } finally {
      setLoading(false);
    }
  }, [currentPage, effectiveSearch, addToast, onSyncEnquiries]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchContacts();
    }, effectiveSearch ? 250 : 0);
    return () => clearTimeout(timer);
  }, [fetchContacts, effectiveSearch]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, globalSearch]);

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      const res = await apiService.deleteContact(deleteTarget.id);
      addToast({
        type: 'success',
        title: 'Enquiry Deleted',
        message: res?.message || `Enquiry from ${deleteTarget.fullname} has been removed.`,
      });
      if (viewItem?.id === deleteTarget.id) {
        setViewItem(null);
      }
      await fetchContacts();
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Delete Failed',
        message: err?.message || 'Unable to delete enquiry.',
      });
    }
  };

  // PAGE-WISE ENQUIRY DETAILS VIEW
  if (viewItem) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={() => setViewItem(null)}
              className="mt-0.5 w-9 h-9 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-[#123C46] hover:bg-[#E8F5F1] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              title="Back to Enquiries"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">Enquiry Details</h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Submitted on {viewItem.createdAt || '-'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setViewItem(null)}
              className="admin-btn admin-btn-outline"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Enquiries
            </button>
            <a
              href={`mailto:${viewItem.email}?subject=Re: ${encodeURIComponent(
                viewItem.interested || 'Design Irrigation Enquiry'
              )}`}
              className="admin-btn admin-btn-primary"
            >
              <Mail className="w-4 h-4" />
              Reply via Email
            </a>
          </div>
        </div>

        <div className="admin-card p-6 space-y-6 max-w-4xl">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-xl font-bold text-slate-900">{viewItem.fullname}</h2>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 mt-2">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#269A91]" />
                  {viewItem.email}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#269A91]" />
                  {viewItem.mobile}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#269A91]" />
                  {viewItem.createdAt || '-'}
                </span>
              </div>
            </div>

            {viewItem.interested && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E8F5F1] text-[#123C46] text-xs font-bold">
                <Tag className="w-3.5 h-3.5 text-[#269A91]" />
                {viewItem.interested}
              </span>
            )}
          </div>

          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Enquiry Description
            </span>
            <p className="text-sm text-slate-700 leading-relaxed mt-2 bg-slate-50 p-4 rounded-2xl border border-slate-100">
              {viewItem.description}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Contact Us Enquiries</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            View and manage customer enquiries submitted from the website contact form.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchContacts}
          disabled={loading}
          className="admin-btn admin-btn-outline self-start sm:self-auto"
          title="Refresh enquiries"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Search Bar */}
      <div className="admin-card p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name, email, mobile, or interest..."
            className="admin-input pl-10"
          />
        </div>
        <span className="text-xs font-semibold text-slate-500">{totalItems} total enquiries</span>
      </div>

      {/* Table */}
      <div className="admin-card overflow-hidden">
        {loading ? (
          <LoadingSkeleton rows={5} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={MessageSquareText}
            title="No enquiries found"
            description="Try clearing your search filter or check back later."
          />
        ) : (
          <div className="p-5 pt-2">
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th className="w-16">S.No</th>
                    <th>Actions</th>
                    <th>Customer</th>
                    <th>Contact</th>
                    <th>Interested In</th>
                    <th>Description</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((enq, idx) => {
                    const sNo = (currentPage - 1) * PAGE_SIZE + idx + 1;
                    return (
                      <tr key={enq.id}>
                        <td className="font-semibold text-slate-500">{sNo}</td>
                        <td>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setViewItem(enq)}
                              className="p-2 rounded-xl text-slate-500 hover:text-[#123C46] hover:bg-[#E8F5F1] transition-colors cursor-pointer"
                              title="View enquiry details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(enq)}
                              className="p-2 rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                              title="Delete enquiry"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                        <td>
                          <p className="font-bold text-slate-900">{enq.fullname}</p>
                          <p className="text-[11px] text-slate-400">ID: {enq.id}</p>
                        </td>
                        <td>
                          <p className="text-xs text-slate-700 font-medium">{enq.email}</p>
                          <p className="text-xs text-slate-500">{enq.mobile}</p>
                        </td>
                        <td>
                          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#E8F5F1] text-[#123C46] text-xs font-semibold">
                            {enq.interested || '-'}
                          </span>
                        </td>
                        <td className="max-w-xs">
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                            {enq.description}
                          </p>
                        </td>
                        <td className="text-xs text-slate-500 whitespace-nowrap">
                          {enq.createdAt || '-'}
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
        title="Delete Enquiry"
        message={`Are you sure you want to delete the enquiry from "${deleteTarget?.fullname}"?`}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
