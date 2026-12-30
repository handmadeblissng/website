import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Clock,
  Download,
  MessageSquareText,
  Minus,
  Plus,
  Ruler,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductArtwork } from './ProductArtwork';

export const ProductDetailModal: React.FC = () => {
  const { selectedProduct, setSelectedProduct, addToCart, setCartOpen } = useStore();
  const [qty, setQty] = useState(1);
  const [customDesc, setCustomDesc] = useState('');

  useEffect(() => {
    setQty(1);
    setCustomDesc('');
  }, [selectedProduct?.id]);

  useEffect(() => {
    if (!selectedProduct) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProduct(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedProduct, setSelectedProduct]);

  return (
    <AnimatePresence>
      {selectedProduct && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={selectedProduct.name}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProduct(null)}
            className="absolute inset-0 bg-[#3d1218]/75 backdrop-blur-sm"
          />

          {/* Modal Sheet */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 max-h-[90dvh] w-full max-w-4xl overflow-hidden rounded-3xl border border-[#c7b7a3] bg-[#E8d8c4] text-[#561c24] shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setSelectedProduct(null)}
              aria-label="Close product preview"
              className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#561c24]/95 text-[#E8d8c4] shadow-md transition hover:bg-[#6d2932]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex flex-col max-h-[90dvh] overflow-y-auto md:grid md:grid-cols-2">
            {/* Artwork Side */}
            <div
              className={`relative w-full shrink-0 h-56 min-[420px]:h-64 sm:h-72 md:h-auto md:min-h-[460px] bg-[#c7b7a3]/40 overflow-hidden ${
                selectedProduct.category === 'resin' || selectedProduct.category === 'lippan'
                  ? 'resin-shine'
                  : ''
              }`}
            >
              <ProductArtwork artwork={selectedProduct.artwork} alt={selectedProduct.name} />
              {selectedProduct.badge && (
                <span className="absolute top-4 left-4 rounded-full bg-[#561c24] px-3.5 py-1 text-[10px] font-semibold tracking-[0.16em] uppercase text-[#E8d8c4]">
                  {selectedProduct.badge}
                </span>
              )}
            </div>

            {/* Details Side */}
            <div className="flex flex-col p-5 sm:p-8 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#6d2932]">
                <span>{selectedProduct.category}</span>
                <span>&bull;</span>
                <span className="font-mono">{selectedProduct.sku}</span>
              </div>

              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold leading-tight">
                {selectedProduct.name}
              </h2>
              <p className="mt-1 text-sm text-[#6d2932]">{selectedProduct.subtitle}</p>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#561c24] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E8d8c4]">
                  <Sparkles className="h-3 w-3" /> Price Quoted After Review
                </span>
                <span className="rounded-full bg-[#c7b7a3]/45 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#561c24]">
                  Made to your brief
                </span>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-[#561c24]/90">
                {selectedProduct.description}
              </p>

              <div className="mt-5 space-y-2 border-y border-[#c7b7a3] py-4 text-xs">
                <div className="flex items-center gap-2.5 text-[#561c24]">
                  <Ruler className="h-4 w-4 text-[#6d2932]" />
                  <span>{selectedProduct.dimensionsOrFormat}</span>
                </div>
                <div className="flex items-center gap-2.5 text-[#561c24]">
                  {selectedProduct.isDigital ? (
                    <Download className="h-4 w-4 text-[#6d2932]" />
                  ) : (
                    <Clock className="h-4 w-4 text-[#6d2932]" />
                  )}
                  <span>{selectedProduct.leadTime}</span>
                </div>
              </div>

              <ul className="mt-4 space-y-1.5 text-xs text-[#6d2932]">
                {selectedProduct.details.map((d) => (
                  <li key={d} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#561c24]" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>

              {/* Customization description */}
              <div className="mt-5">
                <label
                  htmlFor="product-custom-desc"
                  className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#561c24]"
                >
                  <MessageSquareText className="h-3.5 w-3.5 text-[#6d2932]" />
                  Describe how you want this
                </label>
                <textarea
                  id="product-custom-desc"
                  rows={3}
                  value={customDesc}
                  onChange={(e) => setCustomDesc(e.target.value)}
                  placeholder="Colors, size, custom text/names, theme, occasion, or special details..."
                  className="mt-2 w-full rounded-2xl border border-[#c7b7a3] bg-[#f3e8d8] px-3.5 py-2.5 text-base sm:text-xs text-[#561c24] placeholder:text-[#6d2932]/50 outline-none transition focus:border-[#561c24] focus:ring-2 focus:ring-[#561c24]/20"
                />
                <p className="mt-1 text-[11px] text-[#6d2932]/85">
                  You can also add or edit details in your Request Bag before submitting.
                </p>
              </div>

              {/* Quantity + Actions */}
              <div className="mt-auto pt-5 flex flex-wrap items-center gap-3">
                <div className="flex items-center rounded-full border border-[#c7b7a3] bg-[#f3e8d8]">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="p-2.5 text-[#561c24] hover:text-[#6d2932]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold">{qty}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setQty((q) => Math.min(selectedProduct.stock, q + 1))
                    }
                    aria-label="Increase quantity"
                    className="p-2.5 text-[#561c24] hover:text-[#6d2932]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    addToCart(selectedProduct, qty, customDesc);
                    setSelectedProduct(null);
                    setCartOpen(true);
                  }}
                  className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 rounded-full bg-[#561c24] px-5 sm:px-6 py-3 text-xs font-semibold tracking-[0.14em] sm:tracking-[0.16em] uppercase text-[#E8d8c4] shadow-lg shadow-[#561c24]/25 transition hover:bg-[#6d2932] active:scale-95"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Add to Request Bag
                </button>
              </div>
            </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
