import React, { useState, useCallback, useRef, useEffect } from 'react';
import Sidebar, { getBreadcrumbTrail } from './components/layout/Sidebar';
import TopNavbar from './components/layout/TopNavbar';
import Breadcrumb from './components/layout/Breadcrumb';
import { ToastProvider, useToast } from './components/ui/ToastProvider';
import { getAuthToken, clearAuthToken } from './api/api_service';

import DashboardPage from './pages/DashboardPage';
import SettingsPage from './pages/SettingsPage';
import CategoriesPage from './pages/CategoriesPage';
import ProductsPage from './pages/ProductsPage';
import GalleryPage from './pages/GalleryPage';
import BlogsPage from './pages/BlogsPage';
import ApplicationsPage from './pages/ApplicationsPage';
import ApplicationProductsPage from './pages/ApplicationProductsPage';
import VideosPage from './pages/VideosPage';
import QuotesPage from './pages/QuotesPage';
import EnquiriesPage from './pages/EnquiriesPage';
import LoginPage from './pages/LoginPage';

import {
  INITIAL_SETTINGS,
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_GALLERY,
  INITIAL_VIDEOS,
  INITIAL_ENQUIRIES,
} from './data/mockData';

const INITIAL_NOTIFICATIONS = [
  {
    id: 'n-1',
    title: 'New Quotation Enquiry',
    message: 'Karthik Subramanian requested a BOQ for 25-Acre Coconut & Banana Drip Layout.',
    time: '12 mins ago',
    unread: true,
    targetTab: 'enquiries',
  },
  {
    id: 'n-2',
    title: 'Dealership Request',
    message: 'Suresh Patel submitted a dealership enquiry for Saurashtra region.',
    time: '2 hours ago',
    unread: true,
    targetTab: 'enquiries',
  },
  {
    id: 'n-3',
    title: 'Gallery Updated',
    message: '40-Acre Mango Orchard Drip Installation photo published.',
    time: 'Yesterday',
    unread: false,
    targetTab: 'gallery',
  },
];

