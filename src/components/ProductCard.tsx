import React from 'react';
import { motion } from 'framer-motion';
import { Plus, Download, Eye, MessageSquareText } from 'lucide-react';
import { Product } from '../types';
import { ProductArtwork } from './ProductArtwork';
import { useStore } from '../context/StoreContext';

interface ProductCardProps {
  product: Product;
  darkSurface?: boolean;
  index?: number;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  darkSurface = false,
  index = 0,
}) => {
  const { addToCart, setSelectedProduct } = useStore();

  const isResin = product.category === 'resin';
  const isLippan = product.category === 'lippan';
  const isDigital = product.category === 'digital';

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: (index % 3) * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className={`group flex flex-col overflow-hidden rounded-3xl border transition-all duration-500 ${
        darkSurface
          ? 'border-[#c7b7a3]/25 bg-[#6d2932]/55 text-[#E8d8c4] hover:border-[#E8d8c4]/55 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-[#3d1218]/45'
          : 'border-[#c7b7a3]/65 bg-[#f3e8d8] text-[#561c24] hover:border-[#561c24]/45 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-[#561c24]/12'
      }`}
    >
      {/* Artwork Stage */}
      <button
        type="button"
        onClick={() => setSelectedProduct(product)}
        className={`relative block aspect-square w-full overflow-hidden text-left focus:outline-none ${
          isResin || isLippan ? 'resin-shine' : ''
        }`}
      >
        <ProductArtwork artwork={product.artwork} alt={product.name} />

        {/* Subtle overlay chip */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 pointer-events-none">
          {product.badge ? (
            <span className="rounded-full bg-[#561c24]/90 px-3 py-1 text-[10px] font-semibold tracking-[0.14em] uppercase text-[#E8d8c4] backdrop-blur-sm">
              {product.badge}
            </span>
          ) : (
            <span />
          )}

          {isDigital && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#E8d8c4]/92 px-2.5 py-1 text-[10px] font-semibold tracking-[0.1em] uppercase text-[#561c24]">
              <Download className="h-3 w-3" /> Digital
            </span>
          )}
        </div>

        {/* Hover Quick View Pill */}
        <div className="absolute inset-x-0 bottom-3 flex justify-center opacity-0 translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#561c24]/92 px-4 py-1.5 text-[11px] font-medium tracking-[0.1em] uppercase text-[#E8d8c4] backdrop-blur-md">
            <Eye className="h-3.5 w-3.5" /> Quick View
          </span>
        </div>
      </button>

      {/* Info Body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`text-[10px] font-semibold tracking-[0.18em] uppercase ${
              darkSurface ? 'text-[#c7b7a3]' : 'text-[#6d2932]'
            } ${isDigital ? 'font-mono' : ''}`}
          >
            {product.category} &bull; {product.sku}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setSelectedProduct(product)}
          className="mt-2 text-left focus:outline-none"
        >
          <h3 className="font-display text-xl sm:text-[22px] font-semibold leading-tight tracking-[0.01em] group-hover:underline decoration-1 underline-offset-4">
            {product.name}
          </h3>
        </button>

        <p
          className={`mt-1 text-xs leading-relaxed line-clamp-2 ${
            darkSurface ? 'text-[#c7b7a3]' : 'text-[#6d2932]/85'
          }`}
        >
          {product.subtitle}
        </p>

        {/* Custom Quote + Request */}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4 sm:pt-5 border-t border-current/10">
          <button
            type="button"
            onClick={() => setSelectedProduct(product)}
            className={`inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.12em] uppercase transition hover:underline underline-offset-4 ${
              darkSurface ? 'text-[#c7b7a3]' : 'text-[#6d2932]'
            }`}
          >
            <MessageSquareText className="h-3.5 w-3.5" />
            Custom Quote
          </button>

          <button
            type="button"
            onClick={() => addToCart(product, 1)}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold tracking-[0.1em] uppercase transition active:scale-95 ${
              darkSurface
                ? 'bg-[#E8d8c4] text-[#561c24] hover:bg-[#f3e8d8]'
                : 'bg-[#561c24] text-[#E8d8c4] hover:bg-[#6d2932]'
            }`}
          >
            <Plus className="h-3.5 w-3.5" /> Request
          </button>
        </div>
      </div>
    </motion.article>
  );
};
