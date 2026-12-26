import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Eye,
  Trash2,
  ClipboardList,
  Mail,
  Phone,
  Calendar,
  ArrowLeft,
  RefreshCw,
  Building2,
  MapPin,
  Package,
  Paperclip,
  ExternalLink,
  X,
} from 'lucide-react';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Pagination from '../components/ui/Pagination';
import EmptyState from '../components/ui/EmptyState';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import { useToast } from '../components/ui/ToastProvider';
import { apiService, resolveAssetUrl } from '../api/api_service';

const PAGE_SIZE = 10;

const safeParseArray = (val) => {
  if (!val) return [];
  if (Array.isArray(val)) return val.map((x) => String(x));
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed.map((x) => String(x)) : [];
    } catch {
      return val ? [val] : [];
    }
  }
  return [];
};

const normalizeQuote = (item) => ({
  id: item.id,
  fullname: String(item.fullname || ''),
  emailaddress: String(item.emailaddress || ''),
  phonenumber: String(item.phonenumber || ''),
  companyname: String(item.companyname || ''),
  applicationtype: String(item.applicationtype || ''),
  projectlocation: String(item.projectlocation || ''),
  projecttype: String(item.projecttype || ''),
  requiredproducts: safeParseArray(item.requiredproducts),
  quantity: String(item.quantity || ''),
  estimatedarea: String(item.estimatedarea || ''),
  areaunit: String(item.areaunit || ''),
  preferredcontactmethod: String(item.preferredcontactmethod || ''),
  attachment: resolveAssetUrl(item.attachment || ''),
  projectdescription: String(item.projectdescription || ''),
  createdAt: String(item.createdat || '').slice(0, 10),
  updatedAt: String(item.updatedat || '').slice(0, 10),
});

const getCurrentMonthRange = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const pad = (n) => String(n).padStart(2, '0');
  const firstDay = `${year}-${pad(month + 1)}-01`;
  const lastDate = new Date(year, month + 1, 0).getDate();
  const lastDay = `${year}-${pad(month + 1)}-${pad(lastDate)}`;
  return { firstDay, lastDay };
};

