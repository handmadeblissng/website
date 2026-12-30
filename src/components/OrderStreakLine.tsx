import React from 'react';
import { motion } from 'framer-motion';
import { Check, Flame, Gift, Truck } from 'lucide-react';
import { UserOrderStreak } from '../utils/streak';

interface OrderStreakLineProps {
  streak: UserOrderStreak;
  variant?: 'dark' | 'light';
  className?: string;
}

function formatOrdinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

export const OrderStreakLine: React.FC<OrderStreakLineProps> = ({
  streak,
  variant = 'dark',
  className = '',
}) => {
  if (!streak.enabled) return null;

  const isDark = variant === 'dark';
  const totalSteps = streak.target + 1; // e.g., 5 orders + 6th free shipping reward node
  const filledSteps = streak.rewardUnlocked || streak.reservedOrderId
    ? streak.target
    : streak.cycleProgress;
  // Bar stretches from center of node 1 to center of node totalSteps
  const progressPercent =
    totalSteps > 1
      ? Math.min(100, ((streak.rewardUnlocked || streak.reservedOrderId ? totalSteps - 1 : filledSteps) / (totalSteps - 1)) * 100)
      : 100;

  const rewardHighlighted = streak.rewardUnlocked || Boolean(streak.reservedOrderId);

  const statusText = streak.reservedOrderId
    ? `Free shipping is reserved on order ${streak.reservedOrderId} — shipping is on us!`
    : streak.rewardUnlocked
    ? `Unlocked! Your ${formatOrdinal(streak.target + 1)} order ships on us (saved if your next order is digital).`
    : streak.remainingForReward === 1
    ? `1 more completed order to unlock free shipping on your next physical order!`
    : `${streak.remainingForReward} more completed order${streak.remainingForReward === 1 ? '' : 's'} to unlock free shipping on your ${formatOrdinal(streak.target + 1)} order.`;

  return (
    <div
      className={`rounded-2xl border p-4 sm:p-5 ${
        isDark
          ? 'border-[#c7b7a3]/30 bg-[#6d2932]/50 text-[#E8d8c4]'
          : 'border-[#c7b7a3] bg-[#f3e8d8] text-[#561c24]'
      } ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
              rewardHighlighted
                ? isDark
                  ? 'bg-[#E8d8c4] text-[#561c24]'
                  : 'bg-[#561c24] text-[#E8d8c4]'
                : isDark
                ? 'bg-[#561c24]/70 text-[#E8d8c4] border border-[#c7b7a3]/35'
                : 'bg-[#E8d8c4] text-[#6d2932] border border-[#c7b7a3]'
            }`}
          >
            {rewardHighlighted ? (
              <Gift className="h-4 w-4" />
            ) : (
              <Flame className="h-4 w-4" />
            )}
          </span>
          <div className="min-w-0">
            <p
              className={`text-[10px] font-semibold uppercase tracking-[0.16em] ${
                isDark ? 'text-[#c7b7a3]' : 'text-[#6d2932]'
              }`}
            >
              Order Streak Reward &bull; Any Order Type
            </p>
            <p className="font-display text-lg sm:text-xl font-semibold leading-tight">
              {streak.reservedOrderId
                ? 'Free Shipping Applied!'
                : streak.rewardUnlocked
                ? 'Free Shipping Unlocked!'
                : `${streak.cycleProgress} of ${streak.target} Orders Completed`}
            </p>
          </div>
        </div>

        <span
          className={`shrink-0 rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.1em] ${
            rewardHighlighted
              ? isDark
                ? 'bg-[#E8d8c4] text-[#561c24]'
                : 'bg-[#561c24] text-[#E8d8c4]'
              : isDark
              ? 'bg-[#561c24]/65 text-[#E8d8c4] border border-[#c7b7a3]/30'
              : 'bg-[#E8d8c4] text-[#561c24] border border-[#c7b7a3]'
          }`}
        >
          {streak.reservedOrderId
            ? 'Reserved'
            : streak.rewardUnlocked
            ? 'Ready to Use'
            : `${streak.cycleProgress}/${streak.target}`}
        </span>
      </div>

      {/* Horizontal Streak Line */}
      <div className="mt-5 px-1 sm:px-2 overflow-x-auto no-scrollbar">
        <div
          className={`relative flex items-start justify-between ${
            totalSteps > 7 ? 'min-w-max gap-4' : ''
          }`}
        >
          {/* Base connector line */}
          <div
            aria-hidden="true"
            className={`absolute left-4 right-4 top-4 h-1 -translate-y-1/2 rounded-full ${
              isDark ? 'bg-[#561c24]/80' : 'bg-[#c7b7a3]/65'
            }`}
          />
          {/* Active progress line */}
          <motion.div
            aria-hidden="true"
            initial={{ width: 0 }}
            animate={{ width: `calc((100% - 2rem) * ${progressPercent / 100})` }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className={`absolute left-4 top-4 h-1 -translate-y-1/2 rounded-full ${
              isDark ? 'bg-[#E8d8c4]' : 'bg-[#561c24]'
            }`}
          />

          {Array.from({ length: streak.target }).map((_, idx) => {
            const stepNum = idx + 1;
            const done = stepNum <= filledSteps;
            const isNext = !done && stepNum === filledSteps + 1;
            return (
              <div
                key={stepNum}
                className="relative z-10 flex flex-col items-center gap-1.5"
              >
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold transition ${
                    done
                      ? isDark
                        ? 'border-[#E8d8c4] bg-[#E8d8c4] text-[#561c24] shadow-sm'
                        : 'border-[#561c24] bg-[#561c24] text-[#E8d8c4] shadow-sm'
                      : isNext
                      ? isDark
                        ? 'border-[#E8d8c4] bg-[#6d2932] text-[#E8d8c4] ring-2 ring-[#E8d8c4]/25'
                        : 'border-[#561c24] bg-[#f3e8d8] text-[#561c24] ring-2 ring-[#561c24]/15'
                      : isDark
                      ? 'border-[#c7b7a3]/45 bg-[#561c24] text-[#c7b7a3]'
                      : 'border-[#c7b7a3] bg-[#E8d8c4] text-[#6d2932]'
                  }`}
                >
                  {done ? <Check className="h-4 w-4 stroke-[2.6]" /> : stepNum}
                </div>
                <span
                  className={`text-[9px] font-semibold uppercase tracking-[0.06em] ${
                    done
                      ? isDark
                        ? 'text-[#E8d8c4]'
                        : 'text-[#561c24]'
                      : isDark
                      ? 'text-[#c7b7a3]/80'
                      : 'text-[#6d2932]/80'
                  }`}
                >
                  #{stepNum}
                </span>
              </div>
            );
          })}

          {/* Reward Node (6th Order — Free Shipping) */}
          <div className="relative z-10 flex flex-col items-center gap-1.5">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition ${
                rewardHighlighted
                  ? isDark
                    ? 'border-[#E8d8c4] bg-[#E8d8c4] text-[#561c24] shadow-md ring-4 ring-[#E8d8c4]/25'
                    : 'border-[#561c24] bg-[#561c24] text-[#E8d8c4] shadow-md ring-4 ring-[#561c24]/20'
                  : isDark
                  ? 'border-dashed border-[#c7b7a3]/75 bg-[#561c24] text-[#E8d8c4]'
                  : 'border-dashed border-[#6d2932]/65 bg-[#E8d8c4] text-[#561c24]'
              }`}
              title={`Order #${streak.target + 1}: Free Shipping`}
            >
              <Truck className="h-4 w-4" />
            </div>
            <span
              className={`text-[9px] font-bold uppercase tracking-[0.05em] whitespace-nowrap ${
                rewardHighlighted
                  ? isDark
                    ? 'text-[#E8d8c4]'
                    : 'text-[#561c24]'
                  : isDark
                  ? 'text-[#c7b7a3]'
                  : 'text-[#6d2932]'
              }`}
            >
              Free Ship
            </span>
          </div>
        </div>
      </div>

      <p
        className={`mt-3 text-xs leading-relaxed ${
          isDark ? 'text-[#c7b7a3]' : 'text-[#6d2932]'
        }`}
      >
        {statusText}
        {streak.totalCompletedOrders > 0 && (
          <span className={isDark ? ' text-[#E8d8c4]/90' : ' text-[#561c24]/90'}>
            {' '}
            (Total completed: {streak.totalCompletedOrders})
          </span>
        )}
      </p>
    </div>
  );
};
