import React from 'react';
import {
  LayoutDashboard,
  FolderKanban,
  Package,
  Images,
  Video,
  MessageSquareText,
  Settings,
  Droplets,
  ChevronLeft,
  ChevronRight,
  Plus,
  LogOut,
  X,
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'categories', label: 'Categories', icon: FolderKanban },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'gallery', label: 'Gallery', icon: Images },
  { id: 'videos', label: 'Video Testimonials', icon: Video },
  { id: 'enquiries', label: 'Contact Enquiries', icon: MessageSquareText },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  newEnquiriesCount = 0,
  onQuickAddProduct,
  onLogout,
  companyLogo,
}) {
  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`admin-sidebar fixed lg:sticky top-0 left-0 z-50 h-screen lg:h-[calc(100vh-1.7rem)] shrink-0 ${
          collapsed ? 'w-[84px]' : 'w-[258px]'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Floating Desktop Collapse Toggle (Matches Reference Image) */}
        <button
          type="button"
          onClick={onToggleCollapse}
          className="admin-sidebar-collapse-btn hidden lg:flex"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>

        {/* Top Brand + Nav Links */}
        <div className="p-4 flex flex-col gap-5 overflow-y-auto flex-1">
          {/* Brand Logo */}
          <div className={`flex items-center justify-between px-1.5 pt-1 ${collapsed ? 'justify-center' : ''}`}>
            <button
              type="button"
              onClick={() => {
                onSelectTab('dashboard');
                onCloseMobile();
              }}
              className="flex items-center gap-3 text-left cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full bg-white text-[#14532D] flex items-center justify-center shadow-md shrink-0 overflow-hidden">
                {companyLogo ? (
                  <img src={companyLogo} alt="Design Irrigation" className="w-full h-full object-cover" />
                ) : (
                  <Droplets className="w-5 h-5 fill-[#22A447] text-[#14532D]" />
                )}
              </div>
              {!collapsed && (
                <div className="leading-tight">
                  <span className="block text-[15px] font-bold tracking-tight text-white">
                    Design Irrigation
                  </span>
                  <span className="block text-[11px] font-medium text-emerald-200/75">
                    Admin Console
                  </span>
                </div>
              )}
            </button>

            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-lg text-white/75 hover:text-white hover:bg-white/10"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Items */}
          <nav className="flex flex-col gap-1.5 mt-1" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    onCloseMobile();
                  }}
                  title={collapsed ? item.label : undefined}
                  className={`admin-nav-item ${isActive ? 'admin-nav-item--active' : ''} ${
                    collapsed ? 'justify-center px-2' : ''
                  }`}
                >
                  <Icon className="admin-nav-icon w-[18px] h-[18px] shrink-0" />
                  {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                  {!collapsed && item.id === 'enquiries' && newEnquiriesCount > 0 && (
                    <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-[#B5E951] text-[#0E3A20]">
                      {newEnquiriesCount}
                    </span>
                  )}
                  {collapsed && item.id === 'enquiries' && newEnquiriesCount > 0 && (
                    <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#B5E951]" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Visual Field Card + Logout (Matches Reference Image) */}
        <div className="p-4 pt-2 space-y-3">
          {!collapsed ? (
            <div className="admin-sidebar-promo p-3">
              {/* Scenic SVG Irrigation Illustration */}
              <div className="rounded-xl overflow-hidden mb-2.5 h-24 relative bg-gradient-to-b from-emerald-200/90 via-emerald-400/70 to-[#14532D]">
                <svg viewBox="0 0 220 100" className="w-full h-full object-cover">
                  <rect width="220" height="100" fill="#d9f99d" opacity="0.25" />
                  <circle cx="176" cy="24" r="14" fill="#fef08a" opacity="0.95" />
                  <path d="M0 72 Q55 44 115 62 T220 52 L220 100 L0 100 Z" fill="#22A447" opacity="0.85" />
                  <path d="M0 82 Q70 58 145 78 T220 68 L220 100 L0 100 Z" fill="#14532D" />
                  <circle cx="62" cy="64" r="2.2" fill="#ecfccb" />
                  <circle cx="96" cy="70" r="2.2" fill="#ecfccb" />
                  <circle cx="132" cy="67" r="2.2" fill="#ecfccb" />
                  <path d="M62 64 Q62 48 52 44 M62 64 Q62 48 72 44" stroke="#ffffff" strokeWidth="1.5" fill="none" opacity="0.7" />
                  <path d="M132 67 Q132 50 122 46 M132 67 Q132 50 142 46" stroke="#ffffff" strokeWidth="1.5" fill="none" opacity="0.7" />
                </svg>
                <div className="absolute top-2 left-2.5 px-2 py-0.5 rounded-full bg-[#0E3A20]/70 text-[10px] font-semibold text-emerald-100 backdrop-blur-xs">
                  Field Catalog
                </div>
              </div>
              <button
                type="button"
                onClick={onQuickAddProduct}
                className="admin-sidebar-promo-btn"
              >
                <Plus className="w-4 h-4" />
                Add Product
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onQuickAddProduct}
              title="Quick Add Product"
              className="w-full py-2.5 rounded-xl bg-white/15 hover:bg-[#22A447] text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <Plus className="w-5 h-5" />
            </button>
          )}

          <button
            type="button"
            onClick={onLogout}
            title={collapsed ? 'Logout' : undefined}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold tracking-wider uppercase text-emerald-100/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
