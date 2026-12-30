import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Download,
  Lock,
  MessageSquareText,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductArtwork } from './ProductArtwork';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartCount,
    cartOpen,
    setCartOpen,
    updateQuantity,
    updateItemDescription,
    removeFromCart,
    proceedToCheckout,
    openCategory,
    currentUser,
  } = useStore();

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCartOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cartOpen, setCartOpen]);

  return (
    <AnimatePresence>
      {cartOpen && (
        <div
          className="fixed inset-0 z-[80]"
          role="dialog"
          aria-modal="true"
          aria-label="Request Bag"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="absolute inset-0 bg-[#3d1218]/65 backdrop-blur-sm"
          />

          {/* Slide-over Panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-0 bottom-0 flex w-full max-w-md flex-col bg-[#E8d8c4] text-[#561c24] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#c7b7a3] bg-[#561c24] px-4 sm:px-6 pt-[max(1.25rem,env(safe-area-inset-top))] pb-4 sm:py-5 text-[#E8d8c4]">
              <div className="flex items-center gap-3">
                <ShoppingBag className="h-5 w-5" />
                <div>
                  <h2 className="font-display text-2xl font-semibold leading-none">
                    Request Bag
                  </h2>
                  <p className="mt-1 text-[11px] tracking-[0.14em] uppercase text-[#c7b7a3]">
                    {cartCount} {cartCount === 1 ? 'item' : 'items'} selected &bull; Quote pending
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close request bag"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#c7b7a3]/35 text-[#E8d8c4] transition hover:bg-[#6d2932]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Quote Workflow Notice */}
            {cart.length > 0 && (
              <div className="border-b border-[#c7b7a3] bg-[#f3e8d8] px-4 sm:px-6 py-3.5">
                <p className="flex items-start gap-2 text-xs text-[#561c24] leading-snug">
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6d2932]" />
                  <span>
                    <strong>No payment right now.</strong> Describe how you want each item,
                    submit your request, and we&rsquo;ll send a custom price quote for your
                    final confirmation.
                  </span>
                </p>
              </div>
            )}

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-10">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border border-dashed border-[#6d2932]/40 bg-[#f3e8d8] text-[#6d2932]">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-semibold">
                    Your request bag is empty
                  </h3>
                  <p className="mt-2 max-w-[260px] text-sm text-[#6d2932]">
                    Explore Handmade, Digital, Resin, and Lippan collections, add pieces you like,
                    and describe your custom order.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      openCategory('all');
                    }}
                    className="mt-6 rounded-full bg-[#561c24] px-6 py-3 text-xs font-semibold tracking-[0.16em] uppercase text-[#E8d8c4] transition hover:bg-[#6d2932]"
                  >
                    Browse Collections
                  </button>
                </div>
              ) : (
                <ul className="space-y-4">
                  <AnimatePresence initial={false}>
                    {cart.map(({ product, quantity, customDescription }) => (
                      <motion.li
                        key={product.id}
                        layout
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -24, height: 0 }}
                        className="rounded-2xl border border-[#c7b7a3] bg-[#f3e8d8] p-3.5 space-y-3"
                      >
                        <div className="flex gap-3.5">
                          <div className="h-18 w-18 shrink-0 overflow-hidden rounded-xl border border-[#c7b7a3]/60">
                            <ProductArtwork artwork={product.artwork} alt={product.name} />
                          </div>

                          <div className="flex min-w-0 flex-1 flex-col">
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="font-display text-lg font-semibold leading-tight text-[#561c24] truncate">
                                {product.name}
                              </h4>
                              <button
                                type="button"
                                onClick={() => removeFromCart(product.id)}
                                aria-label={`Remove ${product.name}`}
                                className="rounded-full p-1 text-[#6d2932]/70 transition hover:bg-[#561c24]/10 hover:text-[#561c24]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <div className="mt-0.5 flex items-center gap-2 text-[10px] tracking-[0.14em] uppercase text-[#6d2932]">
                              <span>{product.category}</span>
                              {product.isDigital && (
                                <span className="inline-flex items-center gap-0.5 rounded-full bg-[#561c24]/10 px-1.5 py-0.5 font-semibold text-[#561c24]">
                                  <Download className="h-2.5 w-2.5" /> Digital
                                </span>
                              )}
                            </div>

                            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
                              <div className="flex items-center rounded-full border border-[#c7b7a3] bg-[#E8d8c4]">
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(product.id, quantity - 1)}
                                  aria-label="Decrease quantity"
                                  className="px-2 py-1 text-[#561c24] hover:text-[#6d2932]"
                                >
                                  <Minus className="h-3 w-3" />
                                </button>
                                <span className="min-w-[20px] text-center text-xs font-semibold">
                                  {quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(product.id, quantity + 1)}
                                  aria-label="Increase quantity"
                                  className="px-2 py-1 text-[#561c24] hover:text-[#6d2932]"
                                >
                                  <Plus className="h-3 w-3" />
                                </button>
                              </div>
                              <span className="rounded-full bg-[#561c24]/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#561c24]">
                                Quote after review
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Inline customization note */}
                        <div>
                          <label className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6d2932]">
                            <MessageSquareText className="h-3 w-3" />
                            How do you want this?
                          </label>
                          <textarea
                            rows={2}
                            value={customDescription}
                            onChange={(e) =>
                              updateItemDescription(product.id, e.target.value)
                            }
                            placeholder="Colors, size, name/text, theme, style..."
                            className="mt-1.5 w-full rounded-xl border border-[#c7b7a3] bg-[#E8d8c4]/70 px-3 py-2 text-base sm:text-xs text-[#561c24] placeholder:text-[#6d2932]/50 outline-none transition focus:border-[#561c24] focus:bg-[#f3e8d8]"
                          />
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {/* Footer CTA */}
            {cart.length > 0 && (
              <div className="border-t border-[#c7b7a3] bg-[#f3e8d8] px-4 sm:px-6 pt-4 sm:pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                <div className="flex items-center justify-between text-xs text-[#6d2932] mb-3">
                  <span>Estimated Price</span>
                  <span className="font-semibold text-[#561c24]">
                    Shared by studio after review
                  </span>
                </div>

                <button
                  type="button"
                  onClick={proceedToCheckout}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#561c24] px-6 py-3.5 text-xs font-semibold tracking-[0.16em] uppercase text-[#E8d8c4] shadow-lg shadow-[#561c24]/25 transition hover:bg-[#6d2932] active:scale-[0.98]"
                >
                  {currentUser ? (
                    <>
                      Describe &amp; Submit Request <ArrowRight className="h-4 w-4" />
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5" /> Sign In to Request Order
                    </>
                  )}
                </button>
                {!currentUser && (
                  <p className="mt-2 text-center text-[11px] text-[#6d2932]">
                    Login required to receive your quote &amp; confirm later.
                  </p>
                )}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
