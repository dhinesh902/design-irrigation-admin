import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  MessageSquare,
  Bell,
  ChevronDown,
  Menu,
  Settings,
  LogOut,
  CheckCheck,
  ExternalLink,
} from 'lucide-react';

export default function TopNavbar({
  onOpenMobileMenu,
  globalSearch,
  onGlobalSearchChange,
  notifications,
  onMarkAllRead,
  onNavigate,
  onLogout,
  companyName,
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 shrink-0 bg-[#E8F5F1]/95 backdrop-blur-md flex flex-wrap items-center justify-between gap-2.5 py-1.5 border-b border-[#8BCBC1]/40">
      {/* Left: Mobile Menu + Pill Search Bar (Matches Reference Image) */}
      <div className="flex items-center gap-3 flex-1 min-w-[220px] max-w-md">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden admin-icon-circle shrink-0"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="admin-search-pill flex-1">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => onGlobalSearchChange(e.target.value)}
            placeholder="Search products, categories, enquiries..."
            className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
          />
          {globalSearch && (
            <button
              type="button"
              onClick={() => onGlobalSearchChange('')}
              className="text-xs font-medium text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Right: Message Shortcut, Notifications Bell, Admin Profile Pill */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => onNavigate('enquiries')}
          className="admin-icon-circle"
          title="Contact Enquiries"
          aria-label="Go to Contact Enquiries"
        >
          <MessageSquare className="w-[18px] h-[18px]" />
        </button>

        {/* Notifications Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            className="admin-icon-circle"
            title="Notifications"
            aria-label="Open notifications"
          >
            <Bell className="w-[18px] h-[18px]" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-[#B69A62] ring-2 ring-white" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2.5 w-80 sm:w-96 rounded-2xl bg-white border border-slate-100 shadow-xl z-40 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Notifications</h4>
                  <p className="text-[11px] text-slate-500">{unreadCount} unread updates</p>
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="text-xs font-semibold text-[#123C46] hover:text-[#269A91] flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                {notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      onNavigate(n.targetTab || 'enquiries');
                      setNotifOpen(false);
                    }}
                    className={`w-full text-left px-4 py-3 hover:bg-[#E8F5F1]/50 transition-colors flex items-start gap-3 cursor-pointer ${
                      n.unread ? 'bg-[#E8F5F1]/70' : ''
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                        n.unread ? 'bg-[#269A91]' : 'bg-slate-300'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-slate-800">{n.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{n.message}</p>
                      <span className="text-[10px] text-slate-400 mt-1 block">{n.time}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile Pill (Matches Reference Image) */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="admin-profile-pill"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#123C46] to-[#269A91] text-white font-bold text-xs flex items-center justify-center shrink-0">
              AV
            </div>
            <div className="hidden sm:block text-left pr-1">
              <p className="text-xs font-bold text-slate-900 leading-tight">Arjun Verma</p>
              <p className="text-[11px] text-slate-500 leading-tight truncate max-w-[140px]">
                {companyName || 'Design Irrigation'}
              </p>
            </div>
            <span className="admin-profile-chevron">
              <ChevronDown className="w-3.5 h-3.5" />
            </span>
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2.5 w-56 rounded-2xl bg-white border border-slate-100 shadow-xl z-40 py-2">
              <div className="px-4 py-2 border-b border-slate-100">
                <p className="text-xs font-bold text-slate-900">Arjun Verma</p>
                <p className="text-[11px] text-slate-500">admin@designirrigation.com</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onNavigate('settings');
                  setProfileOpen(false);
                }}
                className="w-full px-4 py-2.5 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer"
              >
                <Settings className="w-4 h-4 text-slate-400" />
                Company & SEO Settings
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigate('dashboard');
                  setProfileOpen(false);
                }}
                className="w-full px-4 py-2.5 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer"
              >
                <ExternalLink className="w-4 h-4 text-slate-400" />
                Dashboard Overview
              </button>
              <div className="my-1 border-t border-slate-100" />
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  onLogout();
                }}
                className="w-full px-4 py-2.5 text-left text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2.5 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
