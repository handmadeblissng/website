import { Order, SpinReward, StudioSettings } from '../types';

export const COMPLETED_STREAK_STATUSES = ['Delivered', 'Completed'] as const;
const CLOSED_UNFULFILLED_STATUSES = ['Rejected', 'Declined'] as const;

export interface SpinWheelSegment {
  discountPercent: number;
  label: string;
  sublabel?: string;
  bg: string;
  text: string;
  isJackpot?: boolean;
}

/**
 * 8 balanced wedges arranged so low and high prizes alternate around the wheel,
 * spanning random discounts from 5% to 50%.
 */
export const SPIN_WHEEL_SEGMENTS: SpinWheelSegment[] = [
  { discountPercent: 5, label: '5%', sublabel: 'OFF', bg: '#f3e8d8', text: '#561c24' },
  { discountPercent: 25, label: '25%', sublabel: 'OFF', bg: '#561c24', text: '#E8d8c4' },
  { discountPercent: 10, label: '10%', sublabel: 'OFF', bg: '#d4b483', text: '#3d1218' },
  { discountPercent: 40, label: '40%', sublabel: 'OFF', bg: '#6d2932', text: '#f3e8d8' },
  { discountPercent: 15, label: '15%', sublabel: 'OFF', bg: '#f3e8d8', text: '#561c24' },
  { discountPercent: 30, label: '30%', sublabel: 'OFF', bg: '#561c24', text: '#E8d8c4' },
  { discountPercent: 20, label: '20%', sublabel: 'OFF', bg: '#d4b483', text: '#3d1218' },
  {
    discountPercent: 50,
    label: '50%',
    sublabel: 'JACKPOT',
    bg: '#3d1218',
    text: '#f5d99b',
    isJackpot: true,
  },
];

export function pickRandomWheelSegment(): { index: number; discountPercent: number } {
  const index = Math.floor(Math.random() * SPIN_WHEEL_SEGMENTS.length);
  return { index, discountPercent: SPIN_WHEEL_SEGMENTS[index].discountPercent };
}

export function calculateDiscountAmount(itemsPrice: number, discountPercent: number): number {
  const safePrice = Math.max(0, itemsPrice);
  const safePct = Math.max(0, Math.min(50, discountPercent));
  return Math.round((safePrice * safePct) / 100);
}

export interface UserOrderStreak {
  enabled: boolean;
  target: number;
  /** Total completed orders of any type (physical Delivered + digital Completed). */
  totalCompletedOrders: number;
  /** Completed orders counting toward reward cycles (excludes orders that redeemed a reward). */
  qualifyingCompletedOrders: number;
  /** Total rewards already spun/claimed or legacy free-shipping orders redeemed/reserved. */
  redeemedOrReservedCount: number;
  /** Number of unspun Lucky Spin turns currently unlocked. */
  availableSpins: number;
  /** Whether the user can spin the Lucky Wheel right now. */
  canSpin: boolean;
  /** Unused discount won from the wheel, ready to auto-apply on the next order. */
  activeReward: SpinReward | null;
  /** Discount reward currently reserved on an active (in-progress) order. */
  reservedReward: SpinReward | null;
  /** Whether the user has either a spin ready to play or a won discount ready to use. */
  rewardUnlocked: boolean;
  /** Progress stamps within the current cycle (0..target). */
  cycleProgress: number;
  /** Orders remaining until the next Lucky Spin unlocks. */
  remainingForReward: number;
  /** Active (in-progress) order that already has a reward reserved. */
  reservedOrderId: string | null;
  /** Discount percentage reserved on the active order, if any. */
  reservedDiscountPercent: number | null;
  /** All spin rewards belonging to this user (newest first). */
  spinHistory: SpinReward[];
}

export function isStreakCompletedOrder(order: Order): boolean {
  return (COMPLETED_STREAK_STATUSES as readonly string[]).includes(order.status);
}

export function isUnfulfilledOrder(order: Order): boolean {
  return (CLOSED_UNFULFILLED_STATUSES as readonly string[]).includes(order.status);
}

export function isLegacyFreeShipOrder(order: Order): boolean {
  return Boolean(order.freeShippingRewardApplied || order.quote?.freeShippingRewardApplied);
}

export function getOrderDiscountPercent(order: Order): number {
  return order.discountPercent ?? order.quote?.discountPercent ?? 0;
}

export function isOrderSpinDiscountApplied(order: Order): boolean {
  return Boolean(order.spinRewardId || order.quote?.spinRewardId || getOrderDiscountPercent(order) > 0);
}

