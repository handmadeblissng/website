import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Edit3,
  Minus,
  Package,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ArtworkKey, CategorySlug, Product } from '../../types';
import { ProductArtwork } from '../../components/ProductArtwork';
import { FormField, inputBaseClasses } from '../../components/ui/FormField';
import { ARTWORK_BY_CATEGORY, formatArtworkLabel } from './shared';

interface ProductFormState {
  name: string;
  subtitle: string;
  category: CategorySlug;
  badge: string;
  sku: string;
  stock: string;
  isDigital: boolean;
  artwork: ArtworkKey;
  leadTime: string;
  dimensionsOrFormat: string;
  description: string;
  detailsText: string;
}

const emptyForm = (category: CategorySlug = 'handmade'): ProductFormState => ({
  name: '',
  subtitle: '',
  category,
  badge: '',
  sku: '',
  stock: category === 'digital' ? '999' : '25',
  isDigital: category === 'digital',
  artwork: ARTWORK_BY_CATEGORY[category][0],
  leadTime:
    category === 'digital'
      ? 'Digital delivery in 1–2 days'
      : 'Dispatches in 4–6 business days',
  dimensionsOrFormat: '',
  description: '',
  detailsText: '',
});

export const ProductsTab: React.FC = () => {
  const {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    adjustProductStock,
    resetProducts,
  } = useStore();

  const [categoryFilter, setCategoryFilter] = useState<CategorySlug | 'all'>('all');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Add/Edit Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductFormState>(emptyForm());
  const [formError, setFormError] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (lowStockOnly && (p.isDigital || p.stock > 15)) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, categoryFilter, lowStockOnly, search]);

  const counts = useMemo(
    () => ({
      all: products.length,
      handmade: products.filter((p) => p.category === 'handmade').length,
      digital: products.filter((p) => p.category === 'digital').length,
      resin: products.filter((p) => p.category === 'resin').length,
      lippan: products.filter((p) => p.category === 'lippan').length,
      lowStock: products.filter((p) => !p.isDigital && p.stock <= 15).length,
    }),
    [products]
  );

  const openAddModal = () => {
    const cat: CategorySlug = categoryFilter === 'all' ? 'handmade' : categoryFilter;
    setEditingProduct(null);
    setForm(emptyForm(cat));
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      subtitle: product.subtitle,
      category: product.category,
      badge: product.badge ?? '',
      sku: product.sku,
      stock: String(product.stock),
      isDigital: product.isDigital,
      artwork: product.artwork,
      leadTime: product.leadTime,
      dimensionsOrFormat: product.dimensionsOrFormat,
      description: product.description,
      detailsText: product.details.join('\n'),
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleCategoryChange = (cat: CategorySlug) => {
    setForm((prev) => ({
      ...prev,
      category: cat,
      isDigital: cat === 'digital',
      artwork: ARTWORK_BY_CATEGORY[cat].includes(prev.artwork)
        ? prev.artwork
        : ARTWORK_BY_CATEGORY[cat][0],
      stock: !editingProduct ? (cat === 'digital' ? '999' : '25') : prev.stock,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      setFormError('Product name must be at least 2 characters.');
      return;
    }
    if (form.subtitle.trim().length < 4) {
      setFormError('Please add a short subtitle.');
      return;
    }
    if (!form.sku.trim()) {
      setFormError('SKU code is required.');
      return;
    }
    const stockNum = Number(form.stock);
    if (!Number.isFinite(stockNum) || stockNum < 0) {
      setFormError('Stock quantity must be 0 or greater.');
      return;
    }
    if (!form.description.trim()) {
      setFormError('Product description is required.');
      return;
    }

    const details = form.detailsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const payload = {
      name: form.name.trim(),
      subtitle: form.subtitle.trim(),
      category: form.category,
      badge: form.badge.trim() || undefined,
      isDigital: form.isDigital,
      artwork: form.artwork,
      description: form.description.trim(),
      details: details.length > 0 ? details : ['Custom made to your brief'],
      leadTime:
        form.leadTime.trim() ||
        (form.isDigital
          ? 'Digital delivery in 1–2 days'
          : 'Dispatches in 4–6 business days'),
      dimensionsOrFormat: form.dimensionsOrFormat.trim() || 'Custom size / format',
      sku: form.sku.trim().toUpperCase(),
      stock: Math.round(stockNum),
    };

    if (editingProduct) {
      updateProduct({ ...payload, id: editingProduct.id });
    } else {
      addProduct(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="space-y-4 rounded-3xl border border-[#c7b7a3] bg-[#f3e8d8] p-3.5 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:flex-wrap lg:items-center lg:justify-between gap-3">
          <div className="-mx-1 px-1 flex flex-nowrap sm:flex-wrap gap-2 overflow-x-auto sm:overflow-visible no-scrollbar pb-0.5">
            {(
              [
                { id: 'all', label: `All (${counts.all})` },
                { id: 'handmade', label: `Handmade (${counts.handmade})` },
                { id: 'digital', label: `Digital (${counts.digital})` },
                { id: 'resin', label: `Resin (${counts.resin})` },
                { id: 'lippan', label: `Lippan (${counts.lippan})` },
              ] as { id: CategorySlug | 'all'; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryFilter(tab.id)}
                className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-[11px] font-semibold tracking-[0.08em] uppercase transition ${
                  categoryFilter === tab.id
                    ? 'bg-[#561c24] text-[#E8d8c4]'
                    : 'bg-[#E8d8c4] text-[#561c24] hover:bg-[#c7b7a3]/60'
                }`}
              >
                {tab.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setLowStockOnly((v) => !v)}
              className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] font-semibold tracking-[0.08em] uppercase transition ${
                lowStockOnly
                  ? 'bg-[#3d1218] text-[#E8d8c4]'
                  : 'border border-[#6d2932]/30 bg-[#E8d8c4]/70 text-[#561c24] hover:bg-[#c7b7a3]/50'
              }`}
            >
              <AlertTriangle className="h-3 w-3" /> Low Stock ({counts.lowStock})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {confirmReset ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    resetProducts();
                    setConfirmReset(false);
                  }}
                  className="rounded-full bg-[#3d1218] px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#E8d8c4]"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-full border border-[#c7b7a3] px-3 py-2 text-[10px] font-semibold text-[#561c24]"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#561c24]/30 px-4 py-2 text-[11px] font-semibold tracking-[0.1em] uppercase text-[#561c24] hover:bg-[#E8d8c4]"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
              </button>
            )}
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#561c24] px-5 py-2 text-[11px] font-semibold tracking-[0.12em] uppercase text-[#E8d8c4] shadow-sm transition hover:bg-[#6d2932]"
            >
              <Plus className="h-3.5 w-3.5" /> Add Product
            </button>
          </div>
        </div>

        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6d2932]/65" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, SKU, or description..."
            className="w-full rounded-full border border-[#c7b7a3] bg-[#E8d8c4]/70 py-2 pl-10 pr-8 text-base sm:text-xs text-[#561c24] outline-none focus:border-[#561c24] focus:bg-[#f3e8d8]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6d2932]"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Product Table / Cards */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#c7b7a3] bg-[#f3e8d8] px-6 py-16 text-center">
          <Package className="mx-auto h-10 w-10 text-[#6d2932]/60" />
          <h3 className="mt-4 font-display text-3xl font-semibold">
            No matching products
          </h3>
          <p className="mt-2 text-sm text-[#6d2932]">
            Try clearing your filters or add a new creation to your storefront.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Product Cards */}
          <div className="space-y-3 md:hidden">
            {filteredProducts.map((product) => {
              const isLow = !product.isDigital && product.stock <= 15;
              return (
                <div
                  key={product.id}
                  className="rounded-2xl border border-[#c7b7a3] bg-[#f3e8d8] p-3.5 space-y-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#c7b7a3]">
                      <ProductArtwork artwork={product.artwork} alt={product.name} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="font-display text-lg font-semibold leading-tight text-[#561c24]">
                          {product.name}
                        </p>
                        {product.badge && (
                          <span className="shrink-0 rounded-full bg-[#561c24] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-[#E8d8c4]">
                            {product.badge}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#6d2932] line-clamp-1">
                        {product.subtitle}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px]">
                        <span className="rounded-full bg-[#E8d8c4] px-2 py-0.5 font-semibold uppercase tracking-[0.08em] text-[#561c24]">
                          {product.category}
                        </span>
                        <span className="font-mono text-[#6d2932]">{product.sku}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#c7b7a3]/60 pt-2.5">
                    {product.isDigital ? (
                      <span className="rounded-full bg-[#6d2932]/12 px-2.5 py-1 text-[10px] font-semibold text-[#561c24]">
                        Unlimited Stock
                      </span>
                    ) : (
                      <div className="inline-flex items-center gap-1 rounded-full border border-[#c7b7a3] bg-[#E8d8c4] p-0.5">
                        <button
                          type="button"
                          onClick={() => adjustProductStock(product.id, -1)}
                          aria-label={`Decrease stock for ${product.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-[#561c24] hover:bg-[#c7b7a3]/50"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span
                          className={`min-w-[28px] text-center font-mono text-xs font-bold ${
                            isLow ? 'text-[#3d1218]' : 'text-[#561c24]'
                          }`}
                        >
                          {product.stock}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustProductStock(product.id, 1)}
                          aria-label={`Increase stock for ${product.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-[#561c24] hover:bg-[#c7b7a3]/50"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    )}

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(product)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#561c24]/30 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#561c24] transition hover:bg-[#561c24] hover:text-[#E8d8c4]"
                      >
                        <Edit3 className="h-3 w-3" /> Edit
                      </button>

                      {confirmDeleteId === product.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              deleteProduct(product.id);
                              setConfirmDeleteId(null);
                            }}
                            className="rounded-full bg-[#3d1218] px-2.5 py-1.5 text-[10px] font-semibold uppercase text-[#E8d8c4]"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-full border border-[#c7b7a3] px-2 py-1.5 text-[10px] text-[#561c24]"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(product.id)}
                          aria-label={`Delete ${product.name}`}
                          className="rounded-full border border-[#c7b7a3] p-1.5 text-[#6d2932] transition hover:border-[#3d1218] hover:bg-[#3d1218] hover:text-[#E8d8c4]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Product Table */}
          <div className="hidden md:block overflow-hidden rounded-3xl border border-[#c7b7a3] bg-[#f3e8d8]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead className="border-b border-[#c7b7a3] bg-[#E8d8c4]/75 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6d2932]">
                <tr>
                  <th className="py-3.5 pl-5 pr-3">Product</th>
                  <th className="py-3.5 px-3">SKU</th>
                  <th className="py-3.5 px-3">Category</th>
                  <th className="py-3.5 px-3">Lead Time</th>
                  <th className="py-3.5 px-3">Stock</th>
                  <th className="py-3.5 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#c7b7a3]/55">
                {filteredProducts.map((product) => {
                  const isLow = !product.isDigital && product.stock <= 15;
                  return (
                    <tr
                      key={product.id}
                      className="transition hover:bg-[#E8d8c4]/35"
                    >
                      <td className="py-3.5 pl-5 pr-3">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#c7b7a3]">
                            <ProductArtwork artwork={product.artwork} alt={product.name} />
                          </div>
                          <div className="min-w-0 max-w-[260px]">
                            <div className="flex items-center gap-2">
                              <p className="font-display text-base font-semibold text-[#561c24] truncate">
                                {product.name}
                              </p>
                              {product.badge && (
                                <span className="shrink-0 rounded-full bg-[#561c24] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-[#E8d8c4]">
                                  {product.badge}
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-[#6d2932] truncate">
                              {product.subtitle}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 font-mono text-[11px] text-[#561c24]">
                        {product.sku}
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="rounded-full bg-[#E8d8c4] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#561c24]">
                          {product.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-[#6d2932] max-w-[170px] truncate">
                        {product.leadTime}
                      </td>
                      <td className="py-3.5 px-3">
                        {product.isDigital ? (
                          <span className="rounded-full bg-[#6d2932]/12 px-2.5 py-1 text-[10px] font-semibold text-[#561c24]">
                            Unlimited
                          </span>
                        ) : (
                          <div className="inline-flex items-center gap-1 rounded-full border border-[#c7b7a3] bg-[#E8d8c4] p-0.5">
                            <button
                              type="button"
                              onClick={() => adjustProductStock(product.id, -1)}
                              aria-label={`Decrease stock for ${product.name}`}
                              className="flex h-6 w-6 items-center justify-center rounded-full text-[#561c24] hover:bg-[#c7b7a3]/50"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span
                              className={`min-w-[28px] text-center font-mono text-[11px] font-bold ${
                                isLow ? 'text-[#3d1218]' : 'text-[#561c24]'
                              }`}
                            >
                              {product.stock}
                            </span>
                            <button
                              type="button"
                              onClick={() => adjustProductStock(product.id, 1)}
                              aria-label={`Increase stock for ${product.name}`}
                              className="flex h-6 w-6 items-center justify-center rounded-full text-[#561c24] hover:bg-[#c7b7a3]/50"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 pl-3 pr-5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            className="inline-flex items-center gap-1 rounded-full border border-[#561c24]/30 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#561c24] transition hover:bg-[#561c24] hover:text-[#E8d8c4]"
                          >
                            <Edit3 className="h-3 w-3" /> Edit
                          </button>

                          {confirmDeleteId === product.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  deleteProduct(product.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="rounded-full bg-[#3d1218] px-2.5 py-1.5 text-[10px] font-semibold uppercase text-[#E8d8c4]"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="rounded-full border border-[#c7b7a3] px-2 py-1.5 text-[10px] text-[#561c24]"
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(product.id)}
                              aria-label={`Delete ${product.name}`}
                              className="rounded-full border border-[#c7b7a3] p-1.5 text-[#6d2932] transition hover:border-[#3d1218] hover:bg-[#3d1218] hover:text-[#E8d8c4]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        </>
      )}

      {/* Add / Edit Product Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label={editingProduct ? 'Edit Product' : 'Add Product'}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="absolute inset-0 bg-[#3d1218]/75 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              className="relative z-10 w-full max-w-2xl max-h-[92dvh] overflow-y-auto rounded-3xl border border-[#c7b7a3] bg-[#E8d8c4] text-[#561c24] shadow-2xl"
            >
              <div className="flex items-center justify-between bg-[#561c24] px-5 py-4 sm:px-6 sm:py-5 text-[#E8d8c4]">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#c7b7a3]">
                    Catalog Editor
                  </p>
                  <h2 className="font-display text-3xl font-semibold">
                    {editingProduct ? `Edit ${editingProduct.name}` : 'Add New Product'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close editor"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#c7b7a3]/40 text-[#E8d8c4] hover:bg-[#6d2932]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
                {formError && (
                  <p className="rounded-xl bg-[#561c24] px-4 py-2.5 text-xs text-[#E8d8c4]">
                    {formError}
                  </p>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField label="Product Name" required>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="e.g., Pressed Floral Bookmark"
                      className={inputBaseClasses(false)}
                    />
                  </FormField>

                  <FormField label="SKU Code" required>
                    <input
                      type="text"
                      value={form.sku}
                      onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
                      placeholder="e.g., HB-RS-13"
                      className={`${inputBaseClasses(false)} font-mono uppercase`}
                    />
                  </FormField>
                </div>

                <FormField label="Short Subtitle" required>
                  <input
                    type="text"
                    value={form.subtitle}
                    onChange={(e) => setForm((f) => ({ ...f, subtitle: e.target.value }))}
                    placeholder="Concise one-line summary shown on product cards"
                    className={inputBaseClasses(false)}
                  />
                </FormField>

                <div className="grid gap-4 sm:grid-cols-3">
                  <FormField label="Category" required>
                    <select
                      value={form.category}
                      onChange={(e) =>
                        handleCategoryChange(e.target.value as CategorySlug)
                      }
                      className={inputBaseClasses(false)}
                    >
                      <option value="handmade">Handmade</option>
                      <option value="digital">Digital</option>
                      <option value="resin">Resin</option>
                      <option value="lippan">Lippan Design</option>
                    </select>
                  </FormField>

                  <FormField label="Badge (Optional)">
                    <input
                      type="text"
                      value={form.badge}
                      onChange={(e) => setForm((f) => ({ ...f, badge: e.target.value }))}
                      placeholder="Popular / Custom / New"
                      className={inputBaseClasses(false)}
                    />
                  </FormField>

                  <FormField label="Stock Qty" required>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={form.stock}
                      onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
                      className={`${inputBaseClasses(false)} font-mono`}
                    />
                  </FormField>
                </div>

                {/* Artwork Picker + Live Preview */}
                <div className="grid gap-4 sm:grid-cols-[120px_1fr] items-center rounded-2xl border border-[#c7b7a3] bg-[#f3e8d8] p-4">
                  <div className="h-[104px] w-[104px] overflow-hidden rounded-xl border border-[#c7b7a3] mx-auto">
                    <ProductArtwork artwork={form.artwork} alt={form.name || 'Preview'} />
                  </div>
                  <div className="space-y-3">
                    <FormField label="Artwork Illustration">
                      <select
                        value={form.artwork}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, artwork: e.target.value as ArtworkKey }))
                        }
                        className={inputBaseClasses(false)}
                      >
                        {ARTWORK_BY_CATEGORY[form.category].map((art) => (
                          <option key={art} value={art}>
                            {formatArtworkLabel(art)}
                          </option>
                        ))}
                      </select>
                    </FormField>
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-[#561c24] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.isDigital}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, isDigital: e.target.checked }))
                        }
                        className="h-4 w-4 accent-[#561c24]"
                      />
                      Digital delivery item (no shipping fee or physical stock limit)
                    </label>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField label="Lead Time">
                    <input
                      type="text"
                      value={form.leadTime}
                      onChange={(e) => setForm((f) => ({ ...f, leadTime: e.target.value }))}
                      placeholder="Dispatches in 3–5 business days"
                      className={inputBaseClasses(false)}
                    />
                  </FormField>

                  <FormField label="Dimensions / Format">
                    <input
                      type="text"
                      value={form.dimensionsOrFormat}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, dimensionsOrFormat: e.target.value }))
                      }
                      placeholder="e.g., A5 Hardbound · 160 pages"
                      className={inputBaseClasses(false)}
                    />
                  </FormField>
                </div>

                <FormField label="Full Description" required>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, description: e.target.value }))
                    }
                    placeholder="Describe craftsmanship, materials, and customization possibilities..."
                    className={inputBaseClasses(false)}
                  />
                </FormField>

                <FormField
                  label="Highlight Bullets"
                  hint="One feature per line — shown in the product quick-view modal."
                >
                  <textarea
                    rows={3}
                    value={form.detailsText}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, detailsText: e.target.value }))
                    }
                    placeholder={'Custom name & color theme\nGift-ready protective packaging'}
                    className={inputBaseClasses(false)}
                  />
                </FormField>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-full bg-[#561c24] px-6 py-3 text-xs font-semibold tracking-[0.14em] uppercase text-[#E8d8c4] hover:bg-[#6d2932]"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {editingProduct ? 'Save Changes' : 'Add to Catalog'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-full border border-[#561c24]/40 px-5 py-3 text-xs font-semibold tracking-[0.12em] uppercase text-[#561c24]"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
