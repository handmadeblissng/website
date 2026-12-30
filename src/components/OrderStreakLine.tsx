import React from 'react';
import { motion } from 'framer-motion';
import { Check, Flame, Gift, Sparkles } from 'lucide-react';
import { UserOrderStreak } from '../utils/streak';

interface OrderStreakLineProps {
  streak: UserOrderStreak;
  variant?: 'dark' | 'light';
  className?: string;
  onOpenWheel?: () => void;
}

export const OrderStreakLine: React.FC<OrderStreakLineProps> = ({
  streak,
  variant = 'dark',
  className = '',
  onOpenWheel,
}) => {
  if (!streak.enabled) return null;

  const isDark = variant === 'dark';
  const totalSteps = streak.target + 1; // e.g., 5 orders + Lucky Spin node
  const hasRewardHighlight =
    streak.canSpin || Boolean(streak.activeReward) || Boolean(streak.reservedOrderId);
  const filledSteps = hasRewardHighlight ? streak.target : streak.cycleProgress;
  // Bar stretches from center of node 1 to center of node totalSteps
  const progressPercent =
    totalSteps > 1
      ? Math.min(100, ((hasRewardHighlight ? totalSteps - 1 : filledSteps) / (totalSteps - 1)) * 100)
      : 100;

  const headingText = streak.reservedOrderId
    ? streak.reservedDiscountPercent
      ? `${streak.reservedDiscountPercent}% OFF Applied!`
      : 'Reward Reserved!'
    : streak.activeReward
    ? `${streak.activeReward.discountPercent}% OFF Won!`
    : streak.canSpin
    ? 'Lucky Spin Unlocked!'
    : `${streak.cycleProgress} of ${streak.target} Orders Completed`;

  const badgeText = streak.reservedOrderId
    ? 'Reserved'
    : streak.activeReward
    ? `${streak.activeReward.discountPercent}% OFF`
    : streak.canSpin
    ? 'Spin Ready'
    : `${streak.cycleProgress}/${streak.target}`;

  const statusText = streak.reservedOrderId
    ? streak.reservedDiscountPercent
      ? `Your Lucky Spin ${streak.reservedDiscountPercent}% discount is reserved on order ${streak.reservedOrderId}.`
      : `Your streak reward is reserved on order ${streak.reservedOrderId}.`
    : streak.activeReward
    ? `You won ${streak.activeReward.discountPercent}% OFF! It will automatically apply to your next order quote (any order type).`
    : streak.canSpin
    ? `You completed ${streak.target} orders! Spin the Luck Wheel now to reveal a random 5%–50% discount.`
    : streak.remainingForReward === 1
    ? `1 more completed order to unlock a Lucky Spin (win 5%–50% OFF your next order)!`
    : `${streak.remainingForReward} more completed order${streak.remainingForReward === 1 ? '' : 's'} to unlock a Lucky Spin (5%–50% OFF)!`;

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
              hasRewardHighlight
                ? isDark
                  ? 'bg-[#f5d99b] text-[#3d1218]'
                  : 'bg-[#561c24] text-[#f5d99b]'
                : isDark
                ? 'bg-[#561c24]/70 text-[#E8d8c4] border border-[#c7b7a3]/35'
                : 'bg-[#E8d8c4] text-[#6d2932] border border-[#c7b7a3]'
            }`}
          >
            {hasRewardHighlight ? (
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
              Lucky Spin Streak &bull; 5%–50% OFF
            </p>
            <p className="font-display text-lg sm:text-xl font-semibold leading-tight">
              {headingText}
            </p>
          </div>
        </div>

        <span
          className={`shrink-0 rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.1em] ${
            hasRewardHighlight
              ? isDark
                ? 'bg-[#f5d99b] text-[#3d1218]'
                : 'bg-[#561c24] text-[#f5d99b]'
              : isDark
              ? 'bg-[#561c24]/65 text-[#E8d8c4] border border-[#c7b7a3]/30'
              : 'bg-[#E8d8c4] text-[#561c24] border border-[#c7b7a3]'
          }`}
        >
          {badgeText}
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

          {/* Reward Node (Lucky Spin Wheel — 5% to 50% OFF) */}
          <div className="relative z-10 flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenWheel}
              disabled={!onOpenWheel}
              className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition ${
                hasRewardHighlight
                  ? isDark
                    ? 'border-[#f5d99b] bg-[#f5d99b] text-[#3d1218] shadow-md ring-4 ring-[#f5d99b]/30'
                    : 'border-[#561c24] bg-[#561c24] text-[#f5d99b] shadow-md ring-4 ring-[#561c24]/20'
                  : isDark
                  ? 'border-dashed border-[#f5d99b]/70 bg-[#561c24] text-[#f5d99b]'
                  : 'border-dashed border-[#6d2932]/65 bg-[#E8d8c4] text-[#561c24]'
              } ${onOpenWheel ? 'cursor-pointer hover:scale-110' : 'cursor-default'}`}
              title={`After ${streak.target} orders: Lucky Spin (5%–50% OFF)`}
            >
              <Sparkles className="h-4 w-4" />
            </button>
            <span
              className={`text-[9px] font-bold uppercase tracking-[0.05em] whitespace-nowrap ${
                hasRewardHighlight
                  ? isDark
                    ? 'text-[#f5d99b]'
                    : 'text-[#561c24]'
                  : isDark
                  ? 'text-[#c7b7a3]'
                  : 'text-[#6d2932]'
              }`}
            >
              Luck Spin
            </span>
          </div>
        </div>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
        <p
          className={`flex-1 min-w-[200px] text-xs leading-relaxed ${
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

        {onOpenWheel && (
          <button
            type="button"
            onClick={onOpenWheel}
            className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] transition ${
              streak.canSpin
                ? 'bg-[#f5d99b] text-[#3d1218] shadow-md hover:bg-[#f3e8d8] wax-seal-pulse'
                : isDark
                ? 'border border-[#c7b7a3]/40 bg-[#561c24]/60 text-[#E8d8c4] hover:border-[#f5d99b] hover:text-[#f5d99b]'
                : 'border border-[#561c24]/40 bg-[#E8d8c4] text-[#561c24] hover:bg-[#561c24] hover:text-[#E8d8c4]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {streak.canSpin ? 'Spin Now' : 'Preview Wheel'}
          </button>
        )}
      </div>
    </div>
  );
};
