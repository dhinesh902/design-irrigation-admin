import React from 'react';
import { Home, ChevronRight } from 'lucide-react';

export default function Breadcrumb({ items = [], onNavigate }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
      <button
        type="button"
        onClick={() => onNavigate('dashboard')}
        className="inline-flex items-center gap-1 hover:text-[#14532D] transition-colors cursor-pointer"
      >
        <Home className="w-3.5 h-3.5" />
        <span>Admin</span>
      </button>
      {items.map((item, idx) => (
        <React.Fragment key={item.label}>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          {idx === items.length - 1 ? (
            <span className="font-semibold text-[#14532D]">{item.label}</span>
          ) : (
            <button
              type="button"
              onClick={() => item.tab && onNavigate(item.tab)}
              className="hover:text-[#14532D] transition-colors cursor-pointer"
            >
              {item.label}
            </button>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}
