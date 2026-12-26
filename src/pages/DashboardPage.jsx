import React, { useState, useEffect, useCallback } from 'react';
import {
  FolderKanban,
  Package,
  Images,
  Video,
  MessageSquareText,
  ClipboardList,
  Plus,
  ArrowUpRight,
  Droplets,
  RefreshCw,
  TrendingUp,
  Sparkles,
} from 'lucide-react';
import StatusBadge from '../components/ui/StatusBadge';
import { apiService, resolveAssetUrl } from '../api/api_service';

const DEFAULT_MONTHS = [
  'jan',
  'feb',
  'mar',
  'apr',
  'may',
  'jun',
  'jul',
  'aug',
  'sep',
  'oct',
  'nov',
  'dec',
];

export default function DashboardPage({ onNavigate, onQuickAction }) {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [hoveredBar, setHoveredBar] = useState(null);
  const [loadingCounts, setLoadingCounts] = useState(true);
  const [loadingMonthly, setLoadingMonthly] = useState(true);

  const [counts, setCounts] = useState({
    totalcategories: 0,
    totalproducts: 0,
    totalgalleries: 0,
    totalvideos: 0,
    totalquoates: 0,
    todayquotes: 0,
    totalcontacts: 0,
    todaycontacts: 0,
  });

  const [monthlyQuotes, setMonthlyQuotes] = useState(
    DEFAULT_MONTHS.map((m) => ({ month: m.toUpperCase(), count: 0 }))
  );

  const [recentQuotes, setRecentQuotes] = useState([]);
  const [recentEnquiries, setRecentEnquiries] = useState([]);
  const [recentProducts, setRecentProducts] = useState([]);

  const fetchDashboardData = useCallback(async () => {
    setLoadingCounts(true);
    try {
      const [countsRes, quotesRes, contactsRes, productsRes] = await Promise.allSettled([
        apiService.getDashboardCounts(),
        apiService.getQuotes({ page: 1, limit: 4, search: '', fromdate: '', todate: '' }),
        apiService.getContacts({ page: 1, limit: 4, search: '' }),
        apiService.getProducts({ status: '', categoryid: '', search: '' }),
      ]);

      if (countsRes.status === 'fulfilled' && countsRes.value?.data) {
        const d = countsRes.value.data;
        setCounts({
          totalcategories: Number(d.totalcategories ?? 0),
          totalproducts: Number(d.totalproducts ?? 0),
          totalgalleries: Number(d.totalgalleries ?? 0),
          totalvideos: Number(d.totalvideos ?? 0),
          totalquoates: Number(d.totalquoates ?? d.totalquotes ?? 0),
          todayquotes: Number(d.todayquotes ?? 0),
          totalcontacts: Number(d.totalcontacts ?? 0),
          todaycontacts: Number(d.todaycontacts ?? 0),
        });
      }

      if (quotesRes.status === 'fulfilled' && Array.isArray(quotesRes.value?.data)) {
        setRecentQuotes(
          quotesRes.value.data.slice(0, 4).map((q) => ({
            id: q.id,
            name: q.fullname || '',
            company: q.companyname || '',
            application: q.applicationtype || '',
            area: q.estimatedarea ? `${q.estimatedarea} ${q.areaunit || ''}`.trim() : '',
            date: String(q.createdat || '').slice(0, 10),
          }))
        );
      }

      if (contactsRes.status === 'fulfilled' && Array.isArray(contactsRes.value?.data)) {
        setRecentEnquiries(
          contactsRes.value.data.slice(0, 4).map((c) => ({
            id: c.id,
            name: c.fullname || '',
            email: c.email || '',
            subject: c.interested || c.description || '',
            date: String(c.createdat || '').slice(0, 10),
          }))
        );
      }

      if (productsRes.status === 'fulfilled' && Array.isArray(productsRes.value?.data)) {
        setRecentProducts(
          productsRes.value.data.slice(0, 4).map((p) => ({
            id: p.id,
            name: p.productname || p.name || '',
            categoryName:
              p.category?.categoryname || p.shortdescription || `Category #${p.categoryid}`,
            image: resolveAssetUrl(p.thumnailimage || p.image || ''),
            status: (p.status || 'active').toLowerCase(),
          }))
        );
      }
    } finally {
      setLoadingCounts(false);
    }
  }, []);

  const fetchMonthlyQuotes = useCallback(async (year) => {
    setLoadingMonthly(true);
    try {
      const res = await apiService.getDashboardMonthlyQuotes(year);
      if (Array.isArray(res?.data) && res.data.length > 0) {
        setMonthlyQuotes(
          res.data.map((m) => ({
            month: String(m.month || '').toUpperCase(),
            count: Number(m.count ?? 0),
          }))
        );
      } else {
        setMonthlyQuotes(DEFAULT_MONTHS.map((m) => ({ month: m.toUpperCase(), count: 0 })));
      }
    } catch {
      setMonthlyQuotes(DEFAULT_MONTHS.map((m) => ({ month: m.toUpperCase(), count: 0 })));
    } finally {
      setLoadingMonthly(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  useEffect(() => {
    fetchMonthlyQuotes(selectedYear);
  }, [fetchMonthlyQuotes, selectedYear]);

  const statCards = [
    {
      label: 'Total Categories',
      value: counts.totalcategories,
      sub: 'Active catalog lines',
      icon: FolderKanban,
      tab: 'categories',
      accent: 'bg-[#E8F5F1] text-[#123C46]',
    },
    {
      label: 'Total Products',
      value: counts.totalproducts,
      sub: 'Irrigation hardware',
      icon: Package,
      tab: 'products',
      accent: 'bg-[#E8F5F1] text-[#269A91]',
    },
    {
      label: 'Gallery Images',
      value: counts.totalgalleries,
      sub: 'Project showcase',
      icon: Images,
      tab: 'gallery',
      accent: 'bg-[#8BCBC1]/25 text-[#176B70]',
    },
    {
      label: 'Video Testimonials',
      value: counts.totalvideos,
      sub: 'Client reviews',
      icon: Video,
      tab: 'videos',
      accent: 'bg-[#E8F5F1] text-[#176B70]',
    },
    {
      label: 'Total Quotes',
      value: counts.totalquoates,
      sub: `+${counts.todayquotes} today`,
      highlight: counts.todayquotes > 0,
      icon: ClipboardList,
      tab: 'quotes',
      accent: 'bg-[#B69A62]/15 text-[#B69A62]',
    },
    {
      label: 'Contact Enquiries',
      value: counts.totalcontacts,
      sub: `+${counts.todaycontacts} today`,
      highlight: counts.todaycontacts > 0,
      icon: MessageSquareText,
      tab: 'enquiries',
      accent: 'bg-[#8BCBC1]/25 text-[#123C46]',
    },
  ];

  const totalAssets =
    counts.totalcategories +
    counts.totalproducts +
    counts.totalgalleries +
    counts.totalvideos;
  const totalLeads = counts.totalquoates + counts.totalcontacts;
  const todayLeads = counts.todayquotes + counts.todaycontacts;
  const quoteSharePct = totalLeads ? Math.round((counts.totalquoates / totalLeads) * 100) : 0;

  const maxMonthlyCount = Math.max(1, ...monthlyQuotes.map((m) => m.count));
  const totalYearQuotes = monthlyQuotes.reduce((acc, m) => acc + m.count, 0);
  const peakMonth = monthlyQuotes.reduce(
    (best, cur) => (cur.count > best.count ? cur : best),
    { month: '—', count: 0 }
  );

  const yearOptions = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1];

  return (
    <div className="space-y-5">
      {/* Page Title & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Dashboard Overview
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Real-time overview of catalog inventory, quotes, and customer enquiries.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              fetchDashboardData();
              fetchMonthlyQuotes(selectedYear);
            }}
            disabled={loadingCounts || loadingMonthly}
            className="admin-btn admin-btn-outline text-xs py-2 px-3"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loadingCounts || loadingMonthly ? 'animate-spin' : ''}`}
            />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => onQuickAction('category')}
            className="admin-btn admin-btn-outline text-xs py-2 px-3"
          >
            <Plus className="w-3.5 h-3.5 text-[#269A91]" />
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
            onClick={() => onNavigate('quotes')}
            className="admin-btn admin-btn-secondary text-xs py-2 px-3.5"
          >
            <ClipboardList className="w-3.5 h-3.5" />
            View Quotes
          </button>
        </div>
      </div>

      {/* Top 6 Live KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.tab)}
              className="admin-card admin-card--interactive p-4 text-left flex items-start justify-between gap-2.5 cursor-pointer group"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-500 truncate">{card.label}</p>
                <p className="text-2xl font-extrabold text-[#123C46] mt-1">
                  {loadingCounts ? '—' : card.value}
                </p>
                <p
                  className={`text-[11px] font-semibold mt-1 truncate ${
                    card.highlight ? 'text-[#B69A62]' : 'text-[#269A91]'
                  }`}
                >
                  {card.sub}
                </p>
              </div>
              <div
                className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${card.accent}`}
              >
                <Icon className="w-5 h-5" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Analytics Row: 8-Col Monthly Quotes Chart + 4-Col Lead Pulse */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 8 Cols: Monthly Quotes Volume Chart */}
        <div className="admin-card p-6 lg:col-span-8 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-extrabold text-slate-900">
                  Monthly Quotes Volume ({selectedYear})
                </h2>
                {peakMonth.count > 0 && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#B69A62]/15 text-[#967a44] text-[11px] font-bold">
                    <Sparkles className="w-3 h-3" />
                    Peak: {peakMonth.month} ({peakMonth.count})
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {totalYearQuotes} quotation {totalYearQuotes === 1 ? 'request' : 'requests'}{' '}
                recorded in {selectedYear}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <span className="w-2.5 h-2.5 rounded-xs bg-gradient-to-t from-[#123C46] to-[#269A91] inline-block" />
                Quotes
              </div>

              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="admin-select w-28 py-1.5 text-xs font-semibold"
                aria-label="Select year for monthly quotes"
              >
                {yearOptions.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Interactive Bar Chart */}
          <div className="relative">
            <div className="grid grid-cols-12 gap-2 sm:gap-3 items-end h-52 pt-7 pb-2 border-b border-slate-100">
              {monthlyQuotes.map((item) => {
                const pct =
                  item.count > 0
                    ? Math.max(14, Math.round((item.count / maxMonthlyCount) * 100))
                    : 5;
                const isHovered = hoveredBar === item.month;
                const isPeak = peakMonth.count > 0 && item.month === peakMonth.month;
                return (
                  <div
                    key={item.month}
                    onMouseEnter={() => setHoveredBar(item.month)}
                    onMouseLeave={() => setHoveredBar(null)}
                    className="flex flex-col items-center h-full justify-end group relative cursor-pointer"
                  >
                    {isHovered && (
                      <div className="absolute -top-8 z-10 px-2 py-1 rounded-lg bg-[#123C46] text-white text-[10px] font-semibold whitespace-nowrap shadow-lg">
                        {item.month}: {item.count} {item.count === 1 ? 'quote' : 'quotes'}
                      </div>
                    )}
                    {item.count > 0 && (
                      <span
                        className={`text-[10px] font-bold mb-1 ${
                          isPeak ? 'text-[#B69A62]' : 'text-[#123C46]'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                    <div
                      style={{ height: `${pct}%` }}
                      className={`w-full max-w-[26px] rounded-xl transition-all duration-200 group-hover:scale-105 ${
                        item.count > 0
                          ? isPeak
                            ? 'bg-gradient-to-t from-[#123C46] via-[#176B70] to-[#B69A62]'
                            : 'bg-gradient-to-t from-[#123C46] to-[#269A91]'
                          : 'bg-[#E8F5F1]'
                      }`}
                    />
                  </div>
                );
              })}
            </div>
            <div className="grid grid-cols-12 gap-2 sm:gap-3 text-center pt-2.5">
              {monthlyQuotes.map((item) => (
                <span
                  key={item.month}
                  className="text-[10px] sm:text-[11px] font-bold text-slate-500"
                >
                  {item.month}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Unified Lead Pulse & Distribution */}
        <div className="admin-card p-6 lg:col-span-4 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#269A91] inline-flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" />
                Lead Pulse
              </span>
              <h3 className="text-base font-bold text-slate-900 mt-1">
                Quotes vs Enquiries
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {todayLeads} new {todayLeads === 1 ? 'lead' : 'leads'} today
              </p>
              <div className="mt-3">
                <span className="text-2xl font-extrabold text-[#123C46]">{quoteSharePct}%</span>
                <span className="block text-[11px] text-slate-500">Quote Conversion Share</span>
              </div>
            </div>

            <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                <circle cx="60" cy="60" r="44" fill="none" stroke="#E8F5F1" strokeWidth="12" />
                <circle
                  cx="60"
                  cy="60"
                  r="44"
                  fill="none"
                  stroke="#123C46"
                  strokeWidth="12"
                  strokeDasharray={`${Math.round((quoteSharePct / 100) * 276)} 276`}
                  strokeLinecap="round"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="44"
                  fill="none"
                  stroke="#269A91"
                  strokeWidth="12"
                  strokeDasharray={`${Math.max(0, 276 - Math.round((quoteSharePct / 100) * 276))} 276`}
                  strokeDashoffset={-Math.round((quoteSharePct / 100) * 276)}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-extrabold text-slate-900">{totalLeads}</span>
                <span className="text-[10px] font-medium text-slate-500">Leads</span>
              </div>
            </div>
          </div>

          {/* Today Breakdown Tiles */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('quotes')}
              className="p-3 rounded-2xl bg-[#E8F5F1]/75 border border-[#8BCBC1]/45 text-left hover:bg-[#E8F5F1] transition-colors cursor-pointer"
            >
              <span className="text-[11px] font-semibold text-slate-500 block">Today Quotes</span>
              <span className="text-lg font-extrabold text-[#123C46]">{counts.todayquotes}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('enquiries')}
              className="p-3 rounded-2xl bg-[#E8F5F1]/75 border border-[#8BCBC1]/45 text-left hover:bg-[#E8F5F1] transition-colors cursor-pointer"
            >
              <span className="text-[11px] font-semibold text-slate-500 block">Today Contacts</span>
              <span className="text-lg font-extrabold text-[#123C46]">{counts.todaycontacts}</span>
            </button>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <Droplets className="w-3.5 h-3.5 text-[#269A91]" />
              <strong className="text-[#123C46]">{totalAssets}</strong> Total Catalog Assets
            </span>
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="font-semibold text-[#123C46] hover:text-[#269A91] cursor-pointer"
            >
              Catalog →
            </button>
          </div>
        </div>
      </div>

      {/* Bottom 3-Column Live Activity Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Recent Quotes */}
        <div className="admin-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Recent Quotes</h3>
              <p className="text-xs text-slate-500">Latest quotation requests</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('quotes')}
              className="text-xs font-semibold text-[#123C46] hover:text-[#269A91] flex items-center gap-1 cursor-pointer"
            >
              View All <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentQuotes.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No recent quotes yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentQuotes.map((q) => (
                <div
                  key={q.id}
                  onClick={() => onNavigate('quotes')}
                  className="py-2.5 flex items-center justify-between gap-3 hover:bg-[#E8F5F1]/45 px-2 -mx-2 rounded-xl transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{q.name}</p>
                    <p className="text-xs text-slate-500 truncate">
                      {[q.application, q.area].filter(Boolean).join(' · ') || q.company}
                    </p>
                  </div>
                  <span className="text-[11px] font-medium text-slate-400 shrink-0">
                    {q.date}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Enquiries */}
        <div className="admin-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Recent Enquiries</h3>
              <p className="text-xs text-slate-500">Latest contact form messages</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('enquiries')}
              className="text-xs font-semibold text-[#123C46] hover:text-[#269A91] flex items-center gap-1 cursor-pointer"
            >
              View All <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentEnquiries.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No recent enquiries yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentEnquiries.map((enq) => (
                <div
                  key={enq.id}
                  onClick={() => onNavigate('enquiries')}
                  className="py-2.5 flex items-center justify-between gap-3 hover:bg-[#E8F5F1]/45 px-2 -mx-2 rounded-xl transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{enq.name}</p>
                    <p className="text-xs text-slate-500 truncate">{enq.subject}</p>
                  </div>
                  <span className="text-[11px] font-medium text-slate-400 shrink-0">
                    {enq.date}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Products */}
        <div className="admin-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Recent Products</h3>
              <p className="text-xs text-slate-500">Latest catalog items</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="text-xs font-semibold text-[#123C46] hover:text-[#269A91] flex items-center gap-1 cursor-pointer"
            >
              Manage <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentProducts.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No recent products yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentProducts.map((prod) => (
                <div
                  key={prod.id}
                  onClick={() => onNavigate('products')}
                  className="py-2.5 flex items-center justify-between gap-3 hover:bg-[#E8F5F1]/45 px-2 -mx-2 rounded-xl transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className="w-10 h-10 rounded-xl object-cover border border-slate-100 shrink-0 bg-slate-50"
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
          )}
        </div>
      </div>
    </div>
  );
}
