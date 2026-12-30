import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  MessageSquareText,
  PackageCheck,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductArtwork } from '../components/ProductArtwork';

interface OrderSuccessPageProps {
  orderId: string;
}

export const OrderSuccessPage: React.FC<OrderSuccessPageProps> = ({ orderId }) => {
  const { getOrderById, navigate } = useStore();
  const order = getOrderById(orderId);

  if (!order) {
    return (
      <div className="min-h-[80vh] bg-[#E8d8c4] pt-36 px-6 text-center text-[#561c24]">
        <h1 className="font-display text-3xl font-semibold">Order request not found</h1>
        <button
          type="button"
          onClick={() => navigate({ name: 'home' })}
          className="mt-6 rounded-full bg-[#561c24] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#E8d8c4]"
        >
          Back to Home
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#E8d8c4] text-[#561c24] pt-[84px] sm:pt-[96px] pb-16 sm:pb-20 px-4 sm:px-8">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-3xl overflow-hidden rounded-3xl sm:rounded-[32px] border border-[#c7b7a3] bg-[#f3e8d8] shadow-2xl shadow-[#561c24]/15"
      >
        <div className="bg-[#561c24] px-5 py-8 sm:px-6 sm:py-10 text-center text-[#E8d8c4]">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 16, delay: 0.12 }}
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E8d8c4] text-[#561c24]"
          >
            <CheckCircle2 className="h-9 w-9" />
          </motion.div>

          <p className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#c7b7a3]">
            <Sparkles className="h-3.5 w-3.5" /> Request Received &bull; No Payment Charged
          </p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold">
            Request Submitted!
          </h1>
          <p className="mt-2 font-mono text-sm text-[#c7b7a3]">Request ID: {order.id}</p>
        </div>

        <div className="p-5 sm:p-9 space-y-6">
          <div className="grid gap-4 sm:grid-cols-3 text-sm">
            <div className="rounded-2xl border border-[#c7b7a3] bg-[#E8d8c4]/70 p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6d2932]">
                Status
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 font-semibold">
                <Clock className="h-3.5 w-3.5 text-[#6d2932]" />
                {order.status}
              </p>
            </div>
            <div className="rounded-2xl border border-[#c7b7a3] bg-[#E8d8c4]/70 p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6d2932]">
                Price Quote
              </p>
              <p className="mt-1 font-semibold">Awaiting Studio Quote</p>
            </div>
            <div className="rounded-2xl border border-[#c7b7a3] bg-[#E8d8c4]/70 p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6d2932]">
                Preferred Date
              </p>
              <p className="mt-1 font-semibold">
                {order.preferredDeadline
                  ? new Date(order.preferredDeadline).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })
                  : 'Flexible'}
              </p>
            </div>
          </div>

          {/* Lucky Spin Discount Reward Banner */}
          {order.discountPercent && order.discountPercent > 0 ? (
            <div className="rounded-2xl border border-[#d4b483]/60 bg-[#561c24] px-4 py-3 text-xs text-[#E8d8c4] flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 shrink-0 text-[#f5d99b]" />
              <span>
                <strong>Lucky Spin Discount Applied!</strong> Your{' '}
                <strong className="text-[#f5d99b]">{order.discountPercent}% OFF</strong>{' '}
                wheel discount will be deducted from your order price when our studio sends
                your quote.
              </span>
            </div>
          ) : order.freeShippingRewardApplied ? (
            <div className="rounded-2xl border border-[#561c24]/30 bg-[#561c24] px-4 py-3 text-xs text-[#E8d8c4] flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 shrink-0 text-[#c7b7a3]" />
              <span>
                <strong>Streak Reward Applied!</strong> Because you completed your order
                streak, <strong>shipping is on us (₹0)</strong> when our studio sends your
                quote.
              </span>
            </div>
          ) : null}

          {/* What happens next */}
          <div className="rounded-2xl border border-dashed border-[#6d2932]/40 bg-[#E8d8c4]/60 p-4 text-xs leading-relaxed text-[#561c24]">
            <p className="font-semibold uppercase tracking-[0.12em] text-[#6d2932] mb-1">
              What Happens Next?
            </p>
            <p>
              1. Our studio reviews your order description and accepts it with a custom
              price quote (or lets you know why it can&rsquo;t be taken up).
              <br />
              2. Once confirmed &amp; quoted, open <strong>My Orders</strong> in your profile
              to scan the QR, pay the <strong>50% advance</strong> to start the work, and
              enter your <strong>UTR number</strong> (or decline with zero charge). The
              remaining <strong>50% balance</strong> is paid before shipping (no COD).
            </p>
          </div>

          {/* Customer Description */}
          <div className="rounded-2xl border border-[#c7b7a3] bg-[#E8d8c4]/45 p-4">
            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6d2932]">
              <MessageSquareText className="h-3.5 w-3.5" /> Your Description
            </p>
            <p className="mt-2 text-sm text-[#561c24] whitespace-pre-line">
              {order.orderDescription}
            </p>
          </div>

          {/* Items */}
          <div className="space-y-3 border-y border-[#c7b7a3] py-5">
            {order.items.map((item) => (
              <div key={item.productId} className="flex items-start gap-4">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#c7b7a3]">
                  <ProductArtwork artwork={item.artwork} alt={item.name} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-lg font-semibold truncate">{item.name}</p>
                  <p className="text-xs text-[#6d2932]">
                    Qty {item.quantity} &bull; {item.category}
                  </p>
                  {item.customDescription && (
                    <p className="mt-1 text-xs italic text-[#561c24]/85">
                      &ldquo;{item.customDescription}&rdquo;
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate({ name: 'profile', tab: 'placed' })}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#561c24] px-6 py-3.5 text-xs font-semibold tracking-[0.14em] sm:tracking-[0.16em] uppercase text-[#E8d8c4] transition hover:bg-[#6d2932]"
            >
              <PackageCheck className="h-4 w-4" />
              Track in Placed Orders
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'home' })}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#561c24]/40 px-5 py-3.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#561c24] transition hover:bg-[#c7b7a3]/40"
            >
              Home <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
