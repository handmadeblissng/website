import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Sparkles, X } from 'lucide-react';
import { Order, ReviewStamp } from '../types';
import { ProductArtwork } from './ProductArtwork';
import {
  BlossomRatingIcon,
  FallingPetals,
  FloralCornerSprig,
  FloralPostageStamp,
  PetalBurst,
  PressedFlowerGarland,
  STAMP_OPTIONS,
  WaxSeal,
} from './FloralEnvelopeArt';

interface ReviewEnvelopeModalProps {
  order: Order | null;
  onClose: () => void;
  onSubmit: (
    orderId: string,
    review: {
      rating: number;
      moodTag?: string;
      message: string;
      stampChoice: ReviewStamp;
    }
  ) => void;
}

const RATING_LABELS: Record<number, string> = {
  1: 'Could be sweeter',
  2: 'Needs a little more magic',
  3: 'Sweet & lovely',
  4: 'So pretty & thoughtful',
  5: 'Absolutely in love!',
};

const MOOD_TAGS = [
  'So thoughtfully packed',
  'Prettier in person',
  'Made with so much love',
  'Perfect gift moment',
  'Obsessed with details',
];

type EnvelopeStage = 'closed' | 'opening' | 'open' | 'sent';

export const ReviewEnvelopeModal: React.FC<ReviewEnvelopeModalProps> = ({
  order,
  onClose,
  onSubmit,
}) => {
  const [stage, setStage] = useState<EnvelopeStage>('closed');
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [moodTag, setMoodTag] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [stampChoice, setStampChoice] = useState<ReviewStamp>('rose');
  const [error, setError] = useState<string | null>(null);
  const [burstKey, setBurstKey] = useState<number>(0);

  useEffect(() => {
    if (!order) return;
    setStage('closed');
    setRating(order.review?.rating ?? 0);
    setHoverRating(0);
    setMoodTag(order.review?.moodTag ?? '');
    setMessage(order.review?.message ?? '');
    setStampChoice(order.review?.stampChoice ?? 'rose');
    setError(null);
  }, [order]);

  useEffect(() => {
    if (!order) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [order, onClose]);

  const handleOpenEnvelope = () => {
    if (stage !== 'closed') return;
    setBurstKey((k) => k + 1);
    setStage('opening');
    window.setTimeout(() => {
      setStage('open');
    }, 820);
  };

  const handleSealAndSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!order) return;
    if (rating < 1) {
      setError('Tap a few blossoms above to tell us how much you loved it.');
      return;
    }
    if (message.trim().length < 3) {
      setError('Write a tiny sweet line inside your letter before sealing it.');
      return;
    }
    setError(null);
    onSubmit(order.id, {
      rating,
      moodTag: moodTag || undefined,
      message: message.trim(),
      stampChoice,
    });
    setBurstKey((k) => k + 1);
    setStage('sent');
  };

  const firstName = order?.customerName.split(' ')[0] ?? 'Friend';
  const activeRating = hoverRating || rating;

  return (
    <AnimatePresence>
      {order && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 overflow-y-auto overflow-x-clip"
          role="dialog"
          aria-modal="true"
          aria-label={`Review envelope for order ${order.id}`}
        >
          {/* Soft warm wine backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#3d1218]/72 backdrop-blur-[4px]"
          />

          {/* Ambient drifting flower petals */}
          <FallingPetals />

          {/* Floating close button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close review envelope"
            className="fixed top-[max(0.75rem,env(safe-area-inset-top))] right-3 sm:top-4 sm:right-4 z-[110] flex h-10 w-10 items-center justify-center rounded-full border border-[#e8c6cc]/50 bg-[#561c24]/90 text-[#f3e8d8] shadow-lg transition hover:bg-[#6d2932]"
          >
            <X className="h-4.5 w-4.5" />
          </button>

          <div className="relative z-10 my-auto w-full max-w-xl flex flex-col items-center">
            <AnimatePresence mode="wait">
              {/* STAGE 1 & 2: Sealed Floral Envelope + 3D Flap Opening */}
              {(stage === 'closed' || stage === 'opening') && (
                <motion.div
                  key="envelope-stage"
                  initial={{ opacity: 0, scale: 0.88, y: 28, rotate: -1.5 }}
                  animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: -16 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="relative w-full max-w-[440px] flex flex-col items-center pt-10 pb-4"
                >
                  {/* Little celebratory petal burst on wax-seal click */}
                  {stage === 'opening' && <PetalBurst triggerKey={burstKey} />}

                  {/* Eyebrow message floating above */}
                  <motion.p
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#f2cbd3]/40 bg-[#f8efe2]/95 px-4 py-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#6d2932] shadow-md"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#c36f80]" />
                    {order.review ? 'Your Keepsake Note' : 'Your Parcel Arrived!'}
                  </motion.p>

                  {/* Envelope wrapper with botanical bouquets peeking behind */}
                  <div className="relative w-full aspect-[1.46/1] max-w-[420px]">
                    {/* Decorative floral sprigs peeking out around the envelope */}
                    <motion.div
                      animate={
                        stage === 'opening'
                          ? { rotate: -10, scale: 1.06, x: -8, y: -6 }
                          : { rotate: [0, -2.2, 0] }
                      }
                      transition={
                        stage === 'opening'
                          ? { duration: 0.5 }
                          : { duration: 5.5, repeat: Infinity, ease: 'easeInOut' }
                      }
                      className="pointer-events-none absolute -top-8 -left-4 sm:-top-12 sm:-left-11 z-0 w-24 h-24 sm:w-36 sm:h-36"
                    >
                      <FloralCornerSprig className="w-full h-full drop-shadow-md" />
                    </motion.div>
                    <motion.div
                      animate={
                        stage === 'opening'
                          ? { rotate: 10, scale: 1.06, x: 8, y: 6 }
                          : { rotate: [0, 2.2, 0] }
                      }
                      transition={
                        stage === 'opening'
                          ? { duration: 0.5 }
                          : { duration: 6.2, repeat: Infinity, ease: 'easeInOut' }
                      }
                      className="pointer-events-none absolute -bottom-8 -right-4 sm:-bottom-11 sm:-right-10 z-0 w-24 h-24 sm:w-36 sm:h-36"
                    >
                      <FloralCornerSprig
                        flipX
                        flipY
                        className="w-full h-full drop-shadow-md"
                      />
                    </motion.div>

                    {/* Clickable 3D Envelope Body */}
                    <motion.button
                      type="button"
                      onClick={handleOpenEnvelope}
                      whileHover={stage === 'closed' ? { scale: 1.02, y: -3 } : undefined}
                      whileTap={stage === 'closed' ? { scale: 0.99 } : undefined}
                      style={{ perspective: 1100 }}
                      className="group relative z-10 h-full w-full cursor-pointer rounded-2xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f2cbd3]"
                      aria-label="Open floral review envelope"
                    >
                      {/* Envelope back base */}
                      <div className="absolute inset-0 rounded-2xl bg-[#ebdac6] shadow-[0_26px_60px_rgba(38,10,14,0.48)] border border-[#c9b29a] linen-texture" />

                      {/* Peeking inner letter card sliding up during 'opening' */}
                      <motion.div
                        initial={false}
                        animate={
                          stage === 'opening'
                            ? { y: -92, scale: 1.03, opacity: 1 }
                            : { y: 4, scale: 0.94, opacity: 0.9 }
                        }
                        transition={{ duration: 0.65, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute inset-x-5 top-4 bottom-6 rounded-xl border border-dashed border-[#c9a29f] bg-[#fffaf2] shadow-md flex flex-col items-center justify-start pt-5 px-4 text-center z-10"
                      >
                        <PressedFlowerGarland className="w-36 h-7" />
                        <p className="mt-1 font-script text-2xl sm:text-3xl text-[#561c24]">
                          A Little Note of Love
                        </p>
                      </motion.div>

                      {/* Side & bottom triangular pocket folds (front layer over peeking letter) */}
                      <svg
                        viewBox="0 0 420 288"
                        className="pointer-events-none absolute inset-0 h-full w-full rounded-2xl z-20"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        {/* Left fold */}
                        <polygon
                          points="0,0 218,150 0,288"
                          fill="#f1e4d3"
                          stroke="#d4bfaa"
                          strokeWidth="1"
                        />
                        {/* Right fold */}
                        <polygon
                          points="420,0 202,150 420,288"
                          fill="#eedfce"
                          stroke="#d4bfaa"
                          strokeWidth="1"
                        />
                        {/* Bottom fold */}
                        <polygon
                          points="0,288 210,136 420,288"
                          fill="#f7ede0"
                          stroke="#cfb9a2"
                          strokeWidth="1.2"
                        />
                        {/* Delicate stitched edge along bottom flap */}
                        <polyline
                          points="18,278 210,148 402,278"
                          fill="none"
                          stroke="#c8a8a3"
                          strokeWidth="1"
                          strokeDasharray="4 4"
                          opacity="0.7"
                        />
                      </svg>

                      {/* Postage Stamp + postmark on bottom-right corner */}
                      <div className="pointer-events-none absolute top-4 right-4 z-30 flex items-start gap-1 opacity-90">
                        <div className="mt-3 hidden sm:flex flex-col items-end gap-0.5 text-[7px] font-mono tracking-[0.12em] uppercase text-[#8a5b58]/75">
                          <span>With Love</span>
                          <svg viewBox="0 0 38 10" className="w-9 h-2.5">
                            <path
                              d="M1 3Q6 0 11 3T21 3T31 3T37 3M1 7Q6 4 11 7T21 7T31 7T37 7"
                              fill="none"
                              stroke="#8a5b58"
                              strokeWidth="0.9"
                              opacity="0.65"
                            />
                          </svg>
                        </div>
                        <FloralPostageStamp className="w-11 h-13 sm:w-12 sm:h-14 drop-shadow-sm rotate-[4deg]" />
                      </div>

                      {/* Calligraphy addressing on bottom pocket */}
                      <div className="pointer-events-none absolute inset-x-0 bottom-5 sm:bottom-6 z-30 text-center px-6">
                        <p className="font-script text-3xl sm:text-4xl text-[#561c24] leading-none drop-shadow-[0_1px_0_rgba(255,255,255,0.6)]">
                          For {firstName}
                        </p>
                        <p className="mt-1.5 text-[10px] font-mono tracking-[0.16em] uppercase text-[#7a4b4f]">
                          Order {order.id} &bull; Delivered with love
                        </p>
                      </div>

                      {/* Animated 3D Top Triangular Flap */}
                      <motion.div
                        initial={false}
                        animate={
                          stage === 'opening' ? { rotateX: 180 } : { rotateX: 0 }
                        }
                        transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
                        style={{
                          transformOrigin: 'top center',
                          transformStyle: 'preserve-3d',
                        }}
                        className="pointer-events-none absolute inset-x-0 top-0 h-[56%] z-30"
                      >
                        <svg
                          viewBox="0 0 420 162"
                          className="h-full w-full drop-shadow-[0_5px_10px_rgba(86,28,36,0.14)]"
                          preserveAspectRatio="none"
                          aria-hidden="true"
                        >
                          <polygon
                            points="0,0 420,0 210,162"
                            fill={stage === 'opening' ? '#edd9d7' : '#f9f1e6'}
                            stroke="#cfb9a2"
                            strokeWidth="1.2"
                          />
                          <polyline
                            points="24,8 210,148 396,8"
                            fill="none"
                            stroke="#c9a29f"
                            strokeWidth="1"
                            strokeDasharray="4 4"
                            opacity="0.7"
                          />
                        </svg>
                      </motion.div>

                      {/* Center Wax Seal Stamp */}
                      <motion.div
                        initial={false}
                        animate={
                          stage === 'opening'
                            ? { scale: 1.32, opacity: 0, y: -12 }
                            : { scale: 1, opacity: 1, y: 0 }
                        }
                        transition={{ duration: 0.3 }}
                        className="absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 z-40"
                      >
                        <WaxSeal
                          stamp={stampChoice}
                          size="lg"
                          pulse={stage === 'closed'}
                          className="transition-transform group-hover:scale-108"
                        />
                      </motion.div>
                    </motion.button>
                  </div>

                  {/* Gentle tap prompt */}
                  <motion.button
                    type="button"
                    onClick={handleOpenEnvelope}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#fff8ef]/95 px-5 py-2 text-xs font-semibold tracking-[0.1em] text-[#561c24] shadow-md transition hover:bg-[#f2cbd3]"
                  >
                    <Heart className="h-3.5 w-3.5 fill-[#c36f80] text-[#c36f80]" />
                    Tap the wax seal to open your envelope
                  </motion.button>

                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-3 text-[11px] font-medium text-[#f3e8d8]/80 underline underline-offset-4 hover:text-white"
                  >
                    Maybe later
                  </button>
                </motion.div>
              )}

              {/* STAGE 3: Open Floral Letter Review Form */}
              {stage === 'open' && (
                <motion.form
                  key="letter-stage"
                  onSubmit={handleSealAndSend}
                  initial={{ opacity: 0, y: 42, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 26, scale: 0.92 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="relative w-full overflow-hidden rounded-[28px] border border-[#d6bfa9] bg-[#fffaf3] p-4 sm:p-8 text-[#561c24] shadow-[0_28px_70px_rgba(38,10,14,0.45)] max-h-[88dvh] overflow-y-auto"
                >
                  {/* Delicate corner florals printed on the stationery */}
                  <FloralCornerSprig className="pointer-events-none absolute -top-3 -left-3 w-24 h-24 sm:w-28 sm:h-28 opacity-75" />
                  <FloralCornerSprig
                    flipX
                    flipY
                    className="pointer-events-none absolute -bottom-3 -right-3 w-24 h-24 sm:w-28 sm:h-28 opacity-65"
                  />

                  {/* Subtle dashed stationery frame */}
                  <div
                    className="pointer-events-none absolute inset-3 rounded-[20px] border border-dashed border-[#d8b8b5]/80"
                    aria-hidden="true"
                  />

                  <div className="relative z-10 space-y-5">
                    {/* Header */}
                    <div className="text-center pt-1">
                      <PressedFlowerGarland className="mx-auto w-44 h-8" />
                      <h2 className="mt-1 font-script text-4xl sm:text-5xl text-[#561c24] leading-tight">
                        A Little Note of Love
                      </h2>
                      <p className="mt-1 text-xs sm:text-sm text-[#7a4b4f] max-w-sm mx-auto">
                        Order <span className="font-mono font-semibold">{order.id}</span>{' '}
                        has arrived safely! How did it make your heart feel?
                      </p>
                    </div>

                    {/* Delivered items miniature keepsake strip */}
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      {order.items.slice(0, 3).map((item) => (
                        <div
                          key={item.productId}
                          className="flex items-center gap-2 rounded-full border border-[#dfd0bc] bg-[#f8efe2]/90 py-1 pl-1 pr-3 text-[11px]"
                        >
                          <div className="h-6 w-6 overflow-hidden rounded-full border border-[#c7b7a3]">
                            <ProductArtwork artwork={item.artwork} alt={item.name} />
                          </div>
                          <span className="font-medium text-[#561c24] max-w-[130px] truncate">
                            {item.name}
                          </span>
                        </div>
                      ))}
                      {order.items.length > 3 && (
                        <span className="rounded-full bg-[#f3e8d8] px-2.5 py-1 text-[10px] font-semibold text-[#6d2932]">
                          +{order.items.length - 3} more
                        </span>
                      )}
                    </div>

                    {/* Blossom Rating Picker */}
                    <div className="rounded-2xl border border-[#ebd7d2] bg-[#fdf5ee]/90 px-4 py-4 text-center">
                      <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#8a4d57]">
                        Pick your blossoms
                      </p>
                      <div
                        className="mt-2.5 flex items-center justify-center gap-1.5 sm:gap-3"
                        onMouseLeave={() => setHoverRating(0)}
                      >
                        {[1, 2, 3, 4, 5].map((star) => {
                          const filled = star <= activeRating;
                          return (
                            <motion.button
                              key={star}
                              type="button"
                              onMouseEnter={() => setHoverRating(star)}
                              onClick={() => {
                                setRating(star);
                                setError(null);
                              }}
                              whileHover={{ scale: 1.16, rotate: 12 }}
                              whileTap={{ scale: 0.9 }}
                              transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                              aria-label={`Rate ${star} out of 5 blossoms`}
                              className="cursor-pointer rounded-full p-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c36f80]"
                            >
                              <BlossomRatingIcon
                                filled={filled}
                                className={`h-8 w-8 sm:h-11 sm:w-11 transition-all duration-200 ${
                                  filled
                                    ? 'drop-shadow-[0_3px_8px_rgba(195,111,128,0.42)]'
                                    : 'opacity-70'
                                }`}
                              />
                            </motion.button>
                          );
                        })}
                      </div>
                      <p className="mt-2 h-5 font-display text-base italic text-[#6d2932]">
                        {activeRating > 0
                          ? RATING_LABELS[activeRating]
                          : 'Tap a flower to rate your parcel'}
                      </p>
                    </div>

                    {/* Sweet Mood Tags */}
                    <div>
                      <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#8a4d57] text-center mb-2">
                        Add a little ribbon sticker (optional)
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        {MOOD_TAGS.map((tag) => {
                          const selected = moodTag === tag;
                          return (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => setMoodTag(selected ? '' : tag)}
                              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[11px] font-medium transition ${
                                selected
                                  ? 'bg-[#6d2932] text-[#fff8ef] shadow-sm'
                                  : 'border border-[#dcc3be] bg-[#fff8ef] text-[#6d2932] hover:border-[#c36f80] hover:bg-[#faeef0]'
                              }`}
                            >
                              {selected ? '✿ ' : ''}
                              {tag}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Handwritten Ruled Letter Box */}
                    <div>
                      <label
                        htmlFor="floral-review-message"
                        className="flex items-center justify-between text-[10px] font-semibold tracking-[0.18em] uppercase text-[#8a4d57] mb-1.5"
                      >
                        <span>Your letter to our studio</span>
                        <span className="font-mono normal-case tracking-normal text-[#8a4d57]/75">
                          {message.trim().length} chars
                        </span>
                      </label>
                      <textarea
                        id="floral-review-message"
                        rows={4}
                        value={message}
                        onChange={(e) => {
                          setMessage(e.target.value);
                          setError(null);
                        }}
                        placeholder="Tell us what made you smile when you opened your parcel..."
                        className="letter-lines w-full resize-none rounded-2xl border border-[#dcc3be] bg-[#fffdf9] px-4 py-2 font-display text-lg text-[#561c24] placeholder:italic placeholder:text-[#a88284] outline-none transition focus:border-[#843741] focus:ring-2 focus:ring-[#d48d9d]/35"
                      />
                    </div>

                    {/* Choose a Wax Seal Stamp */}
                    <div className="text-center">
                      <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#8a4d57] mb-2.5">
                        Choose your wax seal to close the envelope
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4">
                        {STAMP_OPTIONS.map((opt) => {
                          const active = stampChoice === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setStampChoice(opt.id)}
                              className={`cursor-pointer flex flex-col items-center gap-1 rounded-2xl px-2.5 py-2 transition ${
                                active
                                  ? 'bg-[#f6e6e8] ring-2 ring-[#843741]/60'
                                  : 'hover:bg-[#f8efe2]'
                              }`}
                            >
                              <WaxSeal
                                stamp={opt.id}
                                size="sm"
                                className={active ? 'scale-105' : 'opacity-80'}
                              />
                              <span className="text-[10px] font-semibold text-[#6d2932]">
                                {opt.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {error && (
                      <p className="rounded-xl border border-[#c36f80]/40 bg-[#faeef0] px-4 py-2 text-center text-xs font-medium text-[#6d2932]">
                        {error}
                      </p>
                    )}

                    {/* Actions */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                      <button
                        type="submit"
                        className="cursor-pointer inline-flex items-center justify-center gap-2 rounded-full bg-[#561c24] px-7 py-3 text-xs font-semibold tracking-[0.15em] uppercase text-[#f8efe2] shadow-lg shadow-[#561c24]/25 transition hover:bg-[#6d2932] active:scale-95"
                      >
                        <Heart className="h-3.5 w-3.5 fill-[#f2cbd3] text-[#f2cbd3]" />
                        Seal &amp; Send My Note
                      </button>
                      <button
                        type="button"
                        onClick={onClose}
                        className="rounded-full border border-[#d6bfa9] px-5 py-2.5 text-xs font-medium text-[#7a4b4f] transition hover:bg-[#f3e8d8]"
                      >
                        Maybe later
                      </button>
                    </div>
                  </div>
                </motion.form>
              )}

              {/* STAGE 4: Sealed Keepsake Confirmation */}
              {stage === 'sent' && (
                <motion.div
                  key="sent-stage"
                  initial={{ opacity: 0, scale: 0.86, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                  className="relative w-full max-w-[430px] overflow-hidden rounded-[28px] border border-[#d6bfa9] bg-[#fffaf3] p-5 sm:p-9 text-center text-[#561c24] shadow-[0_28px_70px_rgba(38,10,14,0.45)]"
                >
                  <PetalBurst triggerKey={burstKey} />
                  <FloralCornerSprig className="pointer-events-none absolute -top-3 -left-3 w-24 h-24 opacity-80" />
                  <FloralCornerSprig
                    flipX
                    flipY
                    className="pointer-events-none absolute -bottom-3 -right-3 w-24 h-24 opacity-80"
                  />

                  <div className="relative z-10 flex flex-col items-center">
                    <motion.div
                      initial={{ scale: 0.3, rotate: -18 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 280, damping: 16, delay: 0.1 }}
                    >
                      <WaxSeal stamp={stampChoice} size="lg" />
                    </motion.div>

                    <h3 className="mt-4 font-script text-4xl sm:text-5xl text-[#561c24]">
                      Thank you, {firstName}!
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-[#7a4b4f] max-w-xs">
                      Your sweet note has been sealed and tucked safely into our Handmade
                      Bliss keepsake box.
                    </p>

                    <div className="mt-5 flex items-center justify-center gap-1">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <BlossomRatingIcon
                          key={i}
                          filled={i <= rating}
                          className="h-7 w-7"
                        />
                      ))}
                    </div>

                    {moodTag && (
                      <span className="mt-2.5 inline-block rounded-full bg-[#faeef0] border border-[#e3c2c8] px-3 py-1 text-[10px] font-semibold text-[#6d2932]">
                        ✿ {moodTag}
                      </span>
                    )}

                    <p className="mt-3 rounded-2xl border border-dashed border-[#d8b8b5] bg-[#fdf5ee] px-4 py-3 font-display text-base italic text-[#561c24] max-w-xs">
                      &ldquo;{message.trim()}&rdquo;
                    </p>

                    <button
                      type="button"
                      onClick={onClose}
                      className="mt-6 cursor-pointer rounded-full bg-[#561c24] px-7 py-2.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#f8efe2] shadow-md transition hover:bg-[#6d2932]"
                    >
                      Close Keepsake
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};
