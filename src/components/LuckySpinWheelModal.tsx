import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Gift, Sparkles, X } from 'lucide-react';
import {
  SPIN_WHEEL_SEGMENTS,
  pickRandomWheelSegment,
} from '../utils/streak';
import { SpinReward } from '../types';

interface LuckySpinWheelModalProps {
  open: boolean;
  onClose: () => void;
  canSpin: boolean;
  remainingForReward: number;
  targetOrders: number;
  activeReward: SpinReward | null;
  onSpinWin: (discountPercent: number) => SpinReward | null;
  onAfterWin?: () => void;
}

const SLICE_COUNT = SPIN_WHEEL_SEGMENTS.length;
const SLICE_ANGLE = 360 / SLICE_COUNT;
const SPIN_DURATION_MS = 4600;
const CX = 160;
const CY = 160;
const WHEEL_R = 140;

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.sin(rad),
    y: cy - r * Math.cos(rad),
  };
}

function buildSlicePath(index: number): string {
  const startAngle = index * SLICE_ANGLE;
  const endAngle = (index + 1) * SLICE_ANGLE;
  const start = polarToCartesian(CX, CY, WHEEL_R, startAngle);
  const end = polarToCartesian(CX, CY, WHEEL_R, endAngle);
  const largeArc = SLICE_ANGLE > 180 ? 1 : 0;
  return `M ${CX} ${CY} L ${start.x.toFixed(3)} ${start.y.toFixed(3)} A ${WHEEL_R} ${WHEEL_R} 0 ${largeArc} 1 ${end.x.toFixed(3)} ${end.y.toFixed(3)} Z`;
}

const CONFETTI_PIECES = Array.from({ length: 18 }).map((_, i) => {
  const angle = (i / 18) * Math.PI * 2;
  const distance = 90 + (i % 3) * 32;
  return {
    id: i,
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance - 18,
    rotate: (i % 2 === 0 ? 1 : -1) * (120 + i * 25),
    color: ['#f5d99b', '#E8d8c4', '#d4b483', '#843741', '#f2cbd3'][i % 5],
    size: i % 3 === 0 ? 9 : 6,
  };
});