export default function QuotesPage({ globalSearch }) {
  const { addToast } = useToast();
  const [items, setItems] = useState([]);
  const [totalItems, setTotalItems] = useState(0);

  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState(() => getCurrentMonthRange().firstDay);
  const [toDate, setToDate] = useState(() => getCurrentMonthRange().lastDay);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [viewItem, setViewItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const effectiveSearch = (search || globalSearch || '').trim();

  const fetchQuotes = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiService.getQuotes({
        page: currentPage,
        limit: PAGE_SIZE,
        search: effectiveSearch,
        fromdate: fromDate,
        todate: toDate,
      });
      const list = Array.isArray(res?.data) ? res.data.map(normalizeQuote) : [];
      setItems(list);
      setTotalItems(res?.meta?.totalitems ?? list.length);
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Failed to Load Quotes',
        message: err?.message || 'Unable to fetch quote requests from server.',
      });
    } finally {
      setLoading(false);
    }
  }, [currentPage, effectiveSearch, fromDate, toDate, addToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchQuotes();
    }, effectiveSearch ? 250 : 0);
    return () => clearTimeout(timer);
  }, [fetchQuotes, effectiveSearch]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, fromDate, toDate, globalSearch]);

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      const res = await apiService.deleteQuote(deleteTarget.id);
      addToast({
        type: 'success',
        title: 'Quote Deleted',
        message: res?.message || `Quote from ${deleteTarget.fullname} has been removed.`,
      });
      if (viewItem?.id === deleteTarget.id) {
        setViewItem(null);
      }
      await fetchQuotes();
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Delete Failed',
        message: err?.message || 'Unable to delete quote.',
      });
    }
  };

  // PAGE-WISE QUOTE DETAILS VIEW
  if (viewItem) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={() => setViewItem(null)}
              className="mt-0.5 w-9 h-9 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-[#123C46] hover:bg-[#E8F5F1] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              title="Back to Quotes"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">Quote Request Details</h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Submitted on {viewItem.createdAt || '-'} · Quote #{viewItem.id}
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
              Back to Quotes
            </button>
            <a
              href={`mailto:${viewItem.emailaddress}?subject=Quotation: ${encodeURIComponent(
                viewItem.applicationtype || 'Design Irrigation'
              )}`}
              className="admin-btn admin-btn-primary"
            >
              <Mail className="w-4 h-4" />
              Send Quote Email
            </a>
          </div>
        </div>

        <div className="admin-card p-6 space-y-6 max-w-5xl">
          {/* Customer Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100">
            <div>
              <h2 className="text-xl font-bold text-slate-900">{viewItem.fullname}</h2>
              {viewItem.companyname && (
                <p className="text-sm font-semibold text-[#176B70] flex items-center gap-1.5 mt-1">
                  <Building2 className="w-4 h-4" />
                  {viewItem.companyname}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 mt-2.5">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#269A91]" />
                  {viewItem.emailaddress}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#269A91]" />
                  {viewItem.phonenumber}
                </span>
                {viewItem.projectlocation && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#B69A62]" />
                    {viewItem.projectlocation}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {viewItem.applicationtype && (
                <span className="px-3 py-1 rounded-full bg-[#E8F5F1] text-[#123C46] text-xs font-bold">
                  {viewItem.applicationtype}
                </span>
              )}
              {viewItem.projecttype && (
                <span className="px-3 py-1 rounded-full bg-[#B69A62]/15 text-[#967a44] text-xs font-bold">
                  {viewItem.projecttype}
                </span>
              )}
            </div>
          </div>

          {/* Project Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="p-3.5 rounded-2xl bg-[#E8F5F1]/60 border border-[#8BCBC1]/45">
              <span className="text-[11px] font-semibold text-slate-500">Estimated Area</span>
              <p className="text-sm font-bold text-[#123C46] mt-0.5">
                {viewItem.estimatedarea
                  ? `${viewItem.estimatedarea} ${viewItem.areaunit}`.trim()
                  : '-'}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#E8F5F1]/60 border border-[#8BCBC1]/45">
              <span className="text-[11px] font-semibold text-slate-500">Quantity</span>
              <p className="text-sm font-bold text-[#123C46] mt-0.5">
                {viewItem.quantity || '-'}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#E8F5F1]/60 border border-[#8BCBC1]/45">
              <span className="text-[11px] font-semibold text-slate-500">
                Preferred Contact
              </span>
              <p className="text-sm font-bold text-[#123C46] mt-0.5">
                {viewItem.preferredcontactmethod || '-'}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#E8F5F1]/60 border border-[#8BCBC1]/45">
              <span className="text-[11px] font-semibold text-slate-500">Submitted Date</span>
              <p className="text-sm font-bold text-[#123C46] mt-0.5">
                {viewItem.createdAt || '-'}
              </p>
            </div>
          </div>

          {/* Required Products */}
          {viewItem.requiredproducts.length > 0 && (
            <div>
              <h4 className="text-sm font-bold text-slate-900 mb-2.5 flex items-center gap-1.5">
                <Package className="w-4 h-4 text-[#269A91]" />
                Required Products
              </h4>
              <div className="flex flex-wrap gap-2">
                {viewItem.requiredproducts.map((prod, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded-full bg-[#E8F5F1] border border-[#8BCBC1]/50 text-xs font-semibold text-[#123C46]"
                  >
                    {prod}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Project Description */}
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Project Description
            </span>
            <p className="text-sm text-slate-700 leading-relaxed mt-2 bg-slate-50 p-4 rounded-2xl border border-slate-100">
              {viewItem.projectdescription || '-'}
            </p>
          </div>

          {/* Attachment */}
          {viewItem.attachment && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Paperclip className="w-4 h-4 text-[#269A91]" />
                  Site / Layout Attachment
                </h4>
                <a
                  href={viewItem.attachment}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold text-[#176B70] hover:underline inline-flex items-center gap-1"
                >
                  Open Full File <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 max-w-md">
                <img
                  src={viewItem.attachment}
                  alt="Quote attachment"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                  className="w-full max-h-64 object-contain"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Quotes</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Review project quotation requests, required irrigation products, and attachments.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchQuotes}
          disabled={loading}
          className="admin-btn admin-btn-outline self-start sm:self-auto"
          title="Refresh quotes"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Search & Date Filters */}
      <div className="admin-card p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer, company, location, or application..."
            className="admin-input pl-10"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Calendar className="w-3.5 h-3.5" />
            <span>From:</span>
          </div>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="admin-input w-40 py-1.5 text-xs"
            aria-label="From date"
          />

          <span className="text-xs font-semibold text-slate-500">To:</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="admin-input w-40 py-1.5 text-xs"
            aria-label="To date"
          />

          {(fromDate || toDate) && (
            <button
              type="button"
              onClick={() => {
                setFromDate('');
                setToDate('');
              }}
              className="admin-btn admin-btn-outline text-xs py-1.5 px-2.5"
              title="Clear date filters"
            >
              <X className="w-3.5 h-3.5" />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Datatable */}
      <div className="admin-card overflow-hidden">
        {loading ? (
          <LoadingSkeleton rows={5} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No quotes found"
            description="Try adjusting your search or date range filter."
          />
        ) : (
          <div className="p-5 pt-2">
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th className="w-16">S.No</th>
                    <th>Actions</th>
                    <th>Customer &amp; Company</th>
                    <th>Application &amp; Location</th>
                    <th>Products &amp; Area</th>
                    <th>Preferred Contact</th>
                    <th>Submitted</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((q, idx) => {
                    const sNo = (currentPage - 1) * PAGE_SIZE + idx + 1;
                    return (
                      <tr key={q.id}>
                        <td className="font-semibold text-slate-500">{sNo}</td>
                        <td>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setViewItem(q)}
                              className="p-2 rounded-xl text-slate-500 hover:text-[#123C46] hover:bg-[#E8F5F1] transition-colors cursor-pointer"
                              title="View quote details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(q)}
                              className="p-2 rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                              title="Delete quote"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                        <td>
                          <p className="font-bold text-slate-900">{q.fullname}</p>
                          <p className="text-xs font-medium text-[#176B70]">{q.companyname}</p>
                          <p className="text-[11px] text-slate-500">
                            {q.emailaddress} · {q.phonenumber}
                          </p>
                        </td>
                        <td>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-[#E8F5F1] text-[#123C46] text-xs font-semibold">
                            {q.applicationtype || '-'}
                          </span>
                          <p className="text-xs text-slate-600 mt-1">
                            {[q.projecttype, q.projectlocation].filter(Boolean).join(' · ')}
                          </p>
                        </td>
                        <td>
                          <div className="flex flex-wrap gap-1">
                            {q.requiredproducts.slice(0, 2).map((p, i) => (
                              <span
                                key={i}
                                className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-semibold"
                              >
                                {p}
                              </span>
                            ))}
                            {q.requiredproducts.length > 2 && (
                              <span className="text-[10px] font-semibold text-slate-400">
                                +{q.requiredproducts.length - 2}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1">
                            {[
                              q.estimatedarea ? `${q.estimatedarea} ${q.areaunit}`.trim() : '',
                              q.quantity,
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        </td>
                        <td className="text-xs font-semibold text-slate-700">
                          {q.preferredcontactmethod || '-'}
                        </td>
                        <td className="text-xs text-slate-500 whitespace-nowrap">
                          {q.createdAt || '-'}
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
        title="Delete Quote"
        message={`Are you sure you want to delete the quote request from "${deleteTarget?.fullname}"?`}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