function AdminPanelShell() {
  const { addToast } = useToast();
  const outletScrollRef = useRef(null);

  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(getAuthToken()));
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');

  useEffect(() => {
    if (outletScrollRef.current) {
      outletScrollRef.current.scrollTop = 0;
    }
  }, [activeTab]);

  // Central mock data state
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [gallery, setGallery] = useState(INITIAL_GALLERY);
  const [videos, setVideos] = useState(INITIAL_VIDEOS);
  const [enquiries, setEnquiries] = useState(INITIAL_ENQUIRIES);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  // Trigger states for quick-action modal opening
  const [quickTrigger, setQuickTrigger] = useState(null);

  const clearQuickTrigger = useCallback(() => {
    setQuickTrigger(null);
  }, []);

  const handleQuickAction = (type) => {
    if (type === 'category') {
      setActiveTab('categories');
      setQuickTrigger('category');
    } else if (type === 'product') {
      setActiveTab('products');
      setQuickTrigger('product');
    } else if (type === 'gallery') {
      setActiveTab('gallery');
      setQuickTrigger('gallery');
    } else if (type === 'video') {
      setActiveTab('videos');
      setQuickTrigger('video');
    }
  };

  // Category CRUD (also syncs product categoryName if renamed)
  const handleAddCategory = (cat) => setCategories((prev) => [cat, ...prev]);
  const handleUpdateCategory = (updated) => {
    setCategories((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    setProducts((prev) =>
      prev.map((p) => (p.categoryId === updated.id ? { ...p, categoryName: updated.name } : p))
    );
  };
  const handleDeleteCategory = (id) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  // Product CRUD
  const handleAddProduct = (prod) => setProducts((prev) => [prod, ...prev]);
  const handleUpdateProduct = (updated) => {
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };
  const handleDeleteProduct = (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  // Gallery CRUD
  const handleAddGalleryImages = (items) => setGallery((prev) => [...items, ...prev]);
  const handleUpdateGalleryItem = (updated) => {
    setGallery((prev) => prev.map((g) => (g.id === updated.id ? updated : g)));
  };
  const handleDeleteGalleryItem = (id) => {
    setGallery((prev) => prev.filter((g) => g.id !== id));
  };

  // Video CRUD
  const handleAddVideo = (vid) => setVideos((prev) => [vid, ...prev]);
  const handleUpdateVideo = (updated) => {
    setVideos((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
  };
  const handleDeleteVideo = (id) => {
    setVideos((prev) => prev.filter((v) => v.id !== id));
  };

  // Enquiries actions
  const handleUpdateEnquiryStatus = (id, status) => {
    setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
  };
  const handleDeleteEnquiry = (id) => {
    setEnquiries((prev) => prev.filter((e) => e.id !== id));
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    addToast({
      type: 'info',
      title: 'Notifications Cleared',
      message: 'All notifications marked as read.',
    });
  };

  const handleLogin = () => {
    setIsAuthenticated(true);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    clearAuthToken();
    setIsAuthenticated(false);
    setGlobalSearch('');
    setMobileMenuOpen(false);
    addToast({
      type: 'info',
      title: 'Signed Out',
      message: 'You have been signed out of Design Irrigation Admin.',
    });
  };

  if (!isAuthenticated) {
    return (
      <LoginPage
        onLogin={handleLogin}
        companyName={settings.companyName}
        companyLogo={settings.logoUrl}
      />
    );
  }

  const breadcrumbItems = getBreadcrumbTrail(activeTab);
  const newEnquiriesCount = enquiries.filter((e) => e.status === 'New').length;

  return (
    <div className="admin-shell">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        newEnquiriesCount={newEnquiriesCount}
        onQuickAddProduct={() => handleQuickAction('product')}
        onLogout={handleLogout}
        companyLogo={settings.logoUrl}
      />

      {/* Right Shell: Sticky Header + Scrollable Outlet Page */}
      <div className="flex-1 min-w-0 h-full flex flex-col overflow-hidden px-2.5 sm:px-3.5 lg:px-1.5 pt-1">
        <TopNavbar
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          globalSearch={globalSearch}
          onGlobalSearchChange={(val) => {
            setGlobalSearch(val);
            if (val.trim() && activeTab === 'dashboard') {
              setActiveTab('products');
            }
          }}
          notifications={notifications}
          onMarkAllRead={handleMarkAllRead}
          onNavigate={setActiveTab}
          onLogout={handleLogout}
          companyName={settings.companyName}
        />

        {/* Scrollable Outlet Area Only */}
        <div ref={outletScrollRef} className="flex-1 overflow-y-auto pt-2.5 pb-5 pr-0.5">
          {/* Breadcrumb */}
          <div className="mb-3">
            <Breadcrumb
              items={breadcrumbItems}
              onNavigate={setActiveTab}
            />
          </div>

          {/* Active Module */}
          <main className="space-y-5">
          {activeTab === 'dashboard' && (
            <DashboardPage
              categories={categories}
              products={products}
              gallery={gallery}
              videos={videos}
              enquiries={enquiries}
              settings={settings}
              onNavigate={setActiveTab}
              onQuickAction={handleQuickAction}
            />
          )}

          {activeTab === 'categories' && (
            <CategoriesPage
              products={products}
              onSyncCategories={setCategories}
              globalSearch={globalSearch}
              triggerOpenNew={quickTrigger === 'category'}
              onClearTrigger={clearQuickTrigger}
            />
          )}

          {activeTab === 'products' && (
            <ProductsPage
              categories={categories}
              onSyncProducts={setProducts}
              onSyncCategories={setCategories}
              globalSearch={globalSearch}
              triggerOpenNew={quickTrigger === 'product'}
              onClearTrigger={clearQuickTrigger}
            />
          )}

          {activeTab === 'applications' && (
            <ApplicationsPage globalSearch={globalSearch} />
          )}

          {activeTab === 'application-products' && (
            <ApplicationProductsPage globalSearch={globalSearch} />
          )}

          {activeTab === 'gallery' && (
            <GalleryPage
              onSyncGallery={setGallery}
              globalSearch={globalSearch}
              triggerOpenNew={quickTrigger === 'gallery'}
              onClearTrigger={clearQuickTrigger}
            />
          )}

          {activeTab === 'blogs' && <BlogsPage globalSearch={globalSearch} />}

          {activeTab === 'videos' && (
            <VideosPage
              onSyncVideos={setVideos}
              globalSearch={globalSearch}
              triggerOpenNew={quickTrigger === 'video'}
              onClearTrigger={clearQuickTrigger}
            />
          )}

          {activeTab === 'quotes' && <QuotesPage globalSearch={globalSearch} />}

          {activeTab === 'enquiries' && (
            <EnquiriesPage
              onSyncEnquiries={setEnquiries}
              globalSearch={globalSearch}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsPage settings={settings} onSaveSettings={setSettings} />
          )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AdminPanelShell />
    </ToastProvider>
  );
}
