import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Gift,
  IndianRupee,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquareText,
  PackageCheck,
  Phone,
  Search,
  Send,
  Sparkles,
  Tag,
  Trash2,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { CategorySlug, Order, OrderStatus } from '../../types';
import { formatPrice } from '../../data/products';
import { ADVANCE_PERCENT, getPaymentBreakdown } from '../../utils/payment';
import {
  calculateDiscountAmount,
  getOrderDiscountPercent,
  getUserOrderStreak,
  isLegacyFreeShipOrder,
} from '../../utils/streak';
import { ProductArtwork } from '../../components/ProductArtwork';
import {
  BlossomRatingIcon,
  FloralCornerSprig,
  WaxSeal,
} from '../../components/FloralEnvelopeArt';
import { FormField, inputBaseClasses } from '../../components/ui/FormField';
import { ALL_ORDER_STATUSES, STATUS_BADGE, downloadFile } from './shared';

type OrderFilter =
  | 'all'
  | 'Pending Review'
  | 'Quoted'
  | 'active'
  | 'completed'
  | 'closed';

type OrderSort = 'newest' | 'oldest' | 'highest';

interface OrdersTabProps {
  focusOrderId?: string | null;
  onClearFocusOrder?: () => void;
}

export const OrdersTab: React.FC<OrdersTabProps> = ({
  focusOrderId,
  onClearFocusOrder,
}) => {
  const {
    allOrders,
    settings,
    spinRewards,
    quoteOrder,
    rejectOrder,
    updateOrderStatus,
    deleteOrder,
    openAdminChat,
  } = useStore();

  const [filter, setFilter] = useState<OrderFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategorySlug | 'all'>('all');
  const [sortBy, setSortBy] = useState<OrderSort>('newest');
  const [search, setSearch] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [activeAction, setActiveAction] = useState<{
    orderId: string;
    mode: 'quote' | 'reject';
  } | null>(null);

  // Quote form state
  const [itemsPrice, setItemsPrice] = useState('');
  const [shippingFee, setShippingFee] = useState('0');
  const [quoteDiscountPercent, setQuoteDiscountPercent] = useState(0);
  const [quoteSpinRewardId, setQuoteSpinRewardId] = useState<string | undefined>(undefined);
  const [applyFreeShipReward, setApplyFreeShipReward] = useState(false);
  const [estimatedDelivery, setEstimatedDelivery] = useState('');
  const [adminNote, setAdminNote] = useState('');
  const [quoteError, setQuoteError] = useState<string | null>(null);

  // Reject form state
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejectError, setRejectError] = useState<string | null>(null);

  // Jump straight to a specific order when routed from Overview / Customers
  useEffect(() => {
    if (!focusOrderId) return;
    setFilter('all');
    setCategoryFilter('all');
    setSearch(focusOrderId);
    const target = allOrders.find((o) => o.id === focusOrderId);
    if (target && target.status === 'Pending Review') {
      openQuoteForm(target);
    }
    onClearFocusOrder?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusOrderId]);

  const counts = useMemo(
    () => ({
      pending: allOrders.filter((o) => o.status === 'Pending Review').length,
      quoted: allOrders.filter((o) => o.status === 'Quoted').length,
      active: allOrders.filter((o) =>
        ['Confirmed', 'Processing', 'Shipped'].includes(o.status)
      ).length,
      completed: allOrders.filter((o) => ['Delivered', 'Completed'].includes(o.status))
        .length,
      closed: allOrders.filter((o) => ['Rejected', 'Declined'].includes(o.status)).length,
    }),
    [allOrders]
  );

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = allOrders.filter((o) => {
      if (filter === 'Pending Review' && o.status !== 'Pending Review') return false;
      if (filter === 'Quoted' && o.status !== 'Quoted') return false;
      if (
        filter === 'active' &&
        !['Confirmed', 'Processing', 'Shipped'].includes(o.status)
      )
        return false;
      if (filter === 'completed' && !['Delivered', 'Completed'].includes(o.status))
        return false;
      if (filter === 'closed' && !['Rejected', 'Declined'].includes(o.status))
        return false;

      if (
        categoryFilter !== 'all' &&
        !o.items.some((i) => i.category === categoryFilter)
      ) {
        return false;
      }

      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.contactEmail.toLowerCase().includes(q) ||
        o.contactPhone.toLowerCase().includes(q) ||
        o.orderDescription.toLowerCase().includes(q) ||
        o.items.some((i) => i.name.toLowerCase().includes(q))
      );
    });

    if (sortBy === 'oldest') {
      return [...list].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
    }
    if (sortBy === 'highest') {
      return [...list].sort((a, b) => (b.quote?.total ?? 0) - (a.quote?.total ?? 0));
    }
    return list;
  }, [allOrders, filter, categoryFilter, search, sortBy]);

  const openQuoteForm = (order: Order) => {
    const streak = getUserOrderStreak(allOrders, order.userId, settings, {
      email: order.contactEmail,
      excludeOrderId: order.id,
      spinRewards,
    });
    const orderDiscountPct = getOrderDiscountPercent(order);
    const attachedSpinId = order.spinRewardId ?? order.quote?.spinRewardId;
    const effectiveDiscountPct =
      orderDiscountPct > 0
        ? orderDiscountPct
        : streak.activeReward?.discountPercent ?? 0;
    const effectiveSpinId =
      orderDiscountPct > 0 ? attachedSpinId : streak.activeReward?.id;
    const legacyFreeShip = isLegacyFreeShipOrder(order);

    setActiveAction({ orderId: order.id, mode: 'quote' });
    setItemsPrice(order.quote ? String(order.quote.itemsPrice) : '');
    setQuoteDiscountPercent(effectiveDiscountPct);
    setQuoteSpinRewardId(effectiveSpinId);
    setApplyFreeShipReward(legacyFreeShip);
    setShippingFee(
      legacyFreeShip
        ? '0'
        : order.quote
        ? String(order.quote.shippingFee)
        : order.hasPhysicalItems
        ? String(settings.defaultShippingFee)
        : '0'
    );
    setEstimatedDelivery(
      order.quote?.estimatedDelivery ??
        (order.hasPhysicalItems ? settings.physicalLeadTime : settings.digitalLeadTime)
    );
    setAdminNote(order.quote?.adminNote ?? '');
    setQuoteError(null);
  };

  const openRejectForm = (order: Order) => {
    setActiveAction({ orderId: order.id, mode: 'reject' });
    setRejectionReason(order.rejectionReason ?? '');
    setRejectError(null);
  };

  const handleSendQuote = (e: React.FormEvent, order: Order) => {
    e.preventDefault();
    const base = Number(itemsPrice);
    const ship = applyFreeShipReward
      ? 0
      : Number(shippingFee === '' ? 0 : shippingFee);
    if (!Number.isFinite(base) || base <= 0) {
      setQuoteError('Please enter a valid order price greater than ₹0.');
      return;
    }
    if (!Number.isFinite(ship) || ship < 0) {
      setQuoteError('Shipping fee must be ₹0 or greater.');
      return;
    }
    if (!estimatedDelivery.trim()) {
      setQuoteError('Please specify an estimated delivery or completion timeline.');
      return;
    }
    const roundedBase = Math.round(base);
    const roundedDiscount =
      quoteDiscountPercent > 0
        ? calculateDiscountAmount(roundedBase, quoteDiscountPercent)
        : 0;
    quoteOrder(order.id, {
      itemsPrice: roundedBase,
      shippingFee: Math.round(ship),
      discountPercent: quoteDiscountPercent > 0 ? quoteDiscountPercent : undefined,
      discountAmount: roundedDiscount > 0 ? roundedDiscount : undefined,
      spinRewardId: quoteDiscountPercent > 0 ? quoteSpinRewardId : undefined,
      adminNote,
      estimatedDelivery,
      freeShippingRewardApplied: applyFreeShipReward || undefined,
      waivedShippingFee: applyFreeShipReward ? settings.defaultShippingFee : undefined,
    });
    setActiveAction(null);
    setQuoteError(null);
  };

  const handleConfirmReject = (e: React.FormEvent, order: Order) => {
    e.preventDefault();
    if (rejectionReason.trim().length < 5) {
      setRejectError('Please provide a brief reason so the customer understands.');
      return;
    }
    rejectOrder(order.id, rejectionReason);
    setActiveAction(null);
    setRejectError(null);
  };

  const handleExportCsv = () => {
    const header = [
      'Order ID',
      'Status',
      'Customer',
      'Email',
      'Phone',
      'Type',
      'Items',
      'Discount (%)',
      'Discount Amount (INR)',
      'Quoted Total (INR)',
      '50% Advance (INR)',
      'Remaining Balance (INR)',
      'Advance UTR Number',
      'Balance Paid',
      'Balance UTR Number',
      'Created At',
    ];
    const rows = filteredOrders.map((o) => {
      const breakdown = o.quote ? getPaymentBreakdown(o.quote.total) : null;
      return [
        o.id,
        o.status,
        o.customerName,
        o.contactEmail,
        o.contactPhone,
        o.hasPhysicalItems ? 'Physical' : 'Digital',
        o.items.map((i) => `${i.name} x${i.quantity}`).join('; '),
        getOrderDiscountPercent(o) > 0 ? String(getOrderDiscountPercent(o)) : '',
        o.quote?.discountAmount ? String(o.quote.discountAmount) : '',
        o.quote ? String(o.quote.total) : '',
        o.quote ? String(o.advanceAmount ?? breakdown?.advanceAmount ?? '') : '',
        o.quote ? String(o.remainingAmount ?? breakdown?.remainingAmount ?? '') : '',
        o.utrNumber ?? '',
        o.balancePaid ? 'Yes' : 'No',
        o.balanceUtrNumber ?? '',
        new Date(o.createdAt).toISOString(),
      ];
    });
    const csv = [header, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    downloadFile(
      `handmade-bliss-orders-${new Date().toISOString().slice(0, 10)}.csv`,
      csv,
      'text/csv;charset=utf-8;'
    );
  };

  return (
    <div className="space-y-6">
      {/* Controls Bar */}
      <div className="space-y-4 rounded-3xl border border-[#c7b7a3] bg-[#f3e8d8] p-3.5 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3">
          <div className="-mx-1 px-1 flex flex-nowrap sm:flex-wrap gap-2 overflow-x-auto sm:overflow-visible no-scrollbar pb-0.5">
            {(
              [
                { id: 'all', label: `All (${allOrders.length})` },
                { id: 'Pending Review', label: `Pending (${counts.pending})` },
                { id: 'Quoted', label: `Quoted (${counts.quoted})` },
                { id: 'active', label: `Active (${counts.active})` },
                { id: 'completed', label: `Completed (${counts.completed})` },
                { id: 'closed', label: `Closed (${counts.closed})` },
              ] as { id: OrderFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-[11px] font-semibold tracking-[0.08em] uppercase transition ${
                  filter === tab.id
                    ? 'bg-[#561c24] text-[#E8d8c4]'
                    : 'bg-[#E8d8c4] text-[#561c24] hover:bg-[#c7b7a3]/60'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={filteredOrders.length === 0}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#561c24]/35 px-4 py-2 text-[11px] font-semibold tracking-[0.1em] uppercase text-[#561c24] transition hover:bg-[#561c24] hover:text-[#E8d8c4] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6d2932]/65" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order ID, customer, email, phone, item..."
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

          <div className="flex flex-wrap gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as CategorySlug | 'all')}
              aria-label="Filter by category"
              className="rounded-full border border-[#c7b7a3] bg-[#E8d8c4]/80 px-4 py-2 text-xs font-medium text-[#561c24] outline-none focus:border-[#561c24]"
            >
              <option value="all">All Categories</option>
              <option value="handmade">Handmade</option>
              <option value="digital">Digital</option>
              <option value="resin">Resin</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as OrderSort)}
              aria-label="Sort orders"
              className="rounded-full border border-[#c7b7a3] bg-[#E8d8c4]/80 px-4 py-2 text-xs font-medium text-[#561c24] outline-none focus:border-[#561c24]"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="highest">Highest Quote</option>
            </select>
          </div>
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#c7b7a3] bg-[#f3e8d8] px-6 py-16 text-center">
          <PackageCheck className="mx-auto h-10 w-10 text-[#6d2932]/60" />
          <h2 className="mt-4 font-display text-3xl font-semibold">
            No matching orders found
          </h2>
          <p className="mt-2 text-sm text-[#6d2932]">
            Adjust your filters or wait for new custom order requests from the storefront.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredOrders.map((order) => {
            const isQuoting =
              activeAction?.orderId === order.id && activeAction.mode === 'quote';
            const isRejecting =
              activeAction?.orderId === order.id && activeAction.mode === 'reject';
            const liveBase = Number(itemsPrice) || 0;
            const liveDiscountAmount =
              quoteDiscountPercent > 0
                ? calculateDiscountAmount(liveBase, quoteDiscountPercent)
                : 0;
            const liveTotal =
              Math.max(0, liveBase - liveDiscountAmount) +
              (applyFreeShipReward ? 0 : Number(shippingFee) || 0);
            const orderDiscountPct = getOrderDiscountPercent(order);

            return (
              <motion.article
                key={order.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="overflow-hidden rounded-3xl border border-[#c7b7a3] bg-[#f3e8d8] shadow-sm"
              >
                {/* Top Bar */}
                <div className="flex flex-col gap-3 border-b border-[#c7b7a3]/70 bg-[#E8d8c4]/55 p-4 sm:p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-[#561c24]">
                        {order.id}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] ${
                          STATUS_BADGE[order.status]
                        }`}
                      >
                        {order.status}
                      </span>
                      {order.isSample && (
                        <span className="rounded-full border border-[#6d2932]/25 bg-[#E8d8c4] px-2 py-0.5 text-[9px] font-mono uppercase tracking-[0.12em] text-[#6d2932]">
                          Demo
                        </span>
                      )}
                      {order.giftWrap && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#6d2932]/12 px-2.5 py-0.5 text-[10px] font-semibold text-[#561c24]">
                          <Gift className="h-3 w-3" /> Gift Wrap
                        </span>
                      )}
                      {orderDiscountPct > 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#561c24] px-2.5 py-0.5 text-[10px] font-semibold text-[#f5d99b]">
                          <Sparkles className="h-3 w-3" /> {orderDiscountPct}% OFF (Spin)
                        </span>
                      ) : isLegacyFreeShipOrder(order) ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#561c24] px-2.5 py-0.5 text-[10px] font-semibold text-[#E8d8c4]">
                          <Truck className="h-3 w-3" /> Free Ship (Legacy)
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs text-[#6d2932]">
                      Submitted{' '}
                      {new Date(order.createdAt).toLocaleString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}{' '}
                      &bull; {order.hasPhysicalItems ? 'Physical Order' : 'Digital Only'}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    {order.quote ? (
                      <div className="text-right">
                        <p className="text-[10px] uppercase tracking-[0.14em] text-[#6d2932]">
                          Quoted Total
                        </p>
                        <p className="text-xl font-bold text-[#561c24]">
                          {formatPrice(order.quote.total)}
                        </p>
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#c7b7a3]/50 px-3 py-1 text-[11px] font-semibold text-[#561c24]">
                        <Clock className="h-3.5 w-3.5" /> No Price Set
                      </span>
                    )}
                  </div>
                </div>

                {/* Body */}
                <div className="p-4 sm:p-6 space-y-5">
                  <div className="grid gap-4 md:grid-cols-2 text-xs">
                    <div className="rounded-2xl border border-[#c7b7a3]/80 bg-[#E8d8c4]/45 p-4 space-y-1.5">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6d2932]">
                        Customer
                      </p>
                      <p className="text-sm font-semibold text-[#561c24]">
                        {order.customerName}
                      </p>
                      <p className="flex items-center gap-1.5 text-[#561c24]">
                        <Mail className="h-3.5 w-3.5 text-[#6d2932]" />
                        {order.contactEmail}
                      </p>
                      <p className="flex items-center gap-1.5 text-[#561c24]">
                        <Phone className="h-3.5 w-3.5 text-[#6d2932]" />
                        {order.contactPhone}
                      </p>
                      {order.preferredDeadline && (
                        <p className="flex items-center gap-1.5 font-medium text-[#6d2932] pt-1">
                          <Calendar className="h-3.5 w-3.5" />
                          Needed by:{' '}
                          {new Date(order.preferredDeadline).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>
                      )}
                    </div>

                    <div className="rounded-2xl border border-[#c7b7a3]/80 bg-[#E8d8c4]/45 p-4 space-y-1.5">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6d2932]">
                        {order.shippingAddress ? 'Delivery Address' : 'Digital Fulfillment'}
                      </p>
                      {order.shippingAddress ? (
                        <p className="flex items-start gap-1.5 text-[#561c24] leading-relaxed">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6d2932]" />
                          <span>
                            {order.shippingAddress.addressLine1}
                            {order.shippingAddress.addressLine2
                              ? `, ${order.shippingAddress.addressLine2}`
                              : ''}
                            <br />
                            {order.shippingAddress.city}, {order.shippingAddress.state} –{' '}
                            {order.shippingAddress.postalCode},{' '}
                            {order.shippingAddress.country}
                          </span>
                        </p>
                      ) : (
                        <p className="text-[#561c24]">
                          Digital files to be delivered to {order.contactEmail}.
                        </p>
                      )}
                      {order.paymentLabel && (
                        <p className="pt-1.5 font-semibold text-[#561c24]">
                          Advance Payment: {order.paymentLabel}
                        </p>
                      )}
                      {order.utrNumber && (
                        <p className="inline-flex items-center gap-1.5 rounded-full bg-[#561c24] px-2.5 py-1 font-mono text-[10px] font-bold text-[#E8d8c4]">
                          Advance UTR: {order.utrNumber}
                        </p>
                      )}
                      {order.quote &&
                        (order.status === 'Confirmed' ||
                          order.status === 'Processing' ||
                          order.status === 'Shipped' ||
                          order.status === 'Delivered' ||
                          order.status === 'Completed') && (
                          <p
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] ${
                              order.balancePaid
                                ? 'bg-[#561c24]/15 text-[#561c24] border border-[#561c24]/30'
                                : 'bg-[#843741] text-[#E8d8c4]'
                            }`}
                          >
                            {order.balancePaid
                              ? `Balance Paid${order.balanceUtrNumber ? ` · UTR: ${order.balanceUtrNumber}` : ''}`
                              : `Balance Pending (Before ${order.hasPhysicalItems ? 'Shipping' : 'Delivery'})`}
                          </p>
                        )}
                    </div>
                  </div>

                  {/* Description */}
                  <div className="rounded-2xl border border-[#6d2932]/30 bg-[#561c24]/[0.05] p-4">
                    <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#6d2932]">
                      <MessageSquareText className="h-3.5 w-3.5" />
                      Customer&rsquo;s Order Description
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-[#561c24] whitespace-pre-line">
                      {order.orderDescription}
                    </p>
                  </div>

                  {/* Items */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    {order.items.map((item) => (
                      <div
                        key={item.productId}
                        className="flex gap-3 rounded-2xl border border-[#c7b7a3] bg-[#E8d8c4]/40 p-3"
                      >
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#c7b7a3]">
                          <ProductArtwork artwork={item.artwork} alt={item.name} />
                        </div>
                        <div className="min-w-0 flex-1 text-xs">
                          <p className="font-display text-base font-semibold leading-tight truncate">
                            {item.name}
                          </p>
                          <p className="text-[#6d2932]">
                            Qty {item.quantity} &bull; {item.category}
                          </p>
                          {item.customDescription ? (
                            <p className="mt-1 italic text-[#561c24]">
                              &ldquo;{item.customDescription}&rdquo;
                            </p>
                          ) : (
                            <p className="mt-1 text-[#6d2932]/65">No extra item note.</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Existing Quote */}
                  {order.quote && !isQuoting && (() => {
                    const breakdown = getPaymentBreakdown(order.quote.total);
                    const advance = order.advanceAmount ?? breakdown.advanceAmount;
                    const balance = order.remainingAmount ?? breakdown.remainingAmount;
                    return (
                    <div className="rounded-2xl border border-[#561c24]/25 bg-[#E8d8c4] p-4 text-xs">
                      <p className="font-bold uppercase tracking-[0.12em] text-[#6d2932]">
                        Sent Quote Breakdown
                      </p>
                      <p className="mt-1 text-[#561c24]">
                        Items: <strong>{formatPrice(order.quote.itemsPrice)}</strong>
                        {order.quote.discountPercent && order.quote.discountPercent > 0 ? (
                          <>
                            {' '}
                            −{' '}
                            <strong className="text-[#6d2932]">
                              {formatPrice(order.quote.discountAmount ?? 0)} (Lucky Spin{' '}
                              {order.quote.discountPercent}% OFF)
                            </strong>
                          </>
                        ) : null}{' '}
                        + Shipping:{' '}
                        {order.quote.freeShippingRewardApplied ? (
                          <strong>
                            {order.quote.waivedShippingFee ? (
                              <span className="mr-1 line-through opacity-55 font-normal">
                                {formatPrice(order.quote.waivedShippingFee)}
                              </span>
                            ) : null}
                            FREE (Legacy Reward)
                          </strong>
                        ) : (
                          <strong>{formatPrice(order.quote.shippingFee)}</strong>
                        )}{' '}
                        = <strong>{formatPrice(order.quote.total)}</strong> &bull;{' '}
                        {order.quote.estimatedDelivery}
                      </p>
                      <p className="mt-1 text-[#561c24]">
                        {ADVANCE_PERCENT}% Advance to Start:{' '}
                        <strong>{formatPrice(advance)}</strong>
                        {order.utrNumber && (
                          <span className="ml-2 inline-flex rounded-full bg-[#561c24] px-2 py-0.5 font-mono text-[10px] font-bold text-[#E8d8c4]">
                            Adv UTR: {order.utrNumber}
                          </span>
                        )}
                      </p>
                      <p className="mt-1 text-[#561c24]">
                        Remaining {100 - ADVANCE_PERCENT}% Balance:{' '}
                        <strong>{formatPrice(balance)}</strong>{' '}
                        <span className={order.balancePaid ? 'font-semibold text-[#561c24]' : 'font-semibold text-[#843741]'}>
                          ({order.balancePaid ? 'Paid' : `Due before ${order.hasPhysicalItems ? 'shipping' : 'delivery'}`})
                        </span>
                        {order.balanceUtrNumber && (
                          <span className="ml-2 inline-flex rounded-full bg-[#561c24] px-2 py-0.5 font-mono text-[10px] font-bold text-[#E8d8c4]">
                            Bal UTR: {order.balanceUtrNumber}
                          </span>
                        )}
                      </p>
                      {order.quote.adminNote && (
                        <p className="mt-1 italic text-[#6d2932]">
                          Note: &ldquo;{order.quote.adminNote}&rdquo;
                        </p>
                      )}
                    </div>
                    );
                  })()}

                  {order.rejectionReason && (
                    <div className="rounded-2xl border border-[#3d1218]/30 bg-[#3d1218]/10 p-4 text-xs text-[#3d1218]">
                      <strong>Rejection Reason:</strong> {order.rejectionReason}
                    </div>
                  )}
                  {order.customerNote && (
                    <div className="rounded-2xl border border-[#c7b7a3] bg-[#E8d8c4]/70 p-4 text-xs text-[#561c24]">
                      <strong>Customer Note:</strong> {order.customerNote}
                    </div>
                  )}

                  {order.review && (
                    <div className="relative overflow-hidden rounded-2xl border border-[#e0c7c3] bg-gradient-to-r from-[#fff8f0] via-[#fdf1ef] to-[#fff8f0] p-4">
                      <FloralCornerSprig
                        flipX
                        className="pointer-events-none absolute -top-5 -right-5 h-24 w-24 opacity-40"
                      />
                      <div className="relative z-10 flex items-start gap-3.5">
                        <WaxSeal
                          stamp={order.review.stampChoice}
                          size="sm"
                          className="shrink-0"
                        />
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-script text-2xl leading-none text-[#561c24]">
                              Customer Love Note
                            </span>
                            <div
                              className="flex items-center gap-0.5"
                              aria-label={`${order.review.rating} out of 5 blossoms`}
                            >
                              {[1, 2, 3, 4, 5].map((i) => (
                                <BlossomRatingIcon
                                  key={i}
                                  filled={i <= order.review!.rating}
                                  className="h-4.5 w-4.5"
                                />
                              ))}
                            </div>
                            {order.review.moodTag && (
                              <span className="rounded-full border border-[#e3c2c8] bg-white/80 px-2.5 py-0.5 text-[10px] font-medium text-[#6d2932]">
                                ✿ {order.review.moodTag}
                              </span>
                            )}
                          </div>
                          <p className="font-display text-base italic text-[#561c24]">
                            &ldquo;{order.review.message}&rdquo;
                          </p>
                          <p className="text-[10px] font-mono uppercase tracking-[0.08em] text-[#8a5b5f]">
                            Sealed{' '}
                            {new Date(order.review.submittedAt).toLocaleDateString(
                              'en-IN',
                              { day: 'numeric', month: 'short', year: 'numeric' }
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Actions Row */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#c7b7a3]/60">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {(order.status === 'Pending Review' ||
                        order.status === 'Quoted') && (
                        <>
                          <button
                            type="button"
                            onClick={() => openQuoteForm(order)}
                            className="inline-flex items-center gap-2 rounded-full bg-[#561c24] px-5 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase text-[#E8d8c4] transition hover:bg-[#6d2932]"
                          >
                            <Tag className="h-3.5 w-3.5" />
                            {order.status === 'Quoted'
                              ? 'Revise Price Quote'
                              : 'Accept & Quote Price'}
                          </button>

                          <button
                            type="button"
                            onClick={() => openRejectForm(order)}
                            className="inline-flex items-center gap-2 rounded-full border border-[#561c24]/40 px-5 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase text-[#561c24] transition hover:bg-[#3d1218] hover:text-[#E8d8c4]"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Reject Order
                          </button>
                        </>
                      )}

                      {order.status === 'Confirmed' && (
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(order.id, 'Processing')}
                          className="inline-flex items-center gap-2 rounded-full bg-[#561c24] px-5 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase text-[#E8d8c4] hover:bg-[#6d2932]"
                        >
                          <Clock className="h-3.5 w-3.5" />{' '}
                          {order.utrNumber ? 'Verify UTR & Start Processing' : 'Start Processing'}
                        </button>
                      )}

                      {order.status === 'Processing' && order.hasPhysicalItems && (
                        <button
                          type="button"
                          disabled={!order.balancePaid}
                          title={
                            !order.balancePaid
                              ? 'Remaining 50% balance must be paid before shipping'
                              : undefined
                          }
                          onClick={() => updateOrderStatus(order.id, 'Shipped')}
                          className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase transition ${
                            order.balancePaid
                              ? 'bg-[#561c24] text-[#E8d8c4] hover:bg-[#6d2932]'
                              : 'cursor-not-allowed border border-[#843741]/40 bg-[#843741]/12 text-[#843741]'
                          }`}
                        >
                          <Truck className="h-3.5 w-3.5" />
                          {order.balancePaid
                            ? order.balanceUtrNumber
                              ? 'Verify Balance UTR & Ship'
                              : 'Mark Shipped'
                            : 'Awaiting 50% Balance to Ship'}
                        </button>
                      )}

                      {(order.status === 'Shipped' ||
                        (order.status === 'Processing' && !order.hasPhysicalItems)) && (
                        <button
                          type="button"
                          disabled={!order.balancePaid}
                          title={
                            !order.balancePaid
                              ? 'Remaining 50% balance must be paid before completion'
                              : undefined
                          }
                          onClick={() =>
                            updateOrderStatus(
                              order.id,
                              order.hasPhysicalItems ? 'Delivered' : 'Completed'
                            )
                          }
                          className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase transition ${
                            order.balancePaid
                              ? 'bg-[#561c24] text-[#E8d8c4] hover:bg-[#6d2932]'
                              : 'cursor-not-allowed border border-[#843741]/40 bg-[#843741]/12 text-[#843741]'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {!order.balancePaid
                            ? 'Awaiting 50% Balance'
                            : order.hasPhysicalItems
                            ? 'Mark Delivered'
                            : 'Mark Completed'}
                        </button>
                      )}
                    </div>

                    {/* Manual Status Override + Chat + Delete */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openAdminChat(order.userId, order.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#561c24]/30 bg-[#E8d8c4] px-3 py-1.5 text-[11px] font-semibold text-[#561c24] transition hover:bg-[#561c24] hover:text-[#E8d8c4]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Chat
                      </button>

                      <select
                        value={order.status}
                        onChange={(e) =>
                          updateOrderStatus(order.id, e.target.value as OrderStatus)
                        }
                        aria-label={`Change status for ${order.id}`}
                        className="rounded-full border border-[#c7b7a3] bg-[#E8d8c4] px-3 py-1.5 text-[11px] font-medium text-[#561c24] outline-none focus:border-[#561c24]"
                      >
                        {ALL_ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>

                      {confirmDeleteId === order.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              deleteOrder(order.id);
                              setConfirmDeleteId(null);
                            }}
                            className="rounded-full bg-[#3d1218] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#E8d8c4]"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-full border border-[#c7b7a3] px-2.5 py-1.5 text-[10px] font-semibold text-[#561c24]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(order.id)}
                          aria-label={`Delete order ${order.id}`}
                          className="rounded-full border border-[#c7b7a3] p-2 text-[#6d2932] transition hover:border-[#3d1218] hover:bg-[#3d1218] hover:text-[#E8d8c4]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Inline Quote Form */}
                  {isQuoting && (
                    <form
                      onSubmit={(e) => handleSendQuote(e, order)}
                      className="rounded-2xl border-2 border-[#561c24] bg-[#E8d8c4] p-5 space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-2xl font-semibold text-[#561c24]">
                          Accept Request &amp; Set Price Quote
                        </h3>
                        <button
                          type="button"
                          onClick={() => setActiveAction(null)}
                          className="rounded-full p-1 text-[#6d2932] hover:bg-[#c7b7a3]/50"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      {quoteError && (
                        <p className="rounded-xl bg-[#561c24] px-3.5 py-2 text-xs text-[#E8d8c4]">
                          {quoteError}
                        </p>
                      )}

                      {quoteDiscountPercent > 0 && (
                        <div className="flex items-center gap-2.5 rounded-2xl border border-[#d4b483]/60 bg-[#561c24] px-4 py-3 text-xs text-[#E8d8c4]">
                          <Sparkles className="h-4 w-4 shrink-0 text-[#f5d99b]" />
                          <span>
                            <strong>Lucky Spin Reward Active:</strong> This customer won{' '}
                            <strong className="text-[#f5d99b]">
                              {quoteDiscountPercent}% OFF
                            </strong>{' '}
                            — automatically deducting{' '}
                            <strong>{formatPrice(liveDiscountAmount)}</strong> from the
                            items price.
                          </span>
                        </div>
                      )}

                      {applyFreeShipReward && (
                        <div className="flex items-center gap-2.5 rounded-2xl border border-[#561c24]/30 bg-[#561c24] px-4 py-3 text-xs text-[#E8d8c4]">
                          <Truck className="h-4 w-4 shrink-0 text-[#c7b7a3]" />
                          <span>
                            <strong>Legacy Free Shipping Reward:</strong> This order was
                            placed under the previous streak reward — shipping is set to{' '}
                            <strong>₹0</strong>.
                          </span>
                        </div>
                      )}

                      <div className="grid gap-4 sm:grid-cols-3">
                        <FormField label="Order Price (₹)" required>
                          <div className="relative">
                            <IndianRupee className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6d2932]" />
                            <input
                              type="number"
                              min="1"
                              step="1"
                              value={itemsPrice}
                              onChange={(e) => {
                                setItemsPrice(e.target.value);
                                setQuoteError(null);
                              }}
                              placeholder="e.g., 1450"
                              className={`${inputBaseClasses(false)} pl-8 font-mono`}
                            />
                          </div>
                        </FormField>

                        <FormField
                          label={
                            applyFreeShipReward
                              ? 'Shipping Fee (Free — Legacy)'
                              : 'Shipping Fee (₹)'
                          }
                        >
                          <div className="relative">
                            <IndianRupee className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6d2932]" />
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={applyFreeShipReward ? '0' : shippingFee}
                              disabled={applyFreeShipReward}
                              onChange={(e) => {
                                setShippingFee(e.target.value);
                                setQuoteError(null);
                              }}
                              placeholder="0"
                              className={`${inputBaseClasses(false)} pl-8 font-mono ${
                                applyFreeShipReward ? 'opacity-65 cursor-not-allowed' : ''
                              }`}
                            />
                          </div>
                        </FormField>

                        <FormField
                          label={
                            quoteDiscountPercent > 0
                              ? `Final Total (after ${quoteDiscountPercent}% off)`
                              : 'Final Quoted Total'
                          }
                        >
                          <div className="flex h-[46px] items-center justify-between rounded-xl border border-[#561c24]/40 bg-[#561c24] px-4 font-mono text-base font-bold text-[#E8d8c4]">
                            <span>{formatPrice(liveTotal)}</span>
                            <span className="text-[10px] font-normal text-[#c7b7a3]">
                              {quoteDiscountPercent > 0
                                ? `-${formatPrice(liveDiscountAmount)} • `
                                : ''}
                              {ADVANCE_PERCENT}% adv:{' '}
                              {formatPrice(getPaymentBreakdown(liveTotal).advanceAmount)}
                            </span>
                          </div>
                        </FormField>
                      </div>

                      <FormField label="Estimated Delivery / Timeline" required>
                        <input
                          type="text"
                          value={estimatedDelivery}
                          onChange={(e) => {
                            setEstimatedDelivery(e.target.value);
                            setQuoteError(null);
                          }}
                          placeholder="e.g., Dispatches in 5–6 days after confirmation"
                          className={inputBaseClasses(false)}
                        />
                      </FormField>

                      <FormField label="Message / Price Breakdown for Customer">
                        <textarea
                          rows={2}
                          value={adminNote}
                          onChange={(e) => setAdminNote(e.target.value)}
                          placeholder="Explain what is included in this quote, customization options, or any notes..."
                          className={inputBaseClasses(false)}
                        />
                      </FormField>

                      <div className="flex flex-wrap gap-3">
                        <button
                          type="submit"
                          className="inline-flex items-center gap-2 rounded-full bg-[#561c24] px-6 py-3 text-xs font-semibold tracking-[0.14em] uppercase text-[#E8d8c4] hover:bg-[#6d2932]"
                        >
                          <Send className="h-3.5 w-3.5" />
                          Send Quote ({formatPrice(liveTotal)}) &amp; Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveAction(null)}
                          className="rounded-full border border-[#561c24]/40 px-5 py-3 text-xs font-semibold tracking-[0.12em] uppercase text-[#561c24]"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Inline Reject Form */}
                  {isRejecting && (
                    <form
                      onSubmit={(e) => handleConfirmReject(e, order)}
                      className="rounded-2xl border-2 border-[#3d1218] bg-[#E8d8c4] p-5 space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-2xl font-semibold text-[#3d1218]">
                          Reject Order Request
                        </h3>
                        <button
                          type="button"
                          onClick={() => setActiveAction(null)}
                          className="rounded-full p-1 text-[#6d2932] hover:bg-[#c7b7a3]/50"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      {rejectError && (
                        <p className="rounded-xl bg-[#3d1218] px-3.5 py-2 text-xs text-[#E8d8c4]">
                          {rejectError}
                        </p>
                      )}

                      <FormField label="Reason for Rejecting Request" required>
                        <textarea
                          rows={2}
                          value={rejectionReason}
                          onChange={(e) => {
                            setRejectionReason(e.target.value);
                            setRejectError(null);
                          }}
                          placeholder="Example: Requested delivery date is too soon, or specific materials are currently out of stock."
                          className={inputBaseClasses(false)}
                        />
                      </FormField>

                      <div className="flex flex-wrap gap-3">
                        <button
                          type="submit"
                          className="inline-flex items-center gap-2 rounded-full bg-[#3d1218] px-6 py-3 text-xs font-semibold tracking-[0.14em] uppercase text-[#E8d8c4] hover:bg-[#561c24]"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Confirm Rejection
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveAction(null)}
                          className="rounded-full border border-[#561c24]/40 px-5 py-3 text-xs font-semibold tracking-[0.12em] uppercase text-[#561c24]"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
};
