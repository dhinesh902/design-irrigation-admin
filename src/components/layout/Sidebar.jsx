import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  FolderKanban,
  Package,
  Layers,
  Images,
  Video,
  MessageSquareText,
  BookOpen,
  ClipboardList,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  LogOut,
  X,
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'categories', label: 'Categories', icon: FolderKanban },
  { id: 'products', label: 'Products', icon: Package },
  {
    id: 'applications-group',
    label: 'Applications',
    icon: Layers,
    children: [
      { id: 'applications', label: 'Application' },
      { id: 'application-products', label: 'Assign Application Products' },
    ],
  },
  { id: 'gallery', label: 'Gallery', icon: Images },
  { id: 'blogs', label: 'Blogs', icon: BookOpen },
  { id: 'videos', label: 'Video Testimonials', icon: Video },
  { id: 'quotes', label: 'Quotes', icon: ClipboardList },
  { id: 'enquiries', label: 'Contact Enquiries', icon: MessageSquareText },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function getBreadcrumbTrail(activeTab) {
  for (const item of NAV_ITEMS) {
    if (item.id === activeTab) {
      return [{ label: item.label, tab: item.id }];
    }
    if (item.children) {
      const child = item.children.find((c) => c.id === activeTab);
      if (child) {
        return [
          { label: item.label, tab: item.children[0].id },
          { label: child.label, tab: child.id },
        ];
      }
    }
  }
  return [{ label: NAV_ITEMS[0].label, tab: NAV_ITEMS[0].id }];
}

export default function Sidebar({
  activeTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  newEnquiriesCount = 0,
  onLogout,
  companyLogo,
}) {
  const isChildActive = (item) =>
    Boolean(item.children?.some((c) => c.id === activeTab));

  const [openGroups, setOpenGroups] = useState({ 'applications-group': true });

  useEffect(() => {
    NAV_ITEMS.forEach((item) => {
      if (item.children && isChildActive(item)) {
        setOpenGroups((prev) => ({ ...prev, [item.id]: true }));
      }
    });
  }, [activeTab]);

  const toggleGroup = (groupId) => {
    setOpenGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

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
        className={`admin-sidebar fixed lg:relative top-0 left-0 z-50 h-screen lg:h-[calc(100vh-0.9rem)] shrink-0 ${collapsed ? 'w-[84px]' : 'w-[252px]'
          } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Floating Desktop Collapse Toggle */}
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
          <div
            className={`flex items-center justify-between px-1.5 pt-1 ${collapsed ? 'justify-center' : ''
              }`}
          >
            <button
              type="button"
              onClick={() => {
                onSelectTab('dashboard');
                onCloseMobile();
              }}
              className="flex items-center gap-3 text-left cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full bg-white text-[#123C46] flex items-center justify-center shadow-md shrink-0 overflow-hidden">
                <img
                  src={companyLogo || '/di-logo.png'}
                  alt="Design Irrigation"
                  className="w-full h-full object-contain"
                />
              </div>
              {!collapsed && (
                <div className="leading-tight">
                  <span className="block text-[15px] font-bold tracking-tight text-white">
                    Design Irrigation
                  </span>
                  <span className="block text-[11px] font-medium text-[#8BCBC1]">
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

              if (item.children) {
                const groupActive = isChildActive(item);
                const isOpen = Boolean(openGroups[item.id]);

                return (
                  <div key={item.id} className="space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        if (collapsed) {
                          onSelectTab(item.children[0].id);
                          onCloseMobile();
                        } else {
                          toggleGroup(item.id);
                        }
                      }}
                      title={collapsed ? item.label : undefined}
                      className={`admin-nav-item ${groupActive ? 'admin-nav-item--active' : ''} ${collapsed ? 'justify-center px-2' : ''
                        }`}
                    >
                      <Icon className="admin-nav-icon w-[18px] h-[18px] shrink-0" />
                      {!collapsed && (
                        <>
                          <span className="flex-1 truncate">{item.label}</span>
                          <ChevronDown
                            className={`w-4 h-4 text-white/70 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''
                              }`}
                          />
                        </>
                      )}
                    </button>

                    {!collapsed && isOpen && (
                      <div className="ml-5 pl-3 border-l border-white/15 flex flex-col gap-1">
                        {item.children.map((sub) => {
                          const subActive = activeTab === sub.id;
                          return (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => {
                                onSelectTab(sub.id);
                                onCloseMobile();
                              }}
                              className={`w-full text-left px-3 py-2 rounded-lg text-[12.5px] transition-all cursor-pointer flex items-center gap-2 ${subActive
                                ? 'bg-white/15 text-[#E8F5F1] font-semibold'
                                : 'text-white/70 hover:text-white hover:bg-white/8'
                                }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full shrink-0 ${subActive ? 'bg-[#B69A62]' : 'bg-white/35'
                                  }`}
                              />
                              <span className="truncate">{sub.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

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
                  className={`admin-nav-item ${isActive ? 'admin-nav-item--active' : ''} ${collapsed ? 'justify-center px-2' : ''
                    }`}
                >
                  <Icon className="admin-nav-icon w-[18px] h-[18px] shrink-0" />
                  {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                  {!collapsed && item.id === 'enquiries' && newEnquiriesCount > 0 && (
                    <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-[#B69A62] text-white">
                      {newEnquiriesCount}
                    </span>
                  )}
                  {collapsed && item.id === 'enquiries' && newEnquiriesCount > 0 && (
                    <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#B69A62]" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Logout */}
        <div className="p-4 pt-2 space-y-3">
          <button
            type="button"
            onClick={onLogout}
            title={collapsed ? 'Logout' : undefined}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold tracking-wider uppercase text-[#8BCBC1] hover:text-white hover:bg-white/10 transition-colors cursor-pointer ${collapsed ? 'justify-center' : ''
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
