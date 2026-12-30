import { Order, StudioSettings } from '../types';

export const COMPLETED_STREAK_STATUSES = ['Delivered', 'Completed'] as const;
const CLOSED_UNFULFILLED_STATUSES = ['Rejected', 'Declined'] as const;

export interface UserOrderStreak {
  enabled: boolean;
  target: number;
  /** Total completed orders of any type (physical Delivered + digital Completed). */
  totalCompletedOrders: number;
  /** Completed orders counting toward reward cycles (excludes orders that redeemed free shipping). */
  qualifyingCompletedOrders: number;
  /** Total free-shipping rewards already redeemed or currently reserved on active orders. */
  redeemedOrReservedCount: number;
  /** Number of free-shipping rewards currently available to use. */
  availableRewards: number;
  /** Whether the user's next eligible physical order gets free shipping. */
  rewardUnlocked: boolean;
  /** Progress stamps within the current cycle (0..target). */
  cycleProgress: number;
  /** Orders remaining until the next free-shipping reward unlocks. */
  remainingForReward: number;
  /** Active (in-progress) order that already has the free-shipping reward reserved. */
  reservedOrderId: string | null;
}

export function isStreakCompletedOrder(order: Order): boolean {
  return (COMPLETED_STREAK_STATUSES as readonly string[]).includes(order.status);
}

export function isUnfulfilledOrder(order: Order): boolean {
  return (CLOSED_UNFULFILLED_STATUSES as readonly string[]).includes(order.status);
}

export function isOrderRewardApplied(order: Order): boolean {
  return Boolean(order.freeShippingRewardApplied || order.quote?.freeShippingRewardApplied);
}

export function getUserOrderStreak(
  orders: Order[],
  userId: string | null | undefined,
  settings: Pick<StudioSettings, 'streakEnabled' | 'streakTargetOrders'>,
  options?: { email?: string; excludeOrderId?: string }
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
      availableRewards: 0,
      rewardUnlocked: false,
      cycleProgress: 0,
      remainingForReward: target,
      reservedOrderId: null,
    };
  }

  const normalizedEmail = options?.email?.trim().toLowerCase();
  const userOrders = orders.filter((o) => {
    if (options?.excludeOrderId && o.id === options.excludeOrderId) return false;
    if (o.userId === userId) return true;
    if (normalizedEmail && o.contactEmail.toLowerCase() === normalizedEmail) return true;
    return false;
  });

  const totalCompletedOrders = userOrders.filter(isStreakCompletedOrder).length;
  const qualifyingCompletedOrders = userOrders.filter(
    (o) => isStreakCompletedOrder(o) && !isOrderRewardApplied(o)
  ).length;

  const rewardOrders = userOrders.filter(
    (o) => isOrderRewardApplied(o) && !isUnfulfilledOrder(o)
  );
  const redeemedOrReservedCount = rewardOrders.length;
  const reservedOrder = rewardOrders.find((o) => !isStreakCompletedOrder(o)) ?? null;

  const earnedRewards = Math.floor(qualifyingCompletedOrders / target);
  const availableRewards = Math.max(0, earnedRewards - redeemedOrReservedCount);
  const rewardUnlocked = enabled && availableRewards > 0;

  const cycleProgress = rewardUnlocked ? target : qualifyingCompletedOrders % target;
  const remainingForReward = rewardUnlocked ? 0 : target - cycleProgress;

  return {
    enabled,
    target,
    totalCompletedOrders,
    qualifyingCompletedOrders,
    redeemedOrReservedCount,
    availableRewards,
    rewardUnlocked,
    cycleProgress,
    remainingForReward,
    reservedOrderId: reservedOrder?.id ?? null,
  };
}
