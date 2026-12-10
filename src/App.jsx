import React, { useState, useCallback } from 'react';
import Sidebar, { NAV_ITEMS } from './components/layout/Sidebar';
import TopNavbar from './components/layout/TopNavbar';
import Breadcrumb from './components/layout/Breadcrumb';
import { ToastProvider, useToast } from './components/ui/ToastProvider';

import DashboardPage from './pages/DashboardPage';
import SettingsPage from './pages/SettingsPage';
import CategoriesPage from './pages/CategoriesPage';
import ProductsPage from './pages/ProductsPage';
import GalleryPage from './pages/GalleryPage';
import VideosPage from './pages/VideosPage';
import EnquiriesPage from './pages/EnquiriesPage';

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

  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');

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

  const handleLogout = () => {
    addToast({
      type: 'info',
      title: 'Session Active (Demo Mode)',
      message: 'Signed in as Arjun Verma — Design Irrigation Admin.',
    });
  };

  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];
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

      {/* Main Content Canvas */}
      <div className="flex-1 min-w-0 flex flex-col px-4 py-3 sm:px-6 lg:px-4 lg:py-1.5">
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

        {/* Breadcrumb */}
        <div className="mt-3 mb-4">
          <Breadcrumb
            items={[{ label: currentNav.label, tab: currentNav.id }]}
            onNavigate={setActiveTab}
          />
        </div>

        {/* Active Module */}
        <main className="flex-1 pb-8">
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
              categories={categories}
              products={products}
              onAddCategory={handleAddCategory}
              onUpdateCategory={handleUpdateCategory}
              onDeleteCategory={handleDeleteCategory}
              globalSearch={globalSearch}
              triggerOpenNew={quickTrigger === 'category'}
              onClearTrigger={clearQuickTrigger}
            />
          )}

          {activeTab === 'products' && (
            <ProductsPage
              products={products}
              categories={categories}
              onAddProduct={handleAddProduct}
              onUpdateProduct={handleUpdateProduct}
              onDeleteProduct={handleDeleteProduct}
              globalSearch={globalSearch}
              triggerOpenNew={quickTrigger === 'product'}
              onClearTrigger={clearQuickTrigger}
            />
          )}

          {activeTab === 'gallery' && (
            <GalleryPage
              gallery={gallery}
              categories={categories}
              onAddGalleryImages={handleAddGalleryImages}
              onUpdateGalleryItem={handleUpdateGalleryItem}
              onDeleteGalleryItem={handleDeleteGalleryItem}
              globalSearch={globalSearch}
              triggerOpenNew={quickTrigger === 'gallery'}
              onClearTrigger={clearQuickTrigger}
            />
          )}

          {activeTab === 'videos' && (
            <VideosPage
              videos={videos}
              onAddVideo={handleAddVideo}
              onUpdateVideo={handleUpdateVideo}
              onDeleteVideo={handleDeleteVideo}
              globalSearch={globalSearch}
              triggerOpenNew={quickTrigger === 'video'}
              onClearTrigger={clearQuickTrigger}
            />
          )}

          {activeTab === 'enquiries' && (
            <EnquiriesPage
              enquiries={enquiries}
              onUpdateEnquiryStatus={handleUpdateEnquiryStatus}
              onDeleteEnquiry={handleDeleteEnquiry}
              globalSearch={globalSearch}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsPage settings={settings} onSaveSettings={setSettings} />
          )}
        </main>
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
