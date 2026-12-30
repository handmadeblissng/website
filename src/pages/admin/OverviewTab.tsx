import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Database,
  Droplets,
  Feather,
  IndianRupee,
  Layers,
  Package,
  ShoppingBag,
  Sparkles,
  Sun,
  Tag,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { AdminSection, CategorySlug, Order } from '../../types';
import { formatPrice } from '../../data/products';
import { CONFIRMED_STATUSES, STATUS_BADGE } from './shared';

interface OverviewTabProps {
  onNavigateSection: (section: AdminSection) => void;
  onJumpToOrder: (orderId: string) => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  onNavigateSection,
  onJumpToOrder,
}) => {
  const { allOrders, products, users, loadDemoData } = useStore();

  const metrics = useMemo(() => {
    const confirmed = allOrders.filter(
      (o) => CONFIRMED_STATUSES.includes(o.status) && o.quote
    );
    const revenue = confirmed.reduce((sum, o) => sum + (o.quote?.total ?? 0), 0);
    const quotedTotalCount = allOrders.filter(
      (o) => o.quote || ['Quoted', ...CONFIRMED_STATUSES, 'Declined'].includes(o.status)
    ).length;
    const conversion =
      quotedTotalCount > 0 ? Math.round((confirmed.length / quotedTotalCount) * 100) : 0;

    const pending = allOrders.filter((o) => o.status === 'Pending Review');
    const quoted = allOrders.filter((o) => o.status === 'Quoted');
    const active = allOrders.filter((o) =>
      ['Confirmed', 'Processing', 'Shipped'].includes(o.status)
    );
    const completed = allOrders.filter((o) =>
      ['Delivered', 'Completed'].includes(o.status)
    );
    const closed = allOrders.filter((o) =>
      ['Rejected', 'Declined'].includes(o.status)
    );

    const avgOrder = confirmed.length > 0 ? Math.round(revenue / confirmed.length) : 0;

    const lowStock = products.filter((p) => !p.isDigital && p.stock <= 15);

    // Revenue & order distribution by category
    const categoryStats: Record<CategorySlug, { orders: number; revenue: number; products: number }> = {
      handmade: { orders: 0, revenue: 0, products: 0 },
      digital: { orders: 0, revenue: 0, products: 0 },
      resin: { orders: 0, revenue: 0, products: 0 },
      lippan: { orders: 0, revenue: 0, products: 0 },
    };

    products.forEach((p) => {
      categoryStats[p.category].products += 1;
    });

    allOrders.forEach((o) => {
      const uniqueCats = Array.from(new Set(o.items.map((i) => i.category)));
      uniqueCats.forEach((c) => {
        categoryStats[c].orders += 1;
      });
      if (CONFIRMED_STATUSES.includes(o.status) && o.quote && uniqueCats.length > 0) {
        const share = o.quote.total / uniqueCats.length;
        uniqueCats.forEach((c) => {
          categoryStats[c].revenue += Math.round(share);
        });
      }
    });

    return {
      revenue,
      avgOrder,
      conversion,
      pending,
      quotedCount: quoted.length,
      activeCount: active.length,
      completedCount: completed.length,
      closedCount: closed.length,
      lowStock,
      categoryStats,
      confirmedCount: confirmed.length,
    };
  }, [allOrders, products]);

  const maxCatRevenue = Math.max(
    1,
    metrics.categoryStats.handmade.revenue,
    metrics.categoryStats.digital.revenue,
    metrics.categoryStats.resin.revenue,
    metrics.categoryStats.lippan.revenue
  );
  const maxCatOrders = Math.max(
    1,
    metrics.categoryStats.handmade.orders,
    metrics.categoryStats.digital.orders,
    metrics.categoryStats.resin.orders,
    metrics.categoryStats.lippan.orders
  );

  const statusRows = [
    { label: 'Pending Review', count: metrics.pending.length, tone: 'bg-[#843741]' },
    { label: 'Awaiting Confirmation', count: metrics.quotedCount, tone: 'bg-[#a89680]' },
    { label: 'Confirmed / Active', count: metrics.activeCount, tone: 'bg-[#6d2932]' },
    { label: 'Delivered / Completed', count: metrics.completedCount, tone: 'bg-[#561c24]' },
    { label: 'Rejected / Declined', count: metrics.closedCount, tone: 'bg-[#3d1218]/45' },
  ];

  return (
    <div className="space-y-6">
      {/* Empty state prompt with optional sample data loader */}
      {allOrders.length === 0 && (
        <div className="flex flex-col gap-4 rounded-3xl border border-[#c7b7a3] bg-[#561c24] p-6 text-[#E8d8c4] sm:flex-row sm:items-center sm:justify-between linen-texture linen-texture-dark">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#c7b7a3]/40 bg-[#6d2932]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-semibold">
                Your studio dashboard is ready
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#c7b7a3] max-w-xl">
                No customer requests have arrived yet. You can start adding products now or
                load sample orders and customers to explore quotes, charts, and fulfillment
                flows immediately.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={loadDemoData}
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#E8d8c4] px-5 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase text-[#561c24] transition hover:bg-[#f3e8d8]"
          >
            <Database className="h-3.5 w-3.5" /> Load Demo Data
          </button>
        </div>
      )}

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <KpiCard
          icon={IndianRupee}
          label="Confirmed Revenue"
          value={formatPrice(metrics.revenue)}
          sub={
            metrics.confirmedCount > 0
              ? `Avg. ${formatPrice(metrics.avgOrder)} across ${metrics.confirmedCount} order(s)`
              : 'Updates as quotes confirm'
          }
          highlight
        />
        <KpiCard
          icon={Clock}
          label="Pending Review"
          value={String(metrics.pending.length)}
          sub={
            metrics.pending.length > 0
              ? 'Custom briefs awaiting price quote'
              : 'All requests reviewed'
          }
          onClick={() => onNavigateSection('orders')}
        />
        <KpiCard
          icon={Package}
          label="Catalog Products"
          value={String(products.length)}
          sub={`${metrics.lowStock.length} low-stock physical item(s)`}
          onClick={() => onNavigateSection('products')}
        />
        <KpiCard
          icon={Users}
          label="Customers"
          value={String(users.length)}
          sub={`${metrics.conversion}% quote conversion rate`}
          onClick={() => onNavigateSection('customers')}
        />
      </div>

      {/* Charts & Breakdown Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Category Performance */}
        <div className="lg:col-span-7 rounded-3xl border border-[#c7b7a3] bg-[#f3e8d8] p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#6d2932]">
                Studio Breakdown
              </p>
              <h3 className="mt-1 font-display text-2xl font-semibold text-[#561c24]">
                Performance by Category
              </h3>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8d8c4] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#561c24]">
              <TrendingUp className="h-3 w-3 text-[#6d2932]" /> Live Store Metrics
            </span>
          </div>

          <div className="mt-6 space-y-5">
            {(
              [
                { slug: 'handmade' as const, label: 'Handmade Products', icon: Feather },
                { slug: 'digital' as const, label: 'Digital Services', icon: Layers },
                { slug: 'resin' as const, label: 'Resin Art', icon: Droplets },
                { slug: 'lippan' as const, label: 'Lippan Design', icon: Sun },
              ]
            ).map(({ slug, label, icon: Icon }) => {
              const stat = metrics.categoryStats[slug];
              const pct =
                metrics.revenue > 0
                  ? Math.round((stat.revenue / maxCatRevenue) * 100)
                  : Math.round((stat.orders / maxCatOrders) * 100);
              return (
                <div key={slug} className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs">
                    <span className="flex items-center gap-2 font-semibold text-[#561c24]">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#561c24] text-[#E8d8c4]">
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      {label}
                      <span className="text-[11px] font-normal text-[#6d2932]">
                        ({stat.products} items)
                      </span>
                    </span>
                    <div className="text-right">
                      <span className="font-mono font-bold text-[#561c24]">
                        {formatPrice(stat.revenue)}
                      </span>
                      <span className="ml-2 text-[11px] text-[#6d2932]">
                        {stat.orders} order{stat.orders === 1 ? '' : 's'}
                      </span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E8d8c4]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#561c24] to-[#843741] transition-all duration-500"
                      style={{ width: `${stat.revenue > 0 || stat.orders > 0 ? Math.max(8, pct) : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Order Pipeline */}
        <div className="lg:col-span-5 rounded-3xl border border-[#c7b7a3] bg-[#f3e8d8] p-4 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#6d2932]">
                Pipeline Status
              </p>
              <h3 className="mt-1 font-display text-2xl font-semibold text-[#561c24]">
                Order Funnel
              </h3>
            </div>
            <span className="font-display text-3xl font-semibold text-[#561c24]">
              {allOrders.length}
            </span>
          </div>

          <div className="mt-6 space-y-3.5">
            {statusRows.map((row) => {
              const pct =
                allOrders.length > 0 ? Math.round((row.count / allOrders.length) * 100) : 0;
              return (
                <div key={row.label} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs">
                    <span className="font-medium text-[#561c24]">{row.label}</span>
                    <span className="font-mono text-[#6d2932]">
                      <strong className="text-[#561c24]">{row.count}</strong> ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#E8d8c4]">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${row.tone}`}
                      style={{ width: `${row.count > 0 ? Math.max(6, pct) : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Urgent Action Lists */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Pending Requests Queue */}
        <div className="lg:col-span-7 rounded-3xl border border-[#c7b7a3] bg-[#f3e8d8] p-4 sm:p-6">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#c7b7a3]/60">
            <div>
              <h3 className="font-display text-2xl font-semibold text-[#561c24]">
                Recent Orders &amp; Requests
              </h3>
              <p className="text-xs text-[#6d2932]">
                Jump directly into quoting or tracking any order.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateSection('orders')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.1em] uppercase text-[#561c24] hover:text-[#6d2932]"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {allOrders.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#6d2932]">
              <ShoppingBag className="mx-auto mb-2 h-8 w-8 opacity-45" />
              No orders recorded yet.
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#c7b7a3]/50">
              {allOrders.slice(0, 5).map((order: Order) => (
                <div
                  key={order.id}
                  className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#561c24]">
                        {order.id}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] ${
                          STATUS_BADGE[order.status]
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#561c24] truncate">
                      <strong>{order.customerName}</strong> &bull;{' '}
                      {order.items.map((i) => i.name).join(', ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono text-xs font-semibold text-[#561c24]">
                      {order.quote ? formatPrice(order.quote.total) : 'Unquoted'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onJumpToOrder(order.id)}
                      className="inline-flex items-center gap-1 rounded-full bg-[#561c24] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#E8d8c4] transition hover:bg-[#6d2932]"
                    >
                      {order.status === 'Pending Review' ? (
                        <>
                          <Tag className="h-3 w-3" /> Quote
                        </>
                      ) : (
                        'Open'
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Low Stock Alert Card */}
        <div className="lg:col-span-5 rounded-3xl border border-[#c7b7a3] bg-[#f3e8d8] p-4 sm:p-6">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#c7b7a3]/60">
            <div>
              <h3 className="font-display text-2xl font-semibold text-[#561c24]">
                Inventory Alerts
              </h3>
              <p className="text-xs text-[#6d2932]">
                Physical items at 15 or fewer units left.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateSection('products')}
              className="inline-flex items-center gap-1 text-xs font-semibold tracking-[0.1em] uppercase text-[#561c24] hover:text-[#6d2932]"
            >
              Manage <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {metrics.lowStock.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#6d2932]">
              <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-[#561c24]/60" />
              All physical products are well stocked.
            </div>
          ) : (
            <div className="mt-4 space-y-2.5">
              {metrics.lowStock.slice(0, 6).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#c7b7a3]/80 bg-[#E8d8c4]/55 px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#561c24] truncate">{item.name}</p>
                    <p className="font-mono text-[10px] text-[#6d2932]">{item.sku}</p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                      item.stock <= 5
                        ? 'bg-[#3d1218] text-[#E8d8c4]'
                        : 'bg-[#6d2932]/15 text-[#561c24]'
                    }`}
                  >
                    <AlertTriangle className="h-3 w-3" /> {item.stock} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface KpiCardProps {
  icon: React.FC<{ className?: string }>;
  label: string;
  value: string;
  sub: string;
  highlight?: boolean;
  onClick?: () => void;
}

const KpiCard: React.FC<KpiCardProps> = ({
  icon: Icon,
  label,
  value,
  sub,
  highlight = false,
  onClick,
}) => {
  const TagEl = onClick ? 'button' : 'div';
  return (
    <TagEl
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`group flex flex-col justify-between rounded-2xl sm:rounded-3xl border p-4 sm:p-5 text-left transition ${
        highlight
          ? 'border-[#561c24] bg-[#561c24] text-[#E8d8c4] linen-texture linen-texture-dark'
          : 'border-[#c7b7a3] bg-[#f3e8d8] text-[#561c24] hover:border-[#561c24]/60'
      } ${onClick ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-md' : ''}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`text-[9.5px] sm:text-[10px] font-semibold tracking-[0.12em] sm:tracking-[0.16em] uppercase ${
            highlight ? 'text-[#c7b7a3]' : 'text-[#6d2932]'
          }`}
        >
          {label}
        </span>
        <span
          className={`flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl ${
            highlight ? 'bg-[#6d2932] text-[#E8d8c4]' : 'bg-[#E8d8c4] text-[#561c24]'
          }`}
        >
          <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        </span>
      </div>
      <div className="mt-3 sm:mt-4">
        <p className="font-display text-2xl min-[380px]:text-3xl sm:text-4xl font-semibold leading-none truncate">{value}</p>
        <p className={`mt-2 text-[11px] ${highlight ? 'text-[#c7b7a3]' : 'text-[#6d2932]'}`}>
          {sub}
        </p>
      </div>
    </TagEl>
  );
};
