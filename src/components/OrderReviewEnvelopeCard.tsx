import React from 'react';
import { motion } from 'framer-motion';
import { MailOpen, PencilLine, Sparkles } from 'lucide-react';
import { Order } from '../types';
import { BlossomRatingIcon, FloralCornerSprig, WaxSeal } from './FloralEnvelopeArt';

interface OrderReviewEnvelopeCardProps {
  order: Order;
  onOpenEnvelope: (order: Order) => void;
}

/**
 * Inline adorable envelope strip shown on Delivered/Completed order cards.
 * - Unreviewed: inviting sealed mini-envelope with gentle wax seal pulse & flowers.
 * - Reviewed: keepsake wax-sealed postcard receipt with blooming flowers & message.
 */
export const OrderReviewEnvelopeCard: React.FC<OrderReviewEnvelopeCardProps> = ({
  order,
  onOpenEnvelope,
}) => {
  const isDelivered = order.status === 'Delivered' || order.status === 'Completed';
  if (!isDelivered) return null;

  if (order.review) {
    const { rating, moodTag, message, stampChoice, submittedAt } = order.review;
    return (
      <div className="relative overflow-hidden border-t border-[#e0c7c3] bg-gradient-to-r from-[#fff8f0] via-[#fdf1ef] to-[#fff8f0] px-5 py-4 sm:px-6">
        <FloralCornerSprig
          flipX
          className="pointer-events-none absolute -top-5 -right-5 h-24 w-24 opacity-40"
        />
        <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <WaxSeal stamp={stampChoice} size="sm" className="shrink-0 mt-0.5" />
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-script text-2xl leading-none text-[#561c24]">
                  Your Keepsake Note
                </span>
                <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 blossoms`}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <BlossomRatingIcon key={i} filled={i <= rating} className="h-4.5 w-4.5" />
                  ))}
                </div>
                {moodTag && (
                  <span className="rounded-full border border-[#e3c2c8] bg-white/80 px-2.5 py-0.5 text-[10px] font-medium text-[#6d2932]">
                    ✿ {moodTag}
                  </span>
                )}
              </div>
              <p className="font-display text-base italic text-[#561c24] leading-snug">
                &ldquo;{message}&rdquo;
              </p>
              <p className="text-[10px] font-mono tracking-[0.08em] uppercase text-[#8a5b5f]">
                Sealed{' '}
                {new Date(submittedAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenEnvelope(order)}
            className="shrink-0 w-full justify-center sm:w-auto sm:self-center inline-flex items-center gap-1.5 rounded-full border border-[#d6b6b8] bg-white/85 px-3.5 py-2 sm:py-1.5 text-[11px] font-semibold text-[#6d2932] transition hover:bg-[#faeef0] hover:border-[#843741]"
          >
            <PencilLine className="h-3 w-3" /> Edit Note
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden border-t border-[#e0c7c3] bg-gradient-to-r from-[#fcedee] via-[#fff8f0] to-[#fcedee] px-5 py-4 sm:px-6">
      <FloralCornerSprig className="pointer-events-none absolute -top-5 -left-6 h-24 w-24 opacity-45" />
      <FloralCornerSprig
        flipX
        flipY
        className="pointer-events-none absolute -bottom-6 -right-5 h-24 w-24 opacity-45"
      />

      <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          {/* Miniature sealed envelope preview */}
          <motion.button
            type="button"
            onClick={() => onOpenEnvelope(order)}
            whileHover={{ scale: 1.07, rotate: -3 }}
            whileTap={{ scale: 0.96 }}
            aria-label={`Open review envelope for order ${order.id}`}
            className="relative h-14 w-20 shrink-0 cursor-pointer rounded-lg border border-[#d4b6a7] bg-[#f8ede0] shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c36f80]"
          >
            <svg
              viewBox="0 0 80 56"
              className="absolute inset-0 h-full w-full rounded-lg"
              aria-hidden="true"
            >
              <polygon points="0,0 80,0 40,32" fill="#f2dfe0" stroke="#d4b6a7" strokeWidth="1" />
              <polyline
                points="0,56 40,28 80,56"
                fill="#fdf5ea"
                stroke="#d4b6a7"
                strokeWidth="1"
              />
            </svg>
            <div className="absolute left-1/2 top-[54%] -translate-x-1/2 -translate-y-1/2 scale-[0.68]">
              <WaxSeal stamp="rose" size="sm" pulse />
            </div>
          </motion.button>

          <div>
            <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] uppercase text-[#9b4c5b]">
              <Sparkles className="h-3 w-3 text-[#c36f80]" />A little envelope awaits you
            </p>
            <h4 className="font-script text-2xl sm:text-3xl leading-tight text-[#561c24]">
              How did your parcel feel?
            </h4>
            <p className="text-xs text-[#7a4b4f]">
              Break the wax seal and tuck a sweet floral review note inside.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenEnvelope(order)}
          className="cursor-pointer shrink-0 w-full justify-center sm:w-auto sm:self-center inline-flex items-center gap-2 rounded-full bg-[#6d2932] px-5 py-2.5 text-xs font-semibold tracking-[0.1em] uppercase text-[#fff8ef] shadow-md shadow-[#561c24]/20 transition hover:bg-[#561c24] active:scale-95"
        >
          <MailOpen className="h-3.5 w-3.5" />
          Open Envelope
        </button>
      </div>
    </div>
  );
};
