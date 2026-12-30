import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Package,
  Settings,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AdminSection } from '../types';
import { BrandLogo } from '../components/BrandLogo';
import { OverviewTab } from './admin/OverviewTab';
import { OrdersTab } from './admin/OrdersTab';
import { MessagesTab } from './admin/MessagesTab';
import { ProductsTab } from './admin/ProductsTab';
import { CustomersTab } from './admin/CustomersTab';
import { SettingsTab } from './admin/SettingsTab';

const SECTION_META: Record<
  AdminSection,
  { label: string; title: string; subtitle: string; icon: React.FC<{ className?: string }> }
> = {
  overview: {
    label: 'Overview',
    title: 'Studio Dashboard',
    subtitle: 'Track revenue, incoming requests, catalog health, and studio activity.',
    icon: LayoutDashboard,
  },
  orders: {
    label: 'Orders & Quotes',
    title: 'Orders & Custom Quotes',
    subtitle: 'Review customer briefs, issue tailored price quotes, and advance fulfillment.',
    icon: ClipboardList,
  },
  messages: {
    label: 'Messages',
    title: 'Customer Messages',
    subtitle: 'Chat with customers in real time like WhatsApp — share photos, quotes, and order updates.',
    icon: MessageCircle,
  },
  products: {
    label: 'Products & Stock',
    title: 'Products & Inventory',
    subtitle: 'Add, edit, or adjust stock levels — changes reflect live on the storefront.',
    icon: Package,
  },
  customers: {
    label: 'Customers',
    title: 'Customer Directory',
    subtitle: 'View registered accounts, saved addresses, lifetime spend, and order history.',
    icon: Users,
  },
  settings: {
    label: 'Settings',
    title: 'Studio Settings',
    subtitle: 'Configure quote defaults, shipping notes, backups, and sample data.',
    icon: Settings,
  },
};

