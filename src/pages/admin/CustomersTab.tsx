import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Flame,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  ShoppingBag,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatPrice } from '../../data/products';
import { getUserOrderStreak } from '../../utils/streak';
import { CONFIRMED_STATUSES, STATUS_BADGE } from './shared';

interface CustomersTabProps {
  onJumpToOrder: (orderId: string) => void;
}

export const CustomersTab: React.FC<CustomersTabProps> = ({ onJumpToOrder }) => {
  const { users, allOrders, settings, spinRewards, openAdminChat } = useStore();
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const enriched = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users
      .map((u) => {
        const orders = allOrders.filter(
          (o) =>
            o.userId === u.id ||
            o.contactEmail.toLowerCase() === u.email.toLowerCase()
        );
        const totalSpent = orders
          .filter((o) => CONFIRMED_STATUSES.includes(o.status) && o.quote)
          .reduce((sum, o) => sum + (o.quote?.total ?? 0), 0);
        const activeCount = orders.filter((o) =>
          ['Pending Review', 'Quoted', 'Confirmed', 'Processing', 'Shipped'].includes(
            o.status
          )
        ).length;
        const streak = getUserOrderStreak(allOrders, u.id, settings, {
          email: u.email,
          spinRewards,
        });
        return { user: u, orders, totalSpent, activeCount, streak };
      })
      .filter(({ user }) => {
        if (!q) return true;
        return (
          user.fullName.toLowerCase().includes(q) ||
          user.email.toLowerCase().includes(q) ||
          user.phone.toLowerCase().includes(q) ||
          (user.savedAddress?.city.toLowerCase().includes(q) ?? false)
        );
      })
      .sort((a, b) => b.totalSpent - a.totalSpent || b.orders.length - a.orders.length);
  }, [users, allOrders, settings, spinRewards, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-3xl border border-[#c7b7a3] bg-[#f3e8d8] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs text-[#6d2932]">
          <strong className="text-[#561c24]">{users.length}</strong> registered customer
          account{users.length === 1 ? '' : 's'}
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6d2932]/65" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, phone, city..."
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

      {enriched.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#c7b7a3] bg-[#f3e8d8] px-6 py-16 text-center">
          <Users className="mx-auto h-10 w-10 text-[#6d2932]/60" />
          <h3 className="mt-4 font-display text-3xl font-semibold">
            No customers found
          </h3>
          <p className="mt-2 text-sm text-[#6d2932]">
            When visitors create accounts or you load sample studio data, they will appear
            here with full order history.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {enriched.map(({ user, orders, totalSpent, activeCount, streak }) => {
            const isOpen = expandedId === user.id;
            return (
              <div
                key={user.id}
                className="overflow-hidden rounded-3xl border border-[#c7b7a3] bg-[#f3e8d8]"
              >
                <div className="flex flex-col gap-4 p-4 sm:p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#561c24] font-display text-xl font-semibold text-[#E8d8c4]">
                      {user.fullName.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 space-y-0.5 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-display text-xl font-semibold text-[#561c24] leading-tight">
                          {user.fullName}
                        </p>
                        {user.id.startsWith('sample_user_') && (
                          <span className="rounded-full border border-[#6d2932]/25 bg-[#E8d8c4] px-2 py-0.5 text-[9px] font-mono uppercase tracking-[0.12em] text-[#6d2932]">
                            Demo
                          </span>
                        )}
                        {streak.enabled && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-mono font-bold uppercase tracking-[0.08em] ${
                              streak.canSpin || streak.activeReward || streak.reservedOrderId
                                ? 'bg-[#561c24] text-[#f5d99b]'
                                : 'bg-[#6d2932]/12 text-[#561c24]'
                            }`}
                          >
                            {streak.reservedOrderId ? (
                              <>
                                <Sparkles className="h-2.5 w-2.5" />
                                {streak.reservedDiscountPercent
                                  ? `${streak.reservedDiscountPercent}% OFF Reserved`
                                  : 'Reward Reserved'}
                              </>
                            ) : streak.activeReward ? (
                              <>
                                <Sparkles className="h-2.5 w-2.5" />
                                {streak.activeReward.discountPercent}% OFF Ready
                              </>
                            ) : streak.canSpin ? (
                              <>
                                <Sparkles className="h-2.5 w-2.5" />
                                Spin Ready!
                              </>
                            ) : (
                              <>
                                <Flame className="h-2.5 w-2.5" />
                                Streak {streak.cycleProgress}/{streak.target}
                              </>
                            )}
                          </span>
                        )}
                      </div>
                      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[#6d2932]">
                        <span className="inline-flex items-center gap-1 break-all sm:break-normal">
                          <Mail className="h-3 w-3 shrink-0" /> {user.email}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3 w-3" /> {user.phone}
                        </span>
                      </p>
                      <p className="text-[11px] text-[#6d2932]/80">
                        Joined{' '}
                        {new Date(user.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                        {user.savedAddress ? ` • ${user.savedAddress.city}, ${user.savedAddress.state}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 sm:justify-end">
                    <div className="grid grid-cols-3 gap-4 text-center sm:text-right text-xs">
                      <div>
                        <p className="font-mono text-sm font-bold text-[#561c24]">
                          {orders.length}
                        </p>
                        <p className="text-[10px] uppercase tracking-[0.1em] text-[#6d2932]">
                          Orders
                        </p>
                      </div>
                      <div>
                        <p className="font-mono text-sm font-bold text-[#561c24]">
                          {activeCount}
                        </p>
                        <p className="text-[10px] uppercase tracking-[0.1em] text-[#6d2932]">
                          Active
                        </p>
                      </div>
                      <div>
                        <p className="font-mono text-sm font-bold text-[#561c24]">
                          {formatPrice(totalSpent)}
                        </p>
                        <p className="text-[10px] uppercase tracking-[0.1em] text-[#6d2932]">
                          Spent
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openAdminChat(user.id)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#561c24] px-3.5 py-2 text-[11px] font-semibold text-[#E8d8c4] transition hover:bg-[#6d2932]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Chat
                    </button>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : user.id)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#c7b7a3] bg-[#E8d8c4] px-3.5 py-2 text-[11px] font-semibold text-[#561c24] hover:border-[#561c24]"
                    >
                      History
                      {isOpen ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="border-t border-[#c7b7a3]/70 bg-[#E8d8c4]/45 p-5 space-y-4">
                    {user.savedAddress && (
                      <div className="flex items-start gap-2 rounded-2xl border border-[#c7b7a3] bg-[#f3e8d8] p-3.5 text-xs text-[#561c24]">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6d2932]" />
                        <span>
                          <strong>Saved Address:</strong> {user.savedAddress.addressLine1}
                          {user.savedAddress.addressLine2
                            ? `, ${user.savedAddress.addressLine2}`
                            : ''}
                          , {user.savedAddress.city}, {user.savedAddress.state} –{' '}
                          {user.savedAddress.postalCode}, {user.savedAddress.country}
                        </span>
                      </div>
                    )}

                    {orders.length === 0 ? (
                      <p className="flex items-center gap-2 text-xs text-[#6d2932]">
                        <ShoppingBag className="h-4 w-4 opacity-60" />
                        No orders placed yet.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {orders.map((order) => (
                          <div
                            key={order.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#c7b7a3] bg-[#f3e8d8] px-4 py-3 text-xs"
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono font-bold text-[#561c24]">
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
                              <p className="mt-0.5 text-[#6d2932] truncate max-w-md">
                                {order.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
                              </p>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="font-mono font-semibold text-[#561c24]">
                                {order.quote ? formatPrice(order.quote.total) : 'Unquoted'}
                              </span>
                              <button
                                type="button"
                                onClick={() => onJumpToOrder(order.id)}
                                className="rounded-full bg-[#561c24] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#E8d8c4] hover:bg-[#6d2932]"
                              >
                                View Order
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
