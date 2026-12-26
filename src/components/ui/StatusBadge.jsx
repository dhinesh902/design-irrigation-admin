import React from 'react';

const STATUS_MAP = {
  Active: { cls: 'admin-badge-success', dot: 'bg-[#269A91]' },
  active: { cls: 'admin-badge-success', dot: 'bg-[#269A91]' },
  Inactive: { cls: 'admin-badge-neutral', dot: 'bg-slate-400' },
  inactive: { cls: 'admin-badge-neutral', dot: 'bg-slate-400' },
  New: { cls: 'admin-badge-info', dot: 'bg-[#123C46]' },
  'In Progress': { cls: 'admin-badge-warning', dot: 'bg-[#B69A62]' },
  Completed: { cls: 'admin-badge-success', dot: 'bg-[#269A91]' },
};

export default function StatusBadge({ status }) {
  const style = STATUS_MAP[status] || STATUS_MAP.Inactive;
  return (
    <span className={`admin-badge capitalize ${style.cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
  );
}
