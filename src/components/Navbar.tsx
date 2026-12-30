import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag,
  User,
  Menu,
  X,
  Mail,
  PackageCheck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CategorySlug } from '../types';
import { BrandLogo } from './BrandLogo';

const NAV_LINKS: { label: string; slug: CategorySlug | 'all' }[] = [
  { label: 'Handmade', slug: 'handmade' },
  { label: 'Digital', slug: 'digital' },
  { label: 'Resin', slug: 'resin' },
  { label: 'Lippan', slug: 'lippan' },
  { label: 'All Pieces', slug: 'all' },
];

export const Navbar: React.FC = () => {
  const {
    route,
    navigate,
    openCategory,
    cartCount,
    setCartOpen,
    currentUser,
    openAuthModal,
    placedOrders,
    quotedOrdersCount,
    unreviewedDeliveredCount,
  } = useStore();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  const isHomeTop = route.name === 'home' && !scrolled && !mobileOpen;

  const handleNavClick = (slug: CategorySlug | 'all') => {
    setMobileOpen(false);
    openCategory(slug);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isHomeTop
            ? 'bg-transparent border-b border-[#E8d8c4]/12 py-3.5 sm:py-4'
            : 'bg-[#561c24]/95 backdrop-blur-md border-b border-[#c7b7a3]/25 py-2.5 sm:py-3 shadow-lg shadow-[#3d1218]/25'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-1.5 min-[380px]:gap-2 px-2.5 min-[380px]:px-3.5 sm:px-8">
          {/* Brand */}
          <button
            onClick={() => {
              setMobileOpen(false);
              navigate({ name: 'home' });
            }}
            className="group flex shrink-0 items-center focus:outline-none whitespace-nowrap"
            aria-label="Handmade Bliss Home"
          >
            <BrandLogo variant="dark" size="sm" />
          </button>

          {/* Desktop Category Links */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Main categories">
            {NAV_LINKS.map((item) => {
              const active = route.name === 'category' && route.category === item.slug;
              return (
                <button
                  key={item.slug}
                  onClick={() => handleNavClick(item.slug)}
                  className={`relative whitespace-nowrap text-xs font-medium tracking-[0.18em] uppercase transition-colors ${
                    active ? 'text-[#E8d8c4]' : 'text-[#c7b7a3] hover:text-[#E8d8c4]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active-underline"
                      className="absolute -bottom-1.5 left-0 right-0 h-[1.5px] bg-[#E8d8c4]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            {currentUser ? (
              <button
                onClick={() => {
                  setMobileOpen(false);
                  navigate({
                    name: 'profile',
                    tab:
                      quotedOrdersCount > 0
                        ? 'placed'
                        : unreviewedDeliveredCount > 0
                        ? 'completed'
                        : 'profile',
                  });
                }}
                className="relative flex items-center gap-2 rounded-full border border-[#c7b7a3]/35 bg-[#6d2932]/70 p-1 sm:px-3 sm:py-1.5 text-xs font-medium text-[#E8d8c4] transition hover:bg-[#6d2932] hover:border-[#E8d8c4]/60"
                title={
                  quotedOrdersCount > 0
                    ? `${quotedOrdersCount} order quote(s) ready to confirm!`
                    : unreviewedDeliveredCount > 0
                    ? `${unreviewedDeliveredCount} floral review envelope(s) awaiting you!`
                    : 'Profile & Orders'
                }
                aria-label="Profile & Orders"
              >
                <span className="flex h-7 w-7 sm:h-6 sm:w-6 items-center justify-center rounded-full bg-[#E8d8c4] text-[11px] font-bold text-[#561c24]">
                  {currentUser.fullName.charAt(0).toUpperCase()}
                </span>
                {(quotedOrdersCount > 0 || unreviewedDeliveredCount > 0) && (
                  <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#561c24] bg-[#f2cbd3] sm:hidden" />
                )}
                <span className="hidden sm:inline max-w-[90px] truncate">
                  {currentUser.fullName.split(' ')[0]}
                </span>
                {placedOrders.length > 0 && (
                  <span
                    className={`hidden sm:flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                      quotedOrdersCount > 0
                        ? 'bg-[#E8d8c4] text-[#561c24]'
                        : 'bg-[#E8d8c4]/18 text-[#E8d8c4]'
                    }`}
                  >
                    <PackageCheck className="h-3 w-3" />
                    {placedOrders.length}
                  </span>
                )}
                {unreviewedDeliveredCount > 0 && (
                  <span
                    className="hidden sm:flex items-center gap-0.5 rounded-full bg-[#f2cbd3] px-1.5 py-0.5 text-[10px] font-bold text-[#561c24]"
                    aria-label={`${unreviewedDeliveredCount} review envelope waiting`}
                  >
                    <Mail className="h-3 w-3" />
                    {unreviewedDeliveredCount}
                  </span>
                )}
              </button>
            ) : (
              <button
                onClick={() => {
                  setMobileOpen(false);
                  openAuthModal('login', null, null);
                }}
                aria-label="Sign In"
                className="flex shrink-0 whitespace-nowrap items-center justify-center gap-1.5 rounded-full border border-[#c7b7a3]/35 h-8 w-8 min-[380px]:h-9 min-[380px]:w-9 sm:h-auto sm:w-auto sm:px-3.5 sm:py-2 text-xs font-medium tracking-[0.1em] uppercase text-[#E8d8c4] transition hover:bg-[#6d2932] hover:border-[#E8d8c4]/60"
              >
                <User className="h-3.5 w-3.5 sm:h-3.5 sm:w-3.5 shrink-0" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}

            <button
              onClick={() => {
                setMobileOpen(false);
                setCartOpen(true);
              }}
              aria-label={`Shopping bag with ${cartCount} items`}
              className="relative flex h-8 min-[380px]:h-9 items-center gap-1 sm:gap-1.5 rounded-full bg-[#E8d8c4] px-2 min-[380px]:px-2.5 sm:px-3.5 sm:py-2 text-xs font-semibold tracking-[0.1em] uppercase text-[#561c24] shadow-sm transition hover:bg-[#f3e8d8] active:scale-95"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Bag</span>
              <AnimatePresence mode="popLayout">
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  className="flex h-4.5 min-w-[18px] min-[380px]:h-5 min-[380px]:min-w-[20px] items-center justify-center rounded-full bg-[#561c24] px-1 text-[10px] font-bold text-[#E8d8c4]"
                >
                  {cartCount}
                </motion.span>
              </AnimatePresence>
            </button>

            <button
              onClick={() => setMobileOpen((prev) => !prev)}
              className="flex lg:hidden h-8 w-8 min-[380px]:h-9 min-[380px]:w-9 shrink-0 items-center justify-center rounded-full border border-[#c7b7a3]/35 text-[#E8d8c4] hover:bg-[#6d2932]"
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Overlay anchored cleanly below header */}
        <AnimatePresence>
          {mobileOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileOpen(false)}
                className="fixed inset-x-0 top-full bottom-0 h-[100dvh] bg-[#3d1218]/65 backdrop-blur-xs lg:hidden"
              />
              <motion.nav
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                aria-label="Mobile navigation"
                className="relative z-10 border-t border-[#c7b7a3]/20 bg-[#561c24] px-4 py-5 shadow-2xl max-h-[calc(100dvh-60px)] overflow-y-auto lg:hidden"
              >
                <div className="flex flex-col gap-2.5">
                  {NAV_LINKS.map((item) => {
                    const active = route.name === 'category' && route.category === item.slug;
                    return (
                      <button
                        key={item.slug}
                        onClick={() => handleNavClick(item.slug)}
                        className={`rounded-xl border px-4 py-3 text-left text-sm font-medium tracking-[0.14em] uppercase transition ${
                          active
                            ? 'border-[#E8d8c4] bg-[#E8d8c4] text-[#561c24]'
                            : 'border-[#c7b7a3]/20 bg-[#6d2932]/60 text-[#E8d8c4] hover:bg-[#6d2932]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                  <div className="mt-1.5 border-t border-[#c7b7a3]/20 pt-3 flex flex-col gap-2.5">
                    {currentUser ? (
                      <>
                        <button
                          onClick={() => {
                            setMobileOpen(false);
                            navigate({ name: 'profile', tab: 'placed' });
                          }}
                          className="flex items-center justify-between rounded-xl border border-[#E8d8c4]/30 px-4 py-3 text-left text-xs font-semibold tracking-[0.14em] uppercase text-[#E8d8c4]"
                        >
                          <span>My Orders</span>
                          <span className="font-mono text-[11px] text-[#c7b7a3]">
                            {placedOrders.length} active
                            {quotedOrdersCount > 0 ? ` · ${quotedOrdersCount} quoted` : ''}
                          </span>
                        </button>
                        {unreviewedDeliveredCount > 0 && (
                          <button
                            onClick={() => {
                              setMobileOpen(false);
                              navigate({ name: 'profile', tab: 'completed' });
                            }}
                            className="flex items-center justify-between rounded-xl bg-[#f2cbd3] px-4 py-3 text-left text-xs font-bold tracking-[0.12em] uppercase text-[#561c24]"
                          >
                            <span className="inline-flex items-center gap-2">
                              <Mail className="h-3.5 w-3.5" /> Review Envelopes
                            </span>
                            <span className="font-mono">{unreviewedDeliveredCount}</span>
                          </button>
                        )}
                      </>
                    ) : (
                      <button
                        onClick={() => {
                          setMobileOpen(false);
                          openAuthModal('login', null, null);
                        }}
                        className="flex items-center justify-center gap-2 rounded-xl bg-[#E8d8c4] px-4 py-3 text-xs font-bold tracking-[0.16em] uppercase text-[#561c24]"
                      >
                        <User className="h-4 w-4" /> Sign In / Create Account
                      </button>
                    )}
                  </div>
                </div>
              </motion.nav>
            </>
          )}
        </AnimatePresence>
      </header>
    </>
  );
};