export const LuckySpinWheelModal: React.FC<LuckySpinWheelModalProps> = ({
  open,
  onClose,
  canSpin,
  remainingForReward,
  targetOrders,
  activeReward,
  onSpinWin,
  onAfterWin,
}) => {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [wonDiscount, setWonDiscount] = useState<number | null>(null);
  const [tickActive, setTickActive] = useState(false);
  const spinTimerRef = useRef<number | null>(null);
  const tickTimerRef = useRef<number | null>(null);

  const slices = useMemo(
    () =>
      SPIN_WHEEL_SEGMENTS.map((seg, i) => ({
        ...seg,
        index: i,
        path: buildSlicePath(i),
        centerAngle: i * SLICE_ANGLE + SLICE_ANGLE / 2,
      })),
    []
  );

  // Decorative brass studs around the wheel rim
  const rimStuds = useMemo(
    () =>
      Array.from({ length: 24 }).map((_, i) => {
        const pt = polarToCartesian(CX, CY, 149, i * (360 / 24));
        return { id: i, x: pt.x, y: pt.y, bright: i % 2 === 0 };
      }),
    []
  );

  useEffect(() => {
    if (!open) {
      if (spinTimerRef.current) window.clearTimeout(spinTimerRef.current);
      if (tickTimerRef.current) window.clearInterval(tickTimerRef.current);
      setIsSpinning(false);
      setWonDiscount(null);
      setTickActive(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSpinning) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, isSpinning, onClose]);

  useEffect(() => {
    return () => {
      if (spinTimerRef.current) window.clearTimeout(spinTimerRef.current);
      if (tickTimerRef.current) window.clearInterval(tickTimerRef.current);
    };
  }, []);

  const handleSpin = () => {
    if (!canSpin || isSpinning) return;
    const pick = pickRandomWheelSegment();
    const sliceCenter = pick.index * SLICE_ANGLE + SLICE_ANGLE / 2;
    // Small natural jitter that always stays well inside the winning slice
    const jitter = (Math.random() - 0.5) * (SLICE_ANGLE * 0.42);
    const desiredMod = (360 - sliceCenter + jitter + 360) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const delta = (desiredMod - currentMod + 360) % 360;
    const extraSpins = 6 * 360;
    const nextRotation = rotation + extraSpins + delta;

    setWonDiscount(null);
    setIsSpinning(true);
    setRotation(nextRotation);

    // Subtle pointer wobble pulse during spin
    setTickActive(true);
    if (tickTimerRef.current) window.clearInterval(tickTimerRef.current);
    tickTimerRef.current = window.setInterval(() => {
      setTickActive((prev) => !prev);
    }, 160);

    spinTimerRef.current = window.setTimeout(() => {
      if (tickTimerRef.current) {
        window.clearInterval(tickTimerRef.current);
        tickTimerRef.current = null;
      }
      setTickActive(false);
      setIsSpinning(false);
      setWonDiscount(pick.discountPercent);
      onSpinWin(pick.discountPercent);
    }, SPIN_DURATION_MS + 60);
  };

  const displayWin = wonDiscount;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2a0c10]/80 p-4 backdrop-blur-xs overflow-y-auto"
          onClick={() => {
            if (!isSpinning) onClose();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="lucky-spin-title"
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto w-full max-w-md overflow-hidden rounded-[28px] border border-[#d4b483]/60 bg-[#561c24] text-[#E8d8c4] shadow-2xl shadow-black/50 linen-texture linen-texture-dark"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              disabled={isSpinning}
              aria-label="Close spin wheel"
              className="absolute right-4 top-4 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-[#c7b7a3]/35 bg-[#3d1218]/60 text-[#E8d8c4] transition hover:bg-[#6d2932] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative z-10 px-5 pt-7 pb-6 sm:px-7 sm:pt-8 sm:pb-7 text-center">
              <p className="inline-flex items-center gap-1.5 rounded-full border border-[#d4b483]/40 bg-[#3d1218]/65 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#f5d99b]">
                <Sparkles className="h-3 w-3" />
                Order Streak Reward
              </p>
              <h2
                id="lucky-spin-title"
                className="mt-2.5 font-display text-3xl sm:text-4xl font-semibold text-[#f3e8d8] leading-tight"
              >
                Lucky Discount Wheel
              </h2>
              <p className="mt-1 text-xs text-[#c7b7a3]">
                Spin to win a random <strong className="text-[#f5d99b]">5% to 50% OFF</strong>{' '}
                discount on your next order!
              </p>

              {/* Wheel Container */}
              <div className="relative mx-auto mt-5 flex h-[288px] w-[288px] sm:h-[316px] sm:w-[316px] items-center justify-center select-none">
                {/* Soft ambient glow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 rounded-full bg-[#d4b483]/18 blur-xl"
                />

                {/* Top Pointer Needle */}
                <motion.div
                  aria-hidden="true"
                  animate={{ rotate: isSpinning ? (tickActive ? -11 : 7) : 0 }}
                  transition={{ duration: 0.12 }}
                  className="pointer-events-none absolute -top-1 left-1/2 z-20 -translate-x-1/2 origin-top drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)]"
                >
                  <svg width="32" height="38" viewBox="0 0 32 38" fill="none">
                    <path
                      d="M16 36L3.5 9.5C1.9 6.1 4.4 2 8.2 2H23.8C27.6 2 30.1 6.1 28.5 9.5L16 36Z"
                      fill="#f5d99b"
                      stroke="#3d1218"
                      strokeWidth="2.5"
                    />
                    <circle cx="16" cy="11" r="4" fill="#561c24" />
                  </svg>
                </motion.div>

                {/* Rotating SVG Wheel */}
                <svg
                  viewBox="0 0 320 320"
                  className="h-full w-full drop-shadow-[0_14px_28px_rgba(0,0,0,0.45)]"
                  aria-label="Discount spin wheel with values from 5% to 50%"
                >
                  {/* Fixed outer ornate ring */}
                  <circle cx={CX} cy={CY} r="156" fill="#3d1218" stroke="#d4b483" strokeWidth="3" />
                  {rimStuds.map((stud) => (
                    <circle
                      key={stud.id}
                      cx={stud.x}
                      cy={stud.y}
                      r={stud.bright ? 3 : 2}
                      fill={stud.bright ? '#f5d99b' : '#c7b7a3'}
                      opacity={isSpinning ? (stud.bright !== tickActive ? 1 : 0.45) : 0.9}
                    />
                  ))}

                  {/* Rotating group */}
                  <g
                    style={{
                      transform: `rotate(${rotation}deg)`,
                      transformOrigin: `${CX}px ${CY}px`,
                      transition: isSpinning
                        ? `transform ${SPIN_DURATION_MS}ms cubic-bezier(0.12, 0.78, 0.14, 1)`
                        : 'none',
                    }}
                  >
                    <circle cx={CX} cy={CY} r={WHEEL_R + 2} fill="#3d1218" />
                    {slices.map((slice) => (
                      <g key={slice.index}>
                        <path
                          d={slice.path}
                          fill={slice.bg}
                          stroke="#d4b483"
                          strokeWidth="1.5"
                        />
                        <g transform={`rotate(${slice.centerAngle} ${CX} ${CY})`}>
                          <text
                            x={CX}
                            y={CY - 96}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill={slice.text}
                            fontFamily="'Cormorant Garamond', Georgia, serif"
                            fontWeight="700"
                            fontSize={slice.isJackpot ? '24' : '22'}
                            letterSpacing="0.02em"
                          >
                            {slice.label}
                          </text>
                          <text
                            x={CX}
                            y={CY - 74}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill={slice.text}
                            fontFamily="'Space Mono', monospace"
                            fontWeight="700"
                            fontSize={slice.isJackpot ? '8' : '9'}
                            letterSpacing="0.14em"
                            opacity="0.9"
                          >
                            {slice.sublabel}
                          </text>
                        </g>
                      </g>
                    ))}
                  </g>

                  {/* Center medallion border */}
                  <circle cx={CX} cy={CY} r="36" fill="#3d1218" stroke="#f5d99b" strokeWidth="2.5" />
                </svg>

                {/* Clickable Center SPIN Button */}
                <button
                  type="button"
                  onClick={handleSpin}
                  disabled={!canSpin || isSpinning}
                  className={`absolute z-10 flex h-[68px] w-[68px] sm:h-[74px] sm:w-[74px] items-center justify-center rounded-full border-2 border-[#f5d99b] font-mono text-[11px] font-bold uppercase tracking-[0.14em] shadow-lg transition ${
                    canSpin && !isSpinning
                      ? 'bg-[#6d2932] text-[#f5d99b] hover:scale-105 hover:bg-[#843741] active:scale-95 cursor-pointer wax-seal-pulse'
                      : 'bg-[#3d1218] text-[#c7b7a3]/75 cursor-default'
                  }`}
                >
                  {isSpinning ? (
                    '...'
                  ) : canSpin ? (
                    'SPIN'
                  ) : (
                    <span className="flex flex-col items-center justify-center leading-tight">
                      <span className="text-[8px] sm:text-[9px] tracking-[0.14em]">Upto</span>
                      <span className="text-[12px] sm:text-[13px] tracking-[0.06em]">50%</span>
                    </span>
                  )}
                </button>

                {/* Confetti Celebration Burst */}
                <AnimatePresence>
                  {displayWin !== null && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
                    >
                      {CONFETTI_PIECES.map((piece) => (
                        <motion.span
                          key={piece.id}
                          initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
                          animate={{
                            x: piece.x,
                            y: piece.y,
                            scale: 1,
                            opacity: 0,
                            rotate: piece.rotate,
                          }}
                          transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
                          style={{
                            position: 'absolute',
                            width: piece.size,
                            height: piece.size,
                            borderRadius: piece.id % 2 === 0 ? '9999px' : '2px',
                            backgroundColor: piece.color,
                          }}
                        />
                      ))}
                    </div>
                  )}
                </AnimatePresence>
              </div>

              {/* Action / Result Area */}
              <div className="mt-5">
                {displayWin !== null ? (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-3"
                  >
                    <div className="rounded-2xl border border-[#f5d99b]/60 bg-[#3d1218]/75 p-4">
                      <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#f5d99b]">
                        <Gift className="h-3.5 w-3.5" />
                        Congratulations!
                      </p>
                      <p className="mt-1 font-display text-3xl font-semibold text-[#f5d99b]">
                        You Won {displayWin}% OFF!
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#E8d8c4]/90">
                        Saved to your account and applied automatically to your next order
                        quote (handmade, resin, lippan, or digital).
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onAfterWin?.();
                        onClose();
                      }}
                      className="w-full rounded-full bg-[#f5d99b] px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#3d1218] shadow-lg transition hover:bg-[#f3e8d8]"
                    >
                      Claim &amp; Continue
                    </button>
                  </motion.div>
                ) : isSpinning ? (
                  <p className="py-2 font-display text-xl italic text-[#f5d99b]">
                    Spinning the wheel of luck...
                  </p>
                ) : canSpin ? (
                  <button
                    type="button"
                    onClick={handleSpin}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#f5d99b] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#3d1218] shadow-lg transition hover:bg-[#f3e8d8] active:scale-[0.98]"
                  >
                    <Sparkles className="h-4 w-4" />
                    Spin the Luck Wheel
                  </button>
                ) : activeReward ? (
                  <div className="rounded-2xl border border-[#d4b483]/45 bg-[#3d1218]/65 px-4 py-3 text-xs text-[#E8d8c4]">
                    You already have{' '}
                    <strong className="text-[#f5d99b]">
                      {activeReward.discountPercent}% OFF
                    </strong>{' '}
                    ready to use! It will apply automatically on your next order.
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[#c7b7a3]/30 bg-[#3d1218]/55 px-4 py-3 text-xs text-[#c7b7a3]">
                    Complete{' '}
                    <strong className="text-[#f3e8d8]">
                      {remainingForReward} more order{remainingForReward === 1 ? '' : 's'}
                    </strong>{' '}
                    (every {targetOrders} completed orders) to unlock your Lucky Spin for a
                    random 5%–50% discount!
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
