import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Droplets,
  Feather,
  Layers,
  Search,
  Sparkles,
  Sun,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { CategorySlug } from '../types';
import { CATEGORIES, getCategoryMeta } from '../data/products';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

interface CategoryPageProps {
  category: CategorySlug | 'all';
}

type SortKey = 'featured' | 'name-asc' | 'name-desc';

export const CategoryPage: React.FC<CategoryPageProps> = ({ category }) => {
  const { navigate, openCategory, products } = useStore();
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('featured');

  const meta = getCategoryMeta(category);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list =
      category === 'all'
        ? [...products]
        : products.filter((p) => p.category === category);

    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
      );
    }

    switch (sortBy) {
      case 'name-asc':
        list.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'name-desc':
        list.sort((a, b) => b.name.localeCompare(a.name));
        break;
      default:
        break;
    }
    return list;
  }, [category, products, search, sortBy]);

  const Icon =
    category === 'handmade'
      ? Feather
      : category === 'digital'
      ? Layers
      : category === 'resin'
      ? Droplets
      : category === 'lippan'
      ? Sun
      : Sparkles;

  const isDigitalBanner = category === 'digital';
  const isResinBanner = category === 'resin';
  const isLippanBanner = category === 'lippan';

  return (
    <div className="min-h-screen bg-[#E8d8c4] text-[#561c24] pt-[60px] sm:pt-[68px]">
      {/* Category Editorial Banner */}
      <section
        className={`relative overflow-hidden py-10 sm:py-16 lg:py-20 px-4 sm:px-6 text-[#E8d8c4] ${
          isDigitalBanner
            ? 'bg-[#561c24] digital-grid'
            : isResinBanner
            ? 'bg-gradient-to-br from-[#561c24] via-[#6d2932] to-[#561c24]'
            : 'bg-[#561c24] linen-texture linen-texture-dark'
        }`}
      >
        {isResinBanner && (
          <svg
            aria-hidden
            viewBox="0 0 1440 160"
            preserveAspectRatio="none"
            className="pointer-events-none absolute bottom-0 left-0 right-0 h-20 w-full opacity-20"
          >
            <path
              d="M0,60 C320,140 620,10 940,80 C1180,130 1320,40 1440,70 L1440,160 L0,160 Z"
              fill="#E8d8c4"
            />
          </svg>
        )}

        {isLippanBanner && (
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 top-1/2 -translate-y-1/2 h-80 w-80 rounded-full border-2 border-dashed border-[#E8d8c4]/20 flex items-center justify-center"
          >
            <div className="h-56 w-56 rounded-full border border-[#c7b7a3]/25 flex items-center justify-center">
              <div className="h-32 w-32 rounded-full border-2 border-dashed border-[#E8d8c4]/25" />
            </div>
          </div>
        )}

        <div className="relative z-10 mx-auto max-w-7xl">
          <button
            type="button"
            onClick={() => navigate({ name: 'home' })}
            className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] uppercase text-[#c7b7a3] transition hover:text-[#E8d8c4]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
          </button>

          <motion.div
            key={category}
            initial={{ opacity: 1, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28 }}
            className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
          >
            <div className="max-w-2xl">
              <span
                className={`inline-flex items-center gap-2 rounded-full border border-[#c7b7a3]/35 bg-[#6d2932]/75 px-3.5 py-1 text-[10px] font-semibold tracking-[0.2em] uppercase text-[#E8d8c4] ${
                  isDigitalBanner ? 'font-mono' : ''
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {meta ? meta.eyebrow : 'Complete Collection'}
              </span>
              <h1 className="mt-4 font-display text-3xl min-[380px]:text-4xl sm:text-6xl font-semibold tracking-[0.04em]">
                {meta ? meta.name : 'All Products'}
              </h1>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#c7b7a3]">
                {meta
                  ? meta.description
                  : `Browse all ${products.length} curated offerings across Handmade crafts, Digital design services, Resin keepsakes, and Lippan mirror art — describe your custom vision and receive a tailored price quote.`}
              </p>
            </div>

            {meta && (
              <div className="flex flex-wrap gap-2">
                {meta.highlights.map((h) => (
                  <span
                    key={h}
                    className="rounded-full border border-[#c7b7a3]/30 bg-[#561c24]/50 px-3.5 py-1.5 text-xs text-[#E8d8c4]"
                  >
                    {h}
                  </span>
                ))}
              </div>
            )}
          </motion.div>

          {/* Category Switcher Pills */}
          <div className="mt-8 sm:mt-10 -mx-4 px-4 sm:mx-0 sm:px-0 flex flex-nowrap sm:flex-wrap gap-2 sm:gap-2.5 overflow-x-auto sm:overflow-visible no-scrollbar pb-1">
            {[
              { slug: 'all' as const, label: 'All Products', count: products.length },
              ...CATEGORIES.map((c) => ({
                slug: c.slug,
                label: c.shortTitle,
                count: products.filter((p) => p.category === c.slug).length,
              })),
            ].map((tab) => {
              const active = category === tab.slug;
              return (
                <button
                  key={tab.slug}
                  type="button"
                  onClick={() => {
                    setSearch('');
                    openCategory(tab.slug);
                  }}
                  className={`shrink-0 whitespace-nowrap inline-flex items-center gap-2 rounded-full px-4 sm:px-5 py-2 sm:py-2.5 text-xs font-semibold tracking-[0.12em] sm:tracking-[0.14em] uppercase transition ${
                    active
                      ? 'bg-[#E8d8c4] text-[#561c24] shadow-md'
                      : 'border border-[#c7b7a3]/35 bg-[#6d2932]/50 text-[#E8d8c4] hover:bg-[#6d2932]'
                  }`}
                >
                  {tab.label}
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                      active ? 'bg-[#561c24]/15 text-[#561c24]' : 'bg-[#561c24]/60 text-[#c7b7a3]'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Filter & Search Bar + Grid */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-16">
        <div className="flex flex-col gap-3.5 sm:gap-4 rounded-3xl border border-[#c7b7a3] bg-[#f3e8d8] p-3.5 sm:p-4 sm:flex-row sm:items-center sm:justify-between">
          {/* Search */}
          <div className="relative flex-1 sm:max-w-md">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6d2932]/65" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${meta ? meta.shortTitle.toLowerCase() : 'all'} products...`}
              className="w-full rounded-full border border-[#c7b7a3] bg-[#E8d8c4]/70 py-2.5 pl-11 pr-9 text-base sm:text-sm text-[#561c24] placeholder:text-[#6d2932]/55 outline-none transition focus:border-[#561c24] focus:bg-[#f3e8d8]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#6d2932] hover:bg-[#c7b7a3]/40"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Count + Sort */}
          <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
            <span className="text-xs font-medium text-[#6d2932]">
              Showing <strong className="text-[#561c24]">{filteredProducts.length}</strong>{' '}
              {filteredProducts.length === 1 ? 'product' : 'products'}
            </span>
            <label className="flex items-center gap-2 rounded-full border border-[#c7b7a3] bg-[#E8d8c4]/70 px-3.5 py-2 text-xs font-medium text-[#561c24]">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#6d2932]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                aria-label="Sort products"
                className="bg-transparent outline-none cursor-pointer pr-1"
              >
                <option value="featured">Featured</option>
                <option value="name-asc">Name: A to Z</option>
                <option value="name-desc">Name: Z to A</option>
              </select>
            </label>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="mt-14 rounded-3xl border border-dashed border-[#c7b7a3] bg-[#f3e8d8] px-6 py-16 text-center">
            <p className="font-display text-3xl font-semibold">No matching products found</p>
            <p className="mt-2 text-sm text-[#6d2932]">
              Try a different keyword or browse another category.
            </p>
            <button
              type="button"
              onClick={() => setSearch('')}
              className="mt-6 rounded-full bg-[#561c24] px-6 py-2.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#E8d8c4] hover:bg-[#6d2932]"
            >
              Reset Search
            </button>
          </div>
        ) : (
          <div className="mt-8 sm:mt-10 grid gap-5 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
