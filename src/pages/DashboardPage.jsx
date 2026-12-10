import React, { useState } from 'react';
import {
  FolderKanban,
  Package,
  Images,
  Video,
  MessageSquareText,
  Plus,
  ArrowUpRight,
  SlidersHorizontal,
  Droplets,
  Sprout,
  CheckCircle2,
  Clock,
  Settings,
} from 'lucide-react';
import StatusBadge from '../components/ui/StatusBadge';
import { MONTHLY_PRODUCTION_DATA } from '../data/mockData';

export default function DashboardPage({
  categories,
  products,
  gallery,
  videos,
  enquiries,
  settings,
  onNavigate,
  onQuickAction,
}) {
  const [growthRange, setGrowthRange] = useState('Monthly');
  const [hoveredBar, setHoveredBar] = useState(null);

  const activeProducts = products.filter((p) => p.status === 'Active').length;
  const activeRatio = products.length ? Math.round((activeProducts / products.length) * 100) : 0;
  const newEnquiries = enquiries.filter((e) => e.status === 'New').length;
  const inProgressEnquiries = enquiries.filter((e) => e.status === 'In Progress').length;

  const statCards = [
    {
      label: 'Total Categories',
      value: categories.length,
      sub: `${categories.filter((c) => c.status === 'Active').length} active`,
      icon: FolderKanban,
      tab: 'categories',
      accent: 'bg-emerald-50 text-[#14532D]',
    },
    {
      label: 'Total Products',
      value: products.length,
      sub: `${activeProducts} published`,
      icon: Package,
      tab: 'products',
      accent: 'bg-green-50 text-[#22A447]',
    },
    {
      label: 'Gallery Images',
      value: gallery.length,
      sub: 'Project showcase',
      icon: Images,
      tab: 'gallery',
      accent: 'bg-lime-50 text-lime-700',
    },
    {
      label: 'Video Testimonials',
      value: videos.length,
      sub: 'Customer stories',
      icon: Video,
      tab: 'videos',
      accent: 'bg-teal-50 text-teal-700',
    },
    {
      label: 'Contact Enquiries',
      value: enquiries.length,
      sub: `${newEnquiries} new pending`,
      icon: MessageSquareText,
      tab: 'enquiries',
      accent: 'bg-amber-50 text-amber-700',
    },
  ];

  const recentEnquiries = [...enquiries].slice(0, 4);
  const recentProducts = [...products].slice(0, 4);

  const growthPoints =
    growthRange === 'Weekly'
      ? [
          { label: 'Mon', sub: 'W1', y: 68 },
          { label: 'Wed', sub: 'W2', y: 48 },
          { label: 'Fri', sub: 'W3', y: 24 },
        ]
      : [
          { label: 'Seed Phase', sub: 'Q1', y: 70 },
          { label: 'Growth Stage', sub: 'Q2', y: 46 },
          { label: 'Peak Demand', sub: 'Q3', y: 20 },
        ];

  return (
    <div className="space-y-6">
      {/* Page Title & Quick Action Buttons */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Dashboard Overview
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Monitor Design Irrigation catalog, media assets, and customer enquiries.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onQuickAction('category')}
            className="admin-btn admin-btn-outline text-xs py-2 px-3"
          >
            <Plus className="w-3.5 h-3.5 text-[#22A447]" />
            Add Category
          </button>
          <button
            type="button"
            onClick={() => onQuickAction('product')}
            className="admin-btn admin-btn-primary text-xs py-2 px-3.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Product
          </button>
          <button
            type="button"
            onClick={() => onQuickAction('gallery')}
            className="admin-btn admin-btn-secondary text-xs py-2 px-3.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Upload Photos
          </button>
          <button
            type="button"
            onClick={() => onQuickAction('video')}
            className="admin-btn admin-btn-outline text-xs py-2 px-3"
          >
            <Video className="w-3.5 h-3.5 text-[#14532D]" />
            Add Video
          </button>
        </div>
      </div>

      {/* Top 5 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.tab)}
              className="admin-card admin-card--interactive p-4 text-left flex items-start justify-between gap-3 cursor-pointer"
            >
              <div>
                <p className="text-xs font-semibold text-slate-500">{card.label}</p>
                <p className="text-2xl font-extrabold text-slate-900 mt-1">{card.value}</p>
                <p className="text-[11px] font-medium text-[#22A447] mt-1">{card.sub}</p>
              </div>
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${card.accent}`}>
                <Icon className="w-5 h-5" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Reference-Inspired 3-Column Bento Top Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Card 1: Catalog Readiness Ring Gauge (Inspired by Reference Weather/Ring Card) */}
        <div className="admin-card p-5 lg:col-span-4 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-semibold text-slate-400">Catalog Health</span>
              <h3 className="text-base font-bold text-slate-900 mt-0.5">Active Inventory</h3>
              <p className="text-xs text-slate-500 mt-0.5">{settings.companyName}</p>
              <div className="mt-4">
                <p className="text-2xl font-extrabold text-[#14532D]">{activeRatio}%</p>
                <p className="text-[11px] text-slate-500">Products Live on Web</p>
              </div>
            </div>

            {/* Segmented Ring Gauge */}
            <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                <circle
                  cx="60"
                  cy="60"
                  r="44"
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="12"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="44"
                  fill="none"
                  stroke="#14532D"
                  strokeWidth="12"
                  strokeDasharray={`${Math.round((activeRatio / 100) * 276)} 276`}
                  strokeLinecap="round"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="44"
                  fill="none"
                  stroke="#22A447"
                  strokeWidth="12"
                  strokeDasharray="65 276"
                  strokeDashoffset="-160"
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-extrabold text-slate-900">{products.length}</span>
                <span className="text-[10px] font-medium text-slate-500">Items</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3.5 border-t border-slate-100 grid grid-cols-3 gap-2 text-xs">
            <div className="flex items-center gap-1.5 text-slate-600">
              <Droplets className="w-3.5 h-3.5 text-[#22A447]" />
              <span className="font-semibold">{categories.length}</span> Cats
            </div>
            <div className="flex items-center gap-1.5 text-slate-600">
              <Clock className="w-3.5 h-3.5 text-amber-500" />
              <span className="font-semibold">{inProgressEnquiries}</span> Active
            </div>
            <div className="flex items-center gap-1.5 text-slate-600">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#14532D]" />
              <span className="font-semibold">{newEnquiries}</span> New
            </div>
          </div>
        </div>

        {/* Card 2: Enquiry & Lead Growth Curve (Inspired by Reference Plant Growth Card) */}
        <div className="admin-card p-5 lg:col-span-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900">Lead & Enquiry Activity</h3>
              <p className="text-xs text-slate-500">Customer conversion trend</p>
            </div>
            <select
              value={growthRange}
              onChange={(e) => setGrowthRange(e.target.value)}
              className="text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 outline-none focus:border-[#22A447] cursor-pointer"
              aria-label="Growth timeframe"
            >
              <option value="Monthly">Monthly</option>
              <option value="Weekly">Weekly</option>
            </select>
          </div>

          <div className="mt-3 relative">
            <svg viewBox="0 0 300 120" className="w-full h-32 overflow-visible">
              {/* Vertical grid lines */}
              <line x1="45" y1="15" x2="45" y2="95" stroke="#E2E8F0" strokeDasharray="3 3" />
              <line x1="150" y1="15" x2="150" y2="95" stroke="#E2E8F0" strokeDasharray="3 3" />
              <line x1="255" y1="15" x2="255" y2="95" stroke="#E2E8F0" strokeDasharray="3 3" />
              <line x1="15" y1="95" x2="285" y2="95" stroke="#CBD5E1" />

              {/* Smooth upward curve */}
              <path
                d={`M 45 ${growthPoints[0].y} C 95 ${growthPoints[0].y}, 105 ${growthPoints[1].y}, 150 ${growthPoints[1].y} S 210 ${growthPoints[2].y}, 255 ${growthPoints[2].y}`}
                fill="none"
                stroke="#22A447"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {growthPoints.map((pt, i) => {
                const x = i === 0 ? 45 : i === 1 ? 150 : 255;
                return (
                  <g key={pt.label}>
                    <circle cx={x} cy={pt.y} r="11" fill="#ECFDF5" stroke="#22A447" strokeWidth="1.5" />
                    <circle cx={x} cy={pt.y} r="4.5" fill="#14532D" />
                  </g>
                );
              })}
            </svg>

            <div className="grid grid-cols-3 text-center mt-1">
              {growthPoints.map((pt) => (
                <div key={pt.label}>
                  <span className="text-[11px] font-bold text-slate-800">{pt.label}</span>
                  <span className="text-[10px] text-slate-400 ml-1">({pt.sub})</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Card 3: Featured Brand Showcase Card (Matches Reference Dark Green Bottom Card) */}
        <div className="admin-card-featured lg:col-span-4">
          <div className="h-28 relative overflow-hidden bg-gradient-to-br from-emerald-100 via-lime-100 to-emerald-200">
            <svg viewBox="0 0 360 120" className="w-full h-full object-cover" preserveAspectRatio="none">
              <rect width="360" height="120" fill="#ecfccb" />
              <circle cx="295" cy="28" r="22" fill="#fde047" opacity="0.85" />
              <path d="M0 78 Q90 38 180 65 T360 48 L360 120 L0 120 Z" fill="#22A447" opacity="0.78" />
              <path d="M0 95 Q110 62 220 88 T360 72 L360 120 L0 120 Z" fill="#14532D" />
              <g stroke="#ffffff" strokeWidth="2" fill="none" opacity="0.8">
                <path d="M90 88 Q90 62 72 56 M90 88 Q90 62 108 56" />
                <path d="M210 86 Q210 60 192 54 M210 86 Q210 60 228 54" />
              </g>
            </svg>
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#0E3A20]/80 text-white text-[11px] font-semibold flex items-center gap-1 hover:bg-[#14532D] transition-colors cursor-pointer"
            >
              <Settings className="w-3 h-3" /> Edit Brand
            </button>
          </div>
          <div className="p-5 flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-[#B5E951] text-xs font-semibold mb-1">
                <Sprout className="w-4 h-4" />
                <span>Turnkey Irrigation Solutions</span>
              </div>
              <h3 className="text-lg font-bold text-white leading-snug">
                {settings.companyName}
              </h3>
              <p className="text-xs text-emerald-100/75 mt-1.5 leading-relaxed line-clamp-2">
                {settings.tagline}
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between pt-3 border-t border-white/10">
              <span className="text-[11px] text-emerald-200/80">{settings.phone}</span>
              <button
                type="button"
                onClick={() => onNavigate('products')}
                className="text-xs font-semibold text-[#B5E951] hover:underline flex items-center gap-1 cursor-pointer"
              >
                Explore Catalog <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stacked Production / Enquiry Volume Bar Chart (Matches Reference "Summer of production") */}
      <div className="admin-card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Annual Project & Enquiry Volume
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Comparing current year installations & leads against previous year
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-[#B5E951] inline-block" />
                Current Year
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-[#14532D] inline-block" />
                Last Year
              </span>
            </div>

            <div className="hidden sm:flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onNavigate('enquiries')}
                className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                title="Filter Enquiries"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('enquiries')}
                className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                title="View Full Enquiries"
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Rounded Stacked Bar Chart */}
        <div className="grid grid-cols-12 gap-2 sm:gap-4 items-end h-52 pt-6 pb-2 border-b border-slate-100">
          {MONTHLY_PRODUCTION_DATA.map((item) => {
            const totalHeight = Math.min(100, Math.round((item.current / 120) * 100));
            const prevShare = Math.round((item.previous / item.current) * 100);
            const isHovered = hoveredBar === item.month;
            return (
              <div
                key={item.month}
                onMouseEnter={() => setHoveredBar(item.month)}
                onMouseLeave={() => setHoveredBar(null)}
                className="flex flex-col items-center h-full justify-end group relative cursor-pointer"
              >
                {isHovered && (
                  <div className="absolute -top-9 z-10 px-2 py-1 rounded-lg bg-slate-900 text-white text-[10px] font-semibold whitespace-nowrap shadow-lg">
                    {item.month}: {item.current} vs {item.previous}
                  </div>
                )}
                <div
                  style={{ height: `${totalHeight}%` }}
                  className="w-full max-w-[26px] rounded-xl overflow-hidden flex flex-col justify-end bg-[#B5E951] transition-transform duration-200 group-hover:scale-105"
                >
                  <div
                    style={{ height: `${prevShare}%` }}
                    className="w-full bg-[#14532D] rounded-t-md transition-all"
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div className="grid grid-cols-12 gap-2 sm:gap-4 text-center pt-2.5">
          {MONTHLY_PRODUCTION_DATA.map((item) => (
            <span key={item.month} className="text-[10px] sm:text-[11px] font-bold text-slate-500">
              {item.month}
            </span>
          ))}
        </div>
      </div>

      {/* Bottom Row: Recent Enquiries & Recent Products */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Recent Enquiries */}
        <div className="admin-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Recent Enquiries</h3>
              <p className="text-xs text-slate-500">Latest customer quotation & support requests</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('enquiries')}
              className="text-xs font-semibold text-[#14532D] hover:text-[#22A447] flex items-center gap-1 cursor-pointer"
            >
              View All <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {recentEnquiries.map((enq) => (
              <div
                key={enq.id}
                onClick={() => onNavigate('enquiries')}
                className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50/80 px-2 -mx-2 rounded-xl transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">{enq.name}</p>
                  <p className="text-xs text-slate-500 truncate mt-0.5">{enq.subject}</p>
                  <span className="text-[11px] text-slate-400">{enq.date}</span>
                </div>
                <StatusBadge status={enq.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Recent Products */}
        <div className="admin-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Recent Products</h3>
              <p className="text-xs text-slate-500">Newly added irrigation hardware & systems</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="text-xs font-semibold text-[#14532D] hover:text-[#22A447] flex items-center gap-1 cursor-pointer"
            >
              Manage Products <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {recentProducts.map((prod) => (
              <div
                key={prod.id}
                onClick={() => onNavigate('products')}
                className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50/80 px-2 -mx-2 rounded-xl transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={prod.image}
                    alt={prod.name}
                    className="w-11 h-11 rounded-xl object-cover border border-slate-100 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{prod.name}</p>
                    <p className="text-xs text-slate-500 truncate">{prod.categoryName}</p>
                  </div>
                </div>
                <StatusBadge status={prod.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
