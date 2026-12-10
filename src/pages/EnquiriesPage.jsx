import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Eye,
  Trash2,
  MessageSquareText,
  Filter,
  Mail,
  Phone,
  Calendar,
} from 'lucide-react';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Pagination from '../components/ui/Pagination';
import StatusBadge from '../components/ui/StatusBadge';
import EmptyState from '../components/ui/EmptyState';
import { useToast } from '../components/ui/ToastProvider';

const PAGE_SIZE = 5;
const ENQUIRY_STATUSES = ['New', 'In Progress', 'Completed'];

export default function EnquiriesPage({
  enquiries,
  onUpdateEnquiryStatus,
  onDeleteEnquiry,
  globalSearch,
}) {
  const { addToast } = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  const [viewItem, setViewItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, globalSearch]);

  const effectiveSearch = (search || globalSearch || '').trim().toLowerCase();

  const filtered = useMemo(() => {
    return enquiries.filter((enq) => {
      const matchesSearch =
        !effectiveSearch ||
        enq.name.toLowerCase().includes(effectiveSearch) ||
        enq.email.toLowerCase().includes(effectiveSearch) ||
        enq.phone.toLowerCase().includes(effectiveSearch) ||
        enq.subject.toLowerCase().includes(effectiveSearch);
      const matchesStatus = statusFilter === 'All' || enq.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [enquiries, effectiveSearch, statusFilter]);

  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleStatusChange = (id, newStatus) => {
    onUpdateEnquiryStatus(id, newStatus);
    if (viewItem?.id === id) {
      setViewItem((prev) => (prev ? { ...prev, status: newStatus } : null));
    }
    addToast({
      type: 'success',
      title: 'Status Updated',
      message: `Enquiry marked as "${newStatus}".`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Contact Us Enquiries</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Track, respond to, and update customer quotation and product enquiries.
          </p>
        </div>

        {/* Status Summary Chips */}
        <div className="flex flex-wrap items-center gap-2">
          {ENQUIRY_STATUSES.map((st) => {
            const count = enquiries.filter((e) => e.status === st).length;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(statusFilter === st ? 'All' : st)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#14532D] text-white border-[#14532D]'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                {st}: {count}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filters Bar */}
      <div className="admin-card p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name, email, phone, or subject..."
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
            className="admin-select w-40"
            aria-label="Filter enquiries by status"
          >
            <option value="All">All Enquiries</option>
            {ENQUIRY_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="admin-card overflow-hidden">
        {paginated.length === 0 ? (
          <EmptyState
            icon={MessageSquareText}
            title="No enquiries found"
            description="Try clearing your search or status filter."
          />
        ) : (
          <div className="p-5 pt-2">
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Contact</th>
                    <th>Subject</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((enq) => (
                    <tr key={enq.id}>
                      <td>
                        <p className="font-bold text-slate-900">{enq.name}</p>
                        <p className="text-[11px] text-slate-400">ID: {enq.id}</p>
                      </td>
                      <td>
                        <p className="text-xs text-slate-700 font-medium">{enq.email}</p>
                        <p className="text-xs text-slate-500">{enq.phone}</p>
                      </td>
                      <td className="max-w-xs">
                        <p className="text-xs font-medium text-slate-800 line-clamp-2">
                          {enq.subject}
                        </p>
                      </td>
                      <td className="text-xs text-slate-500 whitespace-nowrap">{enq.date}</td>
                      <td>
                        <select
                          value={enq.status}
                          onChange={(e) => handleStatusChange(enq.id, e.target.value)}
                          className="text-xs font-semibold rounded-full px-2.5 py-1 border border-slate-200 bg-slate-50 text-slate-800 outline-none focus:border-[#22A447] cursor-pointer"
                          aria-label={`Change status for ${enq.name}`}
                        >
                          {ENQUIRY_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setViewItem(enq)}
                            className="p-2 rounded-xl text-slate-500 hover:text-[#14532D] hover:bg-emerald-50 transition-colors cursor-pointer"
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
                    </tr>
                  ))}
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

      {/* View Enquiry Modal */}
      <Modal
        isOpen={Boolean(viewItem)}
        onClose={() => setViewItem(null)}
        title="Enquiry Details"
        subtitle={viewItem ? `Submitted on ${viewItem.date}` : ''}
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setViewItem(null)}
              className="admin-btn admin-btn-outline"
            >
              Close
            </button>
            <a
              href={viewItem ? `mailto:${viewItem.email}?subject=Re: ${viewItem.subject}` : '#'}
              className="admin-btn admin-btn-primary"
            >
              <Mail className="w-4 h-4" /> Reply via Email
            </a>
          </>
        }
      >
        {viewItem && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{viewItem.name}</h3>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
                  <span className="inline-flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-[#22A447]" /> {viewItem.email}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-[#22A447]" /> {viewItem.phone}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#22A447]" /> {viewItem.date}
                  </span>
                </div>
              </div>
              <StatusBadge status={viewItem.status} />
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Subject
              </span>
              <p className="text-sm font-bold text-slate-900 mt-1">{viewItem.subject}</p>
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Message
              </span>
              <p className="text-sm text-slate-700 leading-relaxed mt-1.5 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                {viewItem.message}
              </p>
            </div>

            <div>
              <label className="admin-label">Update Enquiry Status</label>
              <div className="flex flex-wrap gap-2">
                {ENQUIRY_STATUSES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleStatusChange(viewItem.id, st)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      viewItem.status === st
                        ? 'bg-[#14532D] text-white border-[#14532D]'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Enquiry"
        message={`Are you sure you want to delete the enquiry from "${deleteTarget?.name}"?`}
        onConfirm={() => {
          onDeleteEnquiry(deleteTarget.id);
          addToast({
            type: 'success',
            title: 'Enquiry Deleted',
            message: `Enquiry from ${deleteTarget.name} has been removed.`,
          });
        }}
      />
    </div>
  );
}