export const AdminPage: React.FC = () => {
  const {
    isAdmin,
    adminLogout,
    navigate,
    pendingReviewCount,
    adminUnreadChatCount,
    adminChatTarget,
    route,
    products,
    users,
    settings,
  } = useStore();

  const [section, setSection] = useState<AdminSection>(
    route.name === 'admin' && route.section ? route.section : 'overview'
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [focusOrderId, setFocusOrderId] = useState<string | null>(null);

  useEffect(() => {
    if (route.name === 'admin' && route.section) {
      setSection(route.section);
    }
  }, [route]);

  useEffect(() => {
    if (adminChatTarget) {
      setSection('messages');
    }
  }, [adminChatTarget]);

  useEffect(() => {
    if (!isAdmin) {
      navigate({ name: 'home' }, true);
    }
  }, [isAdmin, navigate]);

  if (!isAdmin) {
    return null;
  }

  const navItems: { id: AdminSection; badge?: number }[] = [
    { id: 'overview' },
    { id: 'orders', badge: pendingReviewCount > 0 ? pendingReviewCount : undefined },
    { id: 'messages', badge: adminUnreadChatCount > 0 ? adminUnreadChatCount : undefined },
    { id: 'products', badge: products.length },
    { id: 'customers', badge: users.length > 0 ? users.length : undefined },
    { id: 'settings' },
  ];

  const handleSelectSection = (next: AdminSection) => {
    setSection(next);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToOrder = (orderId: string) => {
    setFocusOrderId(orderId);
    setSection('orders');
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const meta = SECTION_META[section];

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#561c24] text-[#E8d8c4] linen-texture linen-texture-dark">
      <div className="flex items-center justify-between border-b border-[#c7b7a3]/20 px-5 py-5">
        <button
          type="button"
          onClick={() => handleSelectSection('overview')}
          className="focus:outline-none"
        >
          <BrandLogo variant="dark" size="sm" subtitle="Studio Admin Console" />
        </button>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation menu"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#c7b7a3]/30 text-[#E8d8c4] lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Studio status pill */}
      <div className="px-5 pt-5">
        <div className="flex items-center gap-2 rounded-2xl border border-[#c7b7a3]/25 bg-[#6d2932]/55 px-3.5 py-2.5 text-[11px]">
          <span
            className={`h-2 w-2 rounded-full ${
              settings.acceptingOrders ? 'bg-emerald-300' : 'bg-[#c7b7a3]'
            }`}
          />
          <span className="font-medium text-[#E8d8c4]">
            {settings.acceptingOrders ? 'Accepting Orders' : 'Orders Paused'}
          </span>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="mt-5 flex-1 space-y-1.5 px-3.5" aria-label="Admin sections">
        {navItems.map(({ id, badge }) => {
          const item = SECTION_META[id];
          const Icon = item.icon;
          const active = section === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleSelectSection(id)}
              className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-xs font-semibold tracking-[0.08em] transition ${
                active
                  ? 'bg-[#E8d8c4] text-[#561c24] shadow-md'
                  : 'text-[#c7b7a3] hover:bg-[#6d2932]/75 hover:text-[#E8d8c4]'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {badge !== undefined && (
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                    active
                      ? 'bg-[#561c24] text-[#E8d8c4]'
                      : id === 'orders' || id === 'messages'
                      ? 'bg-[#E8d8c4] text-[#561c24]'
                      : 'bg-[#3d1218]/65 text-[#E8d8c4]'
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer Actions */}
      <div className="space-y-2 border-t border-[#c7b7a3]/20 p-4">
        <button
          type="button"
          onClick={() => navigate({ name: 'home' })}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-[#c7b7a3]/35 px-4 py-2.5 text-[11px] font-semibold tracking-[0.12em] uppercase text-[#E8d8c4] transition hover:bg-[#6d2932]"
        >
          <ExternalLink className="h-3.5 w-3.5" /> View Storefront
        </button>
        <button
          type="button"
          onClick={adminLogout}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#3d1218]/80 px-4 py-2.5 text-[11px] font-semibold tracking-[0.12em] uppercase text-[#c7b7a3] transition hover:bg-[#3d1218] hover:text-[#E8d8c4]"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#E8d8c4] text-[#561c24]">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-72">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="absolute inset-0 bg-[#3d1218]/70 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 h-full w-[min(86vw,18rem)] shadow-2xl"
            >
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-72">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-[#c7b7a3] bg-[#f3e8d8]/95 px-4 py-3 backdrop-blur-md sm:px-8 sm:py-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#c7b7a3] bg-[#E8d8c4] text-[#561c24] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#6d2932]">
                {settings.studioName} &bull; Admin
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold leading-tight text-[#561c24] truncate">
                {meta.title}
              </h1>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2.5 shrink-0">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#c7b7a3] bg-[#E8d8c4] px-3.5 py-1.5 text-[11px] font-medium text-[#561c24]">
              <Shield className="h-3.5 w-3.5 text-[#6d2932]" /> Administrator
            </span>
          </div>
        </header>

        {/* Active Section Body */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-8 sm:py-9">
          <p className="mb-6 text-sm text-[#6d2932]">{meta.subtitle}</p>

          <AnimatePresence mode="wait">
            <motion.div
              key={section}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              {section === 'overview' && (
                <OverviewTab
                  onNavigateSection={handleSelectSection}
                  onJumpToOrder={handleJumpToOrder}
                />
              )}
              {section === 'orders' && (
                <OrdersTab
                  focusOrderId={focusOrderId}
                  onClearFocusOrder={() => setFocusOrderId(null)}
                />
              )}
              {section === 'messages' && (
                <MessagesTab onJumpToOrder={handleJumpToOrder} />
              )}
              {section === 'products' && <ProductsTab />}
              {section === 'customers' && (
                <CustomersTab onJumpToOrder={handleJumpToOrder} />
              )}
              {section === 'settings' && <SettingsTab />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};