export function isOrderRewardApplied(order: Order): boolean {
  return isOrderSpinDiscountApplied(order) || isLegacyFreeShipOrder(order);
}

export function getUserOrderStreak(
  orders: Order[],
  userId: string | null | undefined,
  settings: Pick<StudioSettings, 'streakEnabled' | 'streakTargetOrders'>,
  options?: { email?: string; excludeOrderId?: string; spinRewards?: SpinReward[] }
): UserOrderStreak {
  const enabled = settings.streakEnabled !== false;
  const target = Math.max(1, Math.round(settings.streakTargetOrders || 5));

  if (!userId) {
    return {
      enabled,
      target,
      totalCompletedOrders: 0,
      qualifyingCompletedOrders: 0,
      redeemedOrReservedCount: 0,
      availableSpins: 0,
      canSpin: false,
      activeReward: null,
      reservedReward: null,
      rewardUnlocked: false,
      cycleProgress: 0,
      remainingForReward: target,
      reservedOrderId: null,
      reservedDiscountPercent: null,
      spinHistory: [],
    };
  }

  const normalizedEmail = options?.email?.trim().toLowerCase();
  const userOrders = orders.filter((o) => {
    if (options?.excludeOrderId && o.id === options.excludeOrderId) return false;
    if (o.userId === userId) return true;
    if (normalizedEmail && o.contactEmail.toLowerCase() === normalizedEmail) return true;
    return false;
  });

  const userSpins = (options?.spinRewards ?? [])
    .filter((r) => r.userId === userId)
    .sort((a, b) => new Date(b.wonAt).getTime() - new Date(a.wonAt).getTime());

  const totalCompletedOrders = userOrders.filter(isStreakCompletedOrder).length;
  const qualifyingCompletedOrders = userOrders.filter(
    (o) => isStreakCompletedOrder(o) && !isOrderRewardApplied(o)
  ).length;

  // Count legacy free-shipping orders that didn't use a spin reward
  const legacyRewardOrders = userOrders.filter(
    (o) => isLegacyFreeShipOrder(o) && !isOrderSpinDiscountApplied(o) && !isUnfulfilledOrder(o)
  );
  const legacyCount = legacyRewardOrders.length;

  // Active reserved spin order (in progress, not delivered/completed/rejected/declined)
  const reservedOrder =
    userOrders.find((o) => isOrderRewardApplied(o) && !isUnfulfilledOrder(o) && !isStreakCompletedOrder(o)) ??
    null;

  // Determine available (won, not yet reserved/redeemed) spin reward.
  // Also safeguard in case an order referencing a spin reward was rejected/declined/excluded.
  const activeReward =
    userSpins.find((r) => {
      if (r.status === 'available') return true;
      if (r.status === 'reserved' && r.orderId) {
        const linked = orders.find((o) => o.id === r.orderId);
        if (!linked || isUnfulfilledOrder(linked)) return true;
      }
      return false;
    }) ?? null;

  const reservedReward =
    userSpins.find((r) => {
      if (r.status !== 'reserved' || !r.orderId) return false;
      const linked = userOrders.find((o) => o.id === r.orderId);
      return Boolean(linked && !isUnfulfilledOrder(linked) && !isStreakCompletedOrder(linked));
    }) ?? null;

  const earnedSpins = Math.floor(qualifyingCompletedOrders / target);
  const redeemedOrReservedCount = userSpins.length + legacyCount;
  const availableSpins = Math.max(0, earnedSpins - redeemedOrReservedCount);
  const canSpin = enabled && availableSpins > 0 && !activeReward;
  const rewardUnlocked = enabled && (canSpin || Boolean(activeReward));

  const hasPendingCycleReward = rewardUnlocked || Boolean(reservedOrder);
  const cycleProgress = hasPendingCycleReward ? target : qualifyingCompletedOrders % target;
  const remainingForReward = hasPendingCycleReward ? 0 : target - cycleProgress;

  const reservedDiscountPercent = reservedOrder
    ? getOrderDiscountPercent(reservedOrder) || reservedReward?.discountPercent || null
    : reservedReward?.discountPercent ?? null;

  return {
    enabled,
    target,
    totalCompletedOrders,
    qualifyingCompletedOrders,
    redeemedOrReservedCount,
    availableSpins,
    canSpin,
    activeReward: enabled ? activeReward : null,
    reservedReward: enabled ? reservedReward : null,
    rewardUnlocked,
    cycleProgress,
    remainingForReward,
    reservedOrderId: reservedOrder?.id ?? reservedReward?.orderId ?? null,
    reservedDiscountPercent,
    spinHistory: userSpins,
  };
}
