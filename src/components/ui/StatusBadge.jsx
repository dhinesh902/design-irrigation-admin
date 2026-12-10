import React from 'react';

const STATUS_MAP = {
  Active: { cls: 'admin-badge-success', dot: 'bg-[#22A447]' },
  Inactive: { cls: 'admin-badge-neutral', dot: 'bg-slate-400' },
  New: { cls: 'admin-badge-info', dot: 'bg-blue-600' },
  'In Progress': { cls: 'admin-badge-warning', dot: 'bg-amber-500' },
  Completed: { cls: 'admin-badge-success', dot: 'bg-[#22A447]' },
};

export default function StatusBadge({ status }) {
  const style = STATUS_MAP[status] || STATUS_MAP.Inactive;
  return (
    <span className={`admin-badge ${style.cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
  );
}
