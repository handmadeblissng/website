import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  CreditCard,
  LogOut,
  Mail,
  MapPin,
  Maximize2,
  MessageCircle,
  MessageSquareText,
  PackageCheck,
  QrCode,
  RotateCcw,
  Save,
  Sparkles,
  Tag,
  User as UserIcon,
  X,
  XCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Order, OrderStatus, PaymentMethod } from '../types';
import { formatPrice } from '../data/products';
import { ProductArtwork } from '../components/ProductArtwork';
import { OrderStreakLine } from '../components/OrderStreakLine';
import { LuckySpinWheelModal } from '../components/LuckySpinWheelModal';
import { OrderReviewEnvelopeCard } from '../components/OrderReviewEnvelopeCard';
import { ReviewEnvelopeModal } from '../components/ReviewEnvelopeModal';
import { FormField, inputBaseClasses } from '../components/ui/FormField';
import {
  FieldErrors,
  formatCardNumber,
  formatExpiry,
  validateCardNumber,
  validateCvv,
  validateExpiry,
  validateFullName,
  validatePhone,
  validatePostalCode,
  validateRequired,
  validateUtr,
} from '../utils/validation';
import {
  ADVANCE_PERCENT,
  PAYMENT_QR_IMAGE,
  STUDIO_UPI_ID,
  getPaymentBreakdown,
} from '../utils/payment';

interface ProfilePageProps {
  initialTab: 'profile' | 'placed' | 'completed';
}

const PROGRESS_STEPS: OrderStatus[] = [
  'Pending Review',
  'Quoted',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
];

const PAID_STATUSES: OrderStatus[] = [
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Completed',
];

const STATUS_BADGE_STYLE: Record<OrderStatus, string> = {
  'Pending Review': 'bg-[#6d2932]/15 text-[#561c24] border border-[#6d2932]/30',
  Quoted: 'bg-[#561c24] text-[#E8d8c4] ring-2 ring-[#561c24]/25',
  Confirmed: 'bg-[#561c24] text-[#E8d8c4]',
  Processing: 'bg-[#6d2932] text-[#E8d8c4]',
  Shipped: 'bg-[#6d2932] text-[#E8d8c4]',
  Delivered: 'bg-[#561c24] text-[#E8d8c4]',
  Completed: 'bg-[#561c24] text-[#E8d8c4]',
  Rejected: 'bg-[#3d1218]/15 text-[#3d1218] border border-[#3d1218]/30',
  Declined: 'bg-[#a89680]/30 text-[#561c24] border border-[#a89680]',
};

export const ProfilePage: React.FC<ProfilePageProps> = ({ initialTab }) => {
  const {
    currentUser,
    openAuthModal,
    logout,
    updateProfile,
    userOrders,
    placedOrders,
    completedOrders,
    quotedOrdersCount,
    unreviewedDeliveredCount,
    userStreak,
    spinLuckyWheel,
    userUnreadChatCount,
    openUserChat,
    confirmQuotedOrder,
    payRemainingBalance,
    declineQuotedOrder,
    updateOrderStatus,
    submitOrderReview,
    addToCart,
    setCartOpen,
    navigate,
    products,
  } = useStore();

  const [tab, setTab] = useState<'profile' | 'placed' | 'completed'>(initialTab);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [reviewOrderId, setReviewOrderId] = useState<string | null>(null);
  const [spinModalOpen, setSpinModalOpen] = useState(false);

  // Confirm / Decline / Balance Payment inline dialog state
  const [quoteAction, setQuoteAction] = useState<{
    orderId: string;
    mode: 'confirm' | 'decline' | 'balance';
  } | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [utrNumber, setUtrNumber] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [qrZoomOpen, setQrZoomOpen] = useState(false);
  const [cardName, setCardName] = useState(currentUser?.fullName ?? '');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [declineReason, setDeclineReason] = useState('');
  const [payErrors, setPayErrors] = useState<FieldErrors>({});

  // Profile form state
  const [fullName, setFullName] = useState(currentUser?.fullName ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [addressLine1, setAddressLine1] = useState(
    currentUser?.savedAddress?.addressLine1 ?? ''
  );
  const [addressLine2, setAddressLine2] = useState(
    currentUser?.savedAddress?.addressLine2 ?? ''
  );
  const [city, setCity] = useState(currentUser?.savedAddress?.city ?? '');
  const [stateVal, setStateVal] = useState(currentUser?.savedAddress?.state ?? '');
  const [postalCode, setPostalCode] = useState(
    currentUser?.savedAddress?.postalCode ?? ''
  );
  const [country, setCountry] = useState(
    currentUser?.savedAddress?.country ?? 'India'
  );
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (currentUser) {
      setFullName(currentUser.fullName);
      setPhone(currentUser.phone);
      setCardName(currentUser.fullName);
      setAddressLine1(currentUser.savedAddress?.addressLine1 ?? '');
      setAddressLine2(currentUser.savedAddress?.addressLine2 ?? '');
      setCity(currentUser.savedAddress?.city ?? '');
      setStateVal(currentUser.savedAddress?.state ?? '');
      setPostalCode(currentUser.savedAddress?.postalCode ?? '');
      setCountry(currentUser.savedAddress?.country ?? 'India');
    }
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="min-h-[82vh] bg-[#E8d8c4] pt-36 pb-20 px-6 text-center text-[#561c24]">
        <div className="mx-auto max-w-md rounded-3xl border border-[#c7b7a3] bg-[#f3e8d8] p-10">
          <UserIcon className="mx-auto h-10 w-10 text-[#6d2932]" />
          <h1 className="mt-4 font-display text-3xl font-semibold">Member Account</h1>
          <p className="mt-2 text-sm text-[#6d2932]">
            Sign in to manage your profile, review price quotes, confirm final orders, and
            track deliveries.
          </p>
          <button
            type="button"
            onClick={() =>
              openAuthModal('login', 'Sign in to access your profile & orders.', {
                name: 'profile',
                tab: initialTab,
              })
            }
            className="mt-6 rounded-full bg-[#561c24] px-7 py-3 text-xs font-semibold tracking-[0.16em] uppercase text-[#E8d8c4] hover:bg-[#6d2932]"
          >
            Sign In / Sign Up
          </button>
        </div>
      </div>
    );
  }

  const totalSpent = userOrders
    .filter((o) => PAID_STATUSES.includes(o.status) && o.quote)
    .reduce((s, o) => s + (o.quote?.total ?? 0), 0);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const next: FieldErrors = {
      fullName: validateFullName(fullName),
      phone: validatePhone(phone),
    };

    const anyAddr = [addressLine1, city, stateVal, postalCode].some((v) => v.trim());
    if (anyAddr) {
      next.addressLine1 = validateRequired(addressLine1, 'Address line 1', 5);
      next.city = validateRequired(city, 'City', 2);
      next.stateVal = validateRequired(stateVal, 'State', 2);
      next.postalCode = validatePostalCode(postalCode);
      next.country = validateRequired(country, 'Country', 2);
    }

    const clean = Object.fromEntries(
      Object.entries(next).filter(([, v]) => Boolean(v))
    );
    setErrors(clean);
    if (Object.keys(clean).length > 0) return;

    updateProfile({
      fullName,
      phone,
      savedAddress: anyAddr
        ? {
            fullName: fullName.trim(),
            phone: phone.trim(),
            addressLine1: addressLine1.trim(),
            addressLine2: addressLine2.trim(),
            city: city.trim(),
            state: stateVal.trim(),
            postalCode: postalCode.trim(),
            country: country.trim(),
          }
        : currentUser.savedAddress,
    });
  };

  const handleReorder = (order: Order) => {
    let added = 0;
    order.items.forEach((item) => {
      const prod = products.find((p) => p.id === item.productId);
      if (prod) {
        addToCart(prod, item.quantity, item.customDescription);
        added++;
      }
    });
    if (added > 0) setCartOpen(true);
  };

  const openConfirmForm = (order: Order) => {
    setQuoteAction({ orderId: order.id, mode: 'confirm' });
    setPaymentMethod('upi');
    setUtrNumber('');
    setCopiedUpi(false);
    setCardNumber('');
    setExpiry('');
    setCvv('');
    setCustomerNote('');
    setPayErrors({});
  };

  const openBalanceForm = (order: Order) => {
    setQuoteAction({ orderId: order.id, mode: 'balance' });
    setPaymentMethod('upi');
    setUtrNumber('');
    setCopiedUpi(false);
    setCardNumber('');
    setExpiry('');
    setCvv('');
    setPayErrors({});
  };

  const handlePayBalance = (e: React.FormEvent, order: Order) => {
    e.preventDefault();
    if (!order.quote) return;

    const next: FieldErrors = {};
    const cleanUtr = utrNumber.replace(/\s+/g, '').trim().toUpperCase();

    if (paymentMethod === 'upi') {
      next.utrNumber = validateUtr(cleanUtr);
    } else if (paymentMethod === 'card') {
      next.cardName = validateFullName(cardName, 'Name on card');
      next.cardNumber = validateCardNumber(cardNumber);
      next.expiry = validateExpiry(expiry);
      next.cvv = validateCvv(cvv);
    }

    const clean = Object.fromEntries(
      Object.entries(next).filter(([, v]) => Boolean(v))
    );
    setPayErrors(clean);
    if (Object.keys(clean).length > 0) return;

    const digits = cardNumber.replace(/\D/g, '');
    const paymentLabel =
      paymentMethod === 'card'
        ? `${100 - ADVANCE_PERCENT}% Balance · Card ending in ${digits.slice(-4)}`
        : `${100 - ADVANCE_PERCENT}% Balance · UPI (UTR: ${cleanUtr})`;

    payRemainingBalance(order.id, {
      paymentMethod,
      paymentLabel,
      utrNumber: paymentMethod === 'upi' ? cleanUtr : undefined,
    });
    setQuoteAction(null);
  };

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(STUDIO_UPI_ID).catch(() => {});
    setCopiedUpi(true);
    window.setTimeout(() => setCopiedUpi(false), 2000);
  };

  const openDeclineForm = (order: Order) => {
    setQuoteAction({ orderId: order.id, mode: 'decline' });
    setDeclineReason('');
  };

  const handleConfirmOrder = (e: React.FormEvent, order: Order) => {
    e.preventDefault();
    if (!order.quote) return;

    const next: FieldErrors = {};
    const cleanUtr = utrNumber.replace(/\s+/g, '').trim().toUpperCase();

    if (paymentMethod === 'upi') {
      next.utrNumber = validateUtr(cleanUtr);
    } else if (paymentMethod === 'card') {
      next.cardName = validateFullName(cardName, 'Name on card');
      next.cardNumber = validateCardNumber(cardNumber);
      next.expiry = validateExpiry(expiry);
      next.cvv = validateCvv(cvv);
    }

    const clean = Object.fromEntries(
      Object.entries(next).filter(([, v]) => Boolean(v))
    );
    setPayErrors(clean);
    if (Object.keys(clean).length > 0) return;

    const breakdown = getPaymentBreakdown(order.quote.total);
    const digits = cardNumber.replace(/\D/g, '');
    const paymentLabel =
      paymentMethod === 'card'
        ? `${ADVANCE_PERCENT}% Advance · Card ending in ${digits.slice(-4)}`
        : `${ADVANCE_PERCENT}% Advance · UPI (UTR: ${cleanUtr})`;

    confirmQuotedOrder(order.id, {
      paymentMethod,
      paymentLabel,
      utrNumber: paymentMethod === 'upi' ? cleanUtr : undefined,
      advanceAmount: breakdown.advanceAmount,
      remainingAmount: breakdown.remainingAmount,
      customerNote,
    });
    setQuoteAction(null);
  };

  const handleDeclineOrder = (e: React.FormEvent, order: Order) => {
    e.preventDefault();
    declineQuotedOrder(order.id, declineReason);
    setQuoteAction(null);
  };

  const clearPayErr = (k: string) => {
    if (payErrors[k]) setPayErrors((p) => ({ ...p, [k]: undefined }));
  };

  const renderPaymentMethodFields = (amountDue: number, stepLabel: string) => (
    <>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {[
          { id: 'upi' as const, label: 'UPI / QR Code', icon: QrCode },
          { id: 'card' as const, label: 'Card', icon: CreditCard },
        ].map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              setPaymentMethod(m.id);
              setPayErrors({});
            }}
            className={`flex flex-col items-center gap-1 rounded-2xl border p-3 text-xs font-semibold uppercase tracking-[0.08em] transition ${
              paymentMethod === m.id
                ? 'border-[#561c24] bg-[#561c24] text-[#E8d8c4]'
                : 'border-[#c7b7a3] bg-[#E8d8c4]/70 text-[#561c24] hover:border-[#561c24]'
            }`}
          >
            <m.icon className="h-4 w-4" />
            <span>{m.label}</span>
          </button>
        ))}
      </div>

      {paymentMethod === 'upi' && (
        <div className="space-y-4">
          {/* Scannable QR Card */}
          <div className="grid gap-4 rounded-2xl border border-[#c7b7a3] bg-[#E8d8c4]/60 p-4 sm:grid-cols-[auto_1fr] sm:items-center">
            <div className="mx-auto flex flex-col items-center">
              <div className="relative overflow-hidden rounded-2xl border border-[#c7b7a3] bg-white p-2 shadow-sm">
                <img
                  src={PAYMENT_QR_IMAGE}
                  alt="Handmade Bliss Paytm UPI Payment QR Code"
                  className="h-44 w-44 min-[380px]:h-52 min-[380px]:w-52 sm:h-56 sm:w-56 object-contain"
                />
              </div>
              <button
                type="button"
                onClick={() => setQrZoomOpen(true)}
                className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#561c24] underline decoration-[#6d2932]/50 underline-offset-2 hover:text-[#6d2932]"
              >
                <Maximize2 className="h-3 w-3" /> Enlarge QR
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#561c24]">
              <div>
                <p className="font-bold uppercase tracking-[0.12em] text-[#6d2932]">
                  Scan &amp; Pay {stepLabel}
                </p>
                <p className="mt-1 font-display text-2xl font-semibold text-[#561c24]">
                  {formatPrice(amountDue)}
                </p>
              </div>

              <ol className="list-decimal space-y-1.5 pl-4 leading-relaxed text-[#561c24]">
                <li>
                  Scan the QR code with any UPI app (Paytm, PhonePe, GPay, BHIM).
                </li>
                <li>
                  Pay the {stepLabel.toLowerCase()} amount:{' '}
                  <strong>{formatPrice(amountDue)}</strong>.
                </li>
                <li>
                  After payment, copy the <strong>UTR / UPI Ref. No.</strong> from your
                  payment receipt and enter it below.
                </li>
              </ol>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#c7b7a3] bg-[#f3e8d8] px-3 py-2">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6d2932]">
                    UPI ID
                  </p>
                  <p className="font-mono text-xs font-bold text-[#561c24] break-all">
                    {STUDIO_UPI_ID}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyUpi}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#561c24] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#E8d8c4] transition hover:bg-[#6d2932]"
                >
                  {copiedUpi ? (
                    <>
                      <Check className="h-3 w-3" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" /> Copy
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <FormField
            label="UTR / UPI Ref. No."
            required
            error={payErrors.utrNumber}
            hint="After paying via QR, enter the 12-digit UTR / UPI Ref. No. shown on your payment receipt."
          >
            <input
              type="text"
              inputMode="text"
              maxLength={22}
              value={utrNumber}
              onChange={(e) => {
                setUtrNumber(e.target.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase());
                clearPayErr('utrNumber');
              }}
              placeholder="e.g., 412345678901"
              className={`${inputBaseClasses(Boolean(payErrors.utrNumber))} font-mono tracking-wider uppercase`}
            />
          </FormField>
        </div>
      )}

      {paymentMethod === 'card' && (
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField
            label="Name on Card"
            required
            error={payErrors.cardName}
            className="sm:col-span-2"
          >
            <input
              type="text"
              value={cardName}
              onChange={(e) => {
                setCardName(e.target.value);
                clearPayErr('cardName');
              }}
              className={inputBaseClasses(Boolean(payErrors.cardName))}
            />
          </FormField>
          <FormField
            label="Card Number"
            required
            error={payErrors.cardNumber}
            className="sm:col-span-2"
          >
            <input
              type="text"
              inputMode="numeric"
              value={cardNumber}
              onChange={(e) => {
                setCardNumber(formatCardNumber(e.target.value));
                clearPayErr('cardNumber');
              }}
              placeholder="XXXX XXXX XXXX XXXX"
              className={`${inputBaseClasses(Boolean(payErrors.cardNumber))} font-mono`}
            />
          </FormField>
          <FormField label="Expiry (MM/YY)" required error={payErrors.expiry}>
            <input
              type="text"
              inputMode="numeric"
              value={expiry}
              onChange={(e) => {
                setExpiry(formatExpiry(e.target.value));
                clearPayErr('expiry');
              }}
              placeholder="MM/YY"
              className={`${inputBaseClasses(Boolean(payErrors.expiry))} font-mono`}
            />
          </FormField>
          <FormField label="CVV" required error={payErrors.cvv}>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={cvv}
              onChange={(e) => {
                setCvv(e.target.value.replace(/\D/g, '').slice(0, 4));
                clearPayErr('cvv');
              }}
              placeholder="CVV"
              className={`${inputBaseClasses(Boolean(payErrors.cvv))} font-mono`}
            />
          </FormField>
        </div>
      )}
    </>
  );

  const renderOrderCard = (order: Order, isClosedTab: boolean) => {
    const isExpanded = expandedOrderId === order.id;
    const isQuoted = order.status === 'Quoted';
    const isRejected = order.status === 'Rejected';
    const isDeclined = order.status === 'Declined';
    const isConfirming =
      quoteAction?.orderId === order.id && quoteAction.mode === 'confirm';
    const isDeclining =
      quoteAction?.orderId === order.id && quoteAction.mode === 'decline';
    const isPayingBalance =
      quoteAction?.orderId === order.id && quoteAction.mode === 'balance';
    const needsBalancePayment =
      Boolean(order.quote) &&
      !order.balancePaid &&
      (order.status === 'Confirmed' || order.status === 'Processing');
    const canMarkReceived =
      order.hasPhysicalItems && order.status === 'Shipped' && Boolean(order.balancePaid);

    const stepIndex =
      order.status === 'Completed'
        ? PROGRESS_STEPS.length - 1
        : Math.max(0, PROGRESS_STEPS.indexOf(order.status));

    return (
      <motion.article
        key={order.id}
        layout
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className={`overflow-hidden rounded-3xl border bg-[#f3e8d8] ${
          isQuoted
            ? 'border-2 border-[#561c24] shadow-lg shadow-[#561c24]/12'
            : 'border-[#c7b7a3]'
        }`}
      >
        {/* Highlight Banner when Admin has Quoted a Price */}
        {isQuoted && order.quote && (() => {
          const { advanceAmount } = getPaymentBreakdown(order.quote.total);
          return (
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#561c24] px-5 py-2.5 text-xs text-[#E8d8c4]">
              <span className="inline-flex items-center gap-1.5 font-semibold tracking-[0.06em]">
                <Sparkles className="h-3.5 w-3.5 text-[#c7b7a3]" />
                Order Confirmed by Studio — Pay {ADVANCE_PERCENT}% advance to start work
              </span>
              <span className="font-mono font-bold text-sm">
                Advance: {formatPrice(advanceAmount)}
                <span className="ml-2 font-normal text-xs text-[#c7b7a3]">
                  (of {formatPrice(order.quote.total)})
                </span>
              </span>
            </div>
          );
        })()}

        <div className="flex flex-col gap-3.5 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-sm font-bold text-[#561c24]">{order.id}</span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[10px] font-bold tracking-[0.12em] uppercase ${
                  STATUS_BADGE_STYLE[order.status]
                }`}
              >
                {isRejected || isDeclined ? (
                  <XCircle className="h-3 w-3" />
                ) : isQuoted ? (
                  <Tag className="h-3 w-3" />
                ) : PAID_STATUSES.includes(order.status) ? (
                  <CheckCircle2 className="h-3 w-3" />
                ) : (
                  <Clock className="h-3 w-3" />
                )}
                {order.status}
              </span>
            </div>
            <p className="text-xs text-[#6d2932]">
              Requested{' '}
              {new Date(order.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}{' '}
              &bull; {order.items.reduce((s, i) => s + i.quantity, 0)} item(s) &bull;{' '}
              {order.estimatedDelivery}
            </p>
          </div>

          <div className="flex items-center justify-between gap-4 sm:justify-end">
            {order.quote ? (
              <div className="text-right">
                <p className="text-[10px] uppercase tracking-[0.12em] text-[#6d2932]">
                  {PAID_STATUSES.includes(order.status) ? 'Final Total' : 'Quoted Price'}
                </p>
                <span className="text-lg font-bold text-[#561c24]">
                  {formatPrice(order.quote.total)}
                </span>
              </div>
            ) : (
              <span className="rounded-full bg-[#c7b7a3]/50 px-3 py-1 text-[11px] font-semibold text-[#561c24]">
                {isRejected ? 'Rejected' : 'Quote Pending'}
              </span>
            )}
            <button
              type="button"
              onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#c7b7a3] bg-[#E8d8c4] px-4 py-2 text-xs font-semibold text-[#561c24] transition hover:border-[#561c24]"
            >
              Details
              {isExpanded ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Quote Action Callout for Quoted Orders */}
        {isQuoted && order.quote && (() => {
          const { advanceAmount, remainingAmount } = getPaymentBreakdown(order.quote.total);
          return (
          <div className="border-t border-[#561c24]/20 bg-[#E8d8c4]/75 px-5 py-4 sm:px-6 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="text-xs space-y-1">
                <p className="font-bold uppercase tracking-[0.12em] text-[#6d2932]">
                  Studio Quote Breakdown
                </p>
                <p className="text-[#561c24]">
                  Order Price: <strong>{formatPrice(order.quote.itemsPrice)}</strong>
                  {order.quote.discountPercent && order.quote.discountPercent > 0 ? (
                    <>
                      {' '}
                      −{' '}
                      <strong className="inline-flex items-center gap-1 text-[#6d2932]">
                        {formatPrice(order.quote.discountAmount ?? 0)} (Lucky Spin{' '}
                        {order.quote.discountPercent}% OFF)
                      </strong>
                    </>
                  ) : null}{' '}
                  + Shipping:{' '}
                  {order.quote.freeShippingRewardApplied ? (
                    <strong className="inline-flex items-center gap-1 text-[#561c24]">
                      {order.quote.waivedShippingFee ? (
                        <span className="line-through opacity-55 font-normal">
                          {formatPrice(order.quote.waivedShippingFee)}
                        </span>
                      ) : null}
                      FREE (Legacy Reward)
                    </strong>
                  ) : (
                    <strong>{formatPrice(order.quote.shippingFee)}</strong>
                  )}{' '}
                  = <strong className="text-sm">{formatPrice(order.quote.total)}</strong>
                </p>
                <p className="text-[#561c24]">
                  <strong>{ADVANCE_PERCENT}% Advance to Start Work:</strong>{' '}
                  <strong className="text-sm text-[#561c24]">
                    {formatPrice(advanceAmount)}
                  </strong>{' '}
                  <span className="text-[#6d2932]">
                    &bull; Remaining {100 - ADVANCE_PERCENT}% Balance:{' '}
                    <strong>{formatPrice(remainingAmount)}</strong>
                  </span>
                </p>
                <p className="text-[#6d2932]">
                  Timeline: <strong>{order.quote.estimatedDelivery}</strong>
                </p>
                {order.quote.adminNote && (
                  <p className="italic text-[#561c24] pt-0.5">
                    Studio note: &ldquo;{order.quote.adminNote}&rdquo;
                  </p>
                )}
              </div>

              {!isConfirming && !isDeclining && (
                <div className="flex flex-wrap gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openConfirmForm(order)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#561c24] px-5 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase text-[#E8d8c4] shadow transition hover:bg-[#6d2932]"
                  >
                    <QrCode className="h-3.5 w-3.5" /> Pay {ADVANCE_PERCENT}% &amp; Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => openDeclineForm(order)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#561c24]/40 px-4 py-2.5 text-xs font-semibold tracking-[0.1em] uppercase text-[#561c24] transition hover:bg-[#c7b7a3]/50"
                  >
                    Decline
                  </button>
                </div>
              )}
            </div>

            {/* Inline Final Confirmation + 50% Advance QR Payment Form */}
            {isConfirming && (
              <form
                onSubmit={(e) => handleConfirmOrder(e, order)}
                noValidate
                className="rounded-2xl border border-[#561c24]/35 bg-[#f3e8d8] p-4 sm:p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="font-display text-2xl font-semibold text-[#561c24]">
                      Pay {ADVANCE_PERCENT}% Advance &bull; {formatPrice(advanceAmount)}
                    </h4>
                    <p className="mt-0.5 text-xs text-[#6d2932]">
                      Total quote is <strong>{formatPrice(order.quote.total)}</strong>. Pay{' '}
                      <strong>{formatPrice(advanceAmount)}</strong> now to start the work;
                      remaining <strong>{formatPrice(remainingAmount)}</strong> must be paid{' '}
                      {order.hasPhysicalItems
                        ? 'before your order is out for shipping.'
                        : 'before final file delivery.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setQuoteAction(null)}
                    className="rounded-full p-1 text-[#6d2932] hover:bg-[#c7b7a3]/50"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* 50% Payment Split Summary */}
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2 rounded-2xl border border-[#c7b7a3] bg-[#E8d8c4]/70 p-2 sm:p-3 text-center">
                  <div className="min-w-0 py-1">
                    <p className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.06em] sm:tracking-[0.1em] text-[#6d2932]">
                      Total Quote
                    </p>
                    <p className="font-mono text-xs sm:text-sm font-bold text-[#561c24] truncate">
                      {formatPrice(order.quote.total)}
                    </p>
                  </div>
                  <div className="min-w-0 rounded-xl bg-[#561c24] px-1 py-1.5 text-[#E8d8c4]">
                    <p className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.06em] sm:tracking-[0.1em] text-[#c7b7a3]">
                      Pay Now ({ADVANCE_PERCENT}%)
                    </p>
                    <p className="font-mono text-xs sm:text-sm font-bold truncate">
                      {formatPrice(advanceAmount)}
                    </p>
                  </div>
                  <div className="min-w-0 py-1">
                    <p className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.06em] sm:tracking-[0.1em] text-[#6d2932]">
                      Balance Later
                    </p>
                    <p className="font-mono text-xs sm:text-sm font-bold text-[#561c24] truncate">
                      {formatPrice(remainingAmount)}
                    </p>
                  </div>
                </div>

                {renderPaymentMethodFields(advanceAmount, `${ADVANCE_PERCENT}% Advance`)}

                <FormField label="Final Note for Studio (Optional)">
                  <input
                    type="text"
                    value={customerNote}
                    onChange={(e) => setCustomerNote(e.target.value)}
                    placeholder="Any final confirmation note..."
                    className={inputBaseClasses(false)}
                  />
                </FormField>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-full bg-[#561c24] px-6 py-3 text-xs font-bold tracking-[0.14em] uppercase text-[#E8d8c4] hover:bg-[#6d2932]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {paymentMethod === 'upi'
                      ? `Submit UTR & Confirm • ${formatPrice(advanceAmount)}`
                      : `Pay ${ADVANCE_PERCENT}% & Confirm • ${formatPrice(advanceAmount)}`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuoteAction(null)}
                    className="rounded-full border border-[#561c24]/40 px-4 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-[#561c24]"
                  >
                    Cancel
                  </button>
                </div>

                {paymentMethod === 'upi' && (
                  <p className="text-[11px] text-[#6d2932]">
                    Our studio will verify your UTR and begin crafting your order. Remaining{' '}
                    {formatPrice(remainingAmount)} must be paid{' '}
                    {order.hasPhysicalItems
                      ? 'before your order is out for shipping.'
                      : 'before final file delivery.'}
                  </p>
                )}
              </form>
            )}

            {/* Inline Decline Quote Form */}
            {isDeclining && (
              <form
                onSubmit={(e) => handleDeclineOrder(e, order)}
                className="rounded-2xl border border-[#c7b7a3] bg-[#f3e8d8] p-4 space-y-3"
              >
                <p className="text-sm font-semibold text-[#561c24]">
                  Decline this price quote?
                </p>
                <input
                  type="text"
                  value={declineReason}
                  onChange={(e) => setDeclineReason(e.target.value)}
                  placeholder="Optional reason (e.g., over budget, changed plan)"
                  className={inputBaseClasses(false)}
                />
                <div className="flex gap-2.5">
                  <button
                    type="submit"
                    className="rounded-full bg-[#3d1218] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#E8d8c4]"
                  >
                    Yes, Decline Quote
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuoteAction(null)}
                    className="rounded-full border border-[#561c24]/40 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#561c24]"
                  >
                    Keep Quote
                  </button>
                </div>
              </form>
            )}
          </div>
          );
        })()}

        {/* Remaining 50% Balance Payment Callout (Required before shipping) */}
        {needsBalancePayment && order.quote && (() => {
          const breakdown = getPaymentBreakdown(order.quote.total);
          const advance = order.advanceAmount ?? breakdown.advanceAmount;
          const balance = order.remainingAmount ?? breakdown.remainingAmount;
          return (
            <div className="border-t border-[#561c24]/25 bg-[#E8d8c4]/85 px-5 py-4 sm:px-6 space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-xs space-y-1">
                  <p className="font-bold uppercase tracking-[0.12em] text-[#561c24]">
                    Remaining {100 - ADVANCE_PERCENT}% Balance Required Before{' '}
                    {order.hasPhysicalItems ? 'Shipping' : 'Final Delivery'}
                  </p>
                  <p className="text-[#6d2932]">
                    {ADVANCE_PERCENT}% advance paid:{' '}
                    <strong className="text-[#561c24]">{formatPrice(advance)}</strong>
                    {order.utrNumber ? ` (UTR: ${order.utrNumber})` : ''} &bull; Balance
                    due:{' '}
                    <strong className="font-mono text-sm text-[#561c24]">
                      {formatPrice(balance)}
                    </strong>
                  </p>
                </div>
                {!isPayingBalance && (
                  <button
                    type="button"
                    onClick={() => openBalanceForm(order)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#561c24] px-5 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase text-[#E8d8c4] shadow transition hover:bg-[#6d2932]"
                  >
                    <QrCode className="h-3.5 w-3.5" /> Pay Balance &bull;{' '}
                    {formatPrice(balance)}
                  </button>
                )}
              </div>

              {isPayingBalance && (
                <form
                  onSubmit={(e) => handlePayBalance(e, order)}
                  noValidate
                  className="rounded-2xl border border-[#561c24]/35 bg-[#f3e8d8] p-4 sm:p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="font-display text-2xl font-semibold text-[#561c24]">
                        Pay Remaining {100 - ADVANCE_PERCENT}% Balance &bull;{' '}
                        {formatPrice(balance)}
                      </h4>
                      <p className="mt-0.5 text-xs text-[#6d2932]">
                        {order.hasPhysicalItems
                          ? 'Complete this payment so your order can be dispatched for shipping.'
                          : 'Complete this payment to receive your final digital files.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setQuoteAction(null)}
                      className="rounded-full p-1 text-[#6d2932] hover:bg-[#c7b7a3]/50"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {renderPaymentMethodFields(balance, `${100 - ADVANCE_PERCENT}% Balance`)}

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-full bg-[#561c24] px-6 py-3 text-xs font-bold tracking-[0.14em] uppercase text-[#E8d8c4] hover:bg-[#6d2932]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {paymentMethod === 'upi'
                        ? `Submit Balance UTR • ${formatPrice(balance)}`
                        : `Pay Balance • ${formatPrice(balance)}`}
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuoteAction(null)}
                      className="rounded-full border border-[#561c24]/40 px-4 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-[#561c24]"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          );
        })()}

        {/* Full Payment Settled Strip */}
        {order.quote && order.balancePaid && (order.status === 'Confirmed' || order.status === 'Processing') && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#561c24]/15 bg-[#561c24]/8 px-5 py-2.5 text-xs text-[#561c24] sm:px-6">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#561c24]" />
              Full payment complete —{' '}
              {order.hasPhysicalItems ? 'cleared for shipping' : 'cleared for final delivery'}
            </span>
            {order.balanceUtrNumber && (
              <span className="font-mono text-[11px] font-bold">
                Balance UTR: {order.balanceUtrNumber}
              </span>
            )}
          </div>
        )}

        {/* Rejection Reason Banner */}
        {isRejected && order.rejectionReason && (
          <div className="border-t border-[#3d1218]/20 bg-[#3d1218]/8 px-5 py-3.5 text-xs text-[#3d1218] sm:px-6">
            <strong>Studio update (Rejected):</strong> {order.rejectionReason}
          </div>
        )}

        {/* Thumbnail Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#c7b7a3]/60 bg-[#E8d8c4]/45 px-5 py-3.5 sm:px-6">
          <div className="flex items-center gap-2 overflow-x-auto">
            {order.items.map((item) => (
              <div
                key={item.productId}
                className="flex items-center gap-2 rounded-xl border border-[#c7b7a3]/70 bg-[#f3e8d8] p-1.5 pr-3 shrink-0"
              >
                <div className="h-10 w-10 overflow-hidden rounded-lg">
                  <ProductArtwork artwork={item.artwork} alt={item.name} />
                </div>
                <div className="text-xs leading-tight">
                  <p className="font-semibold text-[#561c24] max-w-[140px] truncate">
                    {item.name}
                  </p>
                  <p className="text-[10px] text-[#6d2932]">×{item.quantity}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {canMarkReceived && (
              <button
                type="button"
                onClick={() => {
                  updateOrderStatus(order.id, 'Delivered');
                  setTab('completed');
                  navigate({ name: 'profile', tab: 'completed' }, false);
                  setReviewOrderId(order.id);
                }}
                className="rounded-full bg-[#561c24] px-4 py-1.5 text-[11px] font-semibold tracking-[0.1em] uppercase text-[#E8d8c4] transition hover:bg-[#6d2932]"
              >
                Mark as Received
              </button>
            )}
            {isClosedTab && (
              <button
                type="button"
                onClick={() => handleReorder(order)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#561c24]/40 px-4 py-1.5 text-[11px] font-semibold tracking-[0.1em] uppercase text-[#561c24] transition hover:bg-[#561c24] hover:text-[#E8d8c4]"
              >
                <RotateCcw className="h-3 w-3" /> Request Again
              </button>
            )}
          </div>
        </div>

        {/* Cute Floral Envelope Review Invite / Keepsake Receipt for Delivered Orders */}
        <OrderReviewEnvelopeCard
          order={order}
          onOpenEnvelope={(target) => setReviewOrderId(target.id)}
        />

        {/* Expanded Timeline & Details */}
        {isExpanded && (
          <div className="border-t border-[#c7b7a3] bg-[#f3e8d8] p-5 sm:p-6 space-y-5">
            {!isRejected && !isDeclined && (
              <div>
                <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#6d2932] mb-3">
                  Order Journey
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-x-2 gap-y-3">
                  {PROGRESS_STEPS.map((step, i) => {
                    const done = i <= stepIndex;
                    return (
                      <div key={step} className="text-center">
                        <div
                          className={`mx-auto h-2 w-full rounded-full ${
                            done ? 'bg-[#561c24]' : 'bg-[#c7b7a3]/55'
                          }`}
                        />
                        <span
                          className={`mt-1.5 block text-[9px] font-semibold uppercase tracking-[0.06em] ${
                            done ? 'text-[#561c24]' : 'text-[#6d2932]/50'
                          }`}
                        >
                          {step}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-[#c7b7a3]/80 bg-[#E8d8c4]/45 p-4 text-xs">
              <p className="flex items-center gap-1.5 font-semibold uppercase tracking-[0.14em] text-[#6d2932]">
                <MessageSquareText className="h-3.5 w-3.5" /> Your Order Description
              </p>
              <p className="mt-2 leading-relaxed text-[#561c24] whitespace-pre-line">
                {order.orderDescription}
              </p>
              {order.items.some((i) => i.customDescription) && (
                <div className="mt-3 pt-3 border-t border-[#c7b7a3]/60 space-y-1.5">
                  {order.items
                    .filter((i) => i.customDescription)
                    .map((i) => (
                      <p key={i.productId} className="text-[#561c24]">
                        <strong>{i.name}:</strong> &ldquo;{i.customDescription}&rdquo;
                      </p>
                    ))}
                </div>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 text-xs">
              <div className="rounded-2xl border border-[#c7b7a3]/80 bg-[#E8d8c4]/55 p-4">
                <p className="font-semibold uppercase tracking-[0.14em] text-[#6d2932]">
                  {order.shippingAddress ? 'Delivery Address' : 'Digital Recipient'}
                </p>
                {order.shippingAddress ? (
                  <p className="mt-2 leading-relaxed text-[#561c24]">
                    {order.shippingAddress.fullName}
                    <br />
                    {order.shippingAddress.addressLine1}
                    {order.shippingAddress.addressLine2
                      ? `, ${order.shippingAddress.addressLine2}`
                      : ''}
                    <br />
                    {order.shippingAddress.city}, {order.shippingAddress.state} -{' '}
                    {order.shippingAddress.postalCode}
                    <br />
                    {order.shippingAddress.country} &bull; {order.shippingAddress.phone}
                  </p>
                ) : (
                  <p className="mt-2 text-[#561c24]">{order.contactEmail}</p>
                )}
              </div>

              <div className="rounded-2xl border border-[#c7b7a3]/80 bg-[#E8d8c4]/55 p-4 space-y-1.5">
                <p className="font-semibold uppercase tracking-[0.14em] text-[#6d2932] mb-2">
                  Quote &amp; Payment
                </p>
                {order.quote ? (
                  <>
                    <div className="flex justify-between">
                      <span>Items Price</span>
                      <span>{formatPrice(order.quote.itemsPrice)}</span>
                    </div>
                    {order.quote.discountPercent && order.quote.discountPercent > 0 ? (
                      <div className="flex justify-between font-semibold text-[#6d2932]">
                        <span>Lucky Spin ({order.quote.discountPercent}% OFF)</span>
                        <span>−{formatPrice(order.quote.discountAmount ?? 0)}</span>
                      </div>
                    ) : null}
                    <div className="flex justify-between">
                      <span>Shipping</span>
                      <span>
                        {order.quote.freeShippingRewardApplied
                          ? 'FREE (Legacy Reward)'
                          : order.quote.shippingFee === 0
                          ? 'Free'
                          : formatPrice(order.quote.shippingFee)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-[#c7b7a3] pt-1.5 font-bold">
                      <span>Total</span>
                      <span>{formatPrice(order.quote.total)}</span>
                    </div>
                    {(() => {
                      const breakdown = getPaymentBreakdown(order.quote.total);
                      const advance = order.advanceAmount ?? breakdown.advanceAmount;
                      const balance = order.remainingAmount ?? breakdown.remainingAmount;
                      return (
                        <>
                          <div className="flex justify-between text-[#561c24]">
                            <span>{ADVANCE_PERCENT}% Advance{PAID_STATUSES.includes(order.status) ? ' Paid' : ' Due'}</span>
                            <span className="font-mono font-semibold">{formatPrice(advance)}</span>
                          </div>
                          <div className="flex justify-between text-[#6d2932]">
                            <span>
                              Remaining {100 - ADVANCE_PERCENT}%{' '}
                              {order.balancePaid
                                ? 'Paid'
                                : order.hasPhysicalItems
                                ? '(Due before shipping)'
                                : '(Due before delivery)'}
                            </span>
                            <span className="font-mono font-semibold">{formatPrice(balance)}</span>
                          </div>
                        </>
                      );
                    })()}
                    {order.utrNumber && (
                      <div className="flex items-center justify-between gap-2 rounded-xl bg-[#f3e8d8] border border-[#c7b7a3] px-2.5 py-1.5 mt-1">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#6d2932]">
                          Advance UTR
                        </span>
                        <span className="font-mono text-[11px] font-bold text-[#561c24]">
                          {order.utrNumber}
                        </span>
                      </div>
                    )}
                    {order.balanceUtrNumber && (
                      <div className="flex items-center justify-between gap-2 rounded-xl bg-[#f3e8d8] border border-[#c7b7a3] px-2.5 py-1.5 mt-1">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#6d2932]">
                          Balance UTR
                        </span>
                        <span className="font-mono text-[11px] font-bold text-[#561c24]">
                          {order.balanceUtrNumber}
                        </span>
                      </div>
                    )}
                    {order.paymentLabel && !order.utrNumber && (
                      <p className="text-[11px] text-[#6d2932]">{order.paymentLabel}</p>
                    )}
                    {order.quote.adminNote && (
                      <p className="pt-1 italic text-[#6d2932]">
                        Studio note: &ldquo;{order.quote.adminNote}&rdquo;
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-[#6d2932]">
                    {isRejected
                      ? 'Order request was rejected before quoting.'
                      : 'Awaiting price quote from the Handmade Bliss studio.'}
                  </p>
                )}
              </div>
            </div>

            {order.customerNote && (
              <p className="text-xs italic text-[#6d2932]">
                Your note: &ldquo;{order.customerNote}&rdquo;
              </p>
            )}

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => openUserChat(order.id)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#561c24]/30 bg-[#E8d8c4] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#561c24] transition hover:bg-[#561c24] hover:text-[#E8d8c4]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Chat about this order
              </button>
            </div>
          </div>
        )}
      </motion.article>
    );
  };

  return (
    <div className="min-h-screen bg-[#E8d8c4] text-[#561c24] pt-[60px] sm:pt-[68px] pb-16 sm:pb-20">
      {/* Header Band */}
      <section className="bg-[#561c24] text-[#E8d8c4] py-8 sm:py-12 px-4 sm:px-6 linen-texture linen-texture-dark">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col gap-5 sm:gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
              <div className="flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-full border-2 border-[#c7b7a3]/60 bg-[#6d2932] font-display text-2xl sm:text-3xl font-semibold text-[#E8d8c4]">
                {currentUser.fullName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <h1 className="font-display text-2xl min-[380px]:text-3xl sm:text-4xl font-semibold truncate">
                  {currentUser.fullName}
                </h1>
                <p className="text-xs text-[#c7b7a3] truncate">{currentUser.email}</p>
                <p className="mt-1 text-[10px] tracking-[0.18em] uppercase text-[#c7b7a3]/80">
                  Member since{' '}
                  {new Date(currentUser.createdAt).toLocaleDateString('en-IN', {
                    month: 'short',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center">
              <button
                type="button"
                onClick={() => openUserChat(null)}
                className="inline-flex items-center gap-2 rounded-full bg-[#E8d8c4] px-5 py-2.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#561c24] shadow-md transition hover:bg-[#f3e8d8]"
              >
                <MessageCircle className="h-3.5 w-3.5" /> Chat with Studio
                {userUnreadChatCount > 0 && (
                  <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#561c24] px-1.5 font-mono text-[10px] font-bold text-[#E8d8c4]">
                    {userUnreadChatCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-2 rounded-full border border-[#c7b7a3]/40 px-5 py-2.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#E8d8c4] transition hover:bg-[#6d2932]"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign Out
              </button>
            </div>
          </div>

          {/* Stats Strip */}
          <div className="mt-7 sm:mt-8 grid grid-cols-3 gap-2 sm:gap-4 max-w-xl">
            {[
              { label: 'Active Requests', val: placedOrders.length },
              { label: 'Closed Orders', val: completedOrders.length },
              { label: 'Confirmed Spend', val: formatPrice(totalSpent) },
            ].map((stat) => (
              <div
                key={stat.label}
                className="min-w-0 rounded-2xl border border-[#c7b7a3]/25 bg-[#6d2932]/55 px-2 py-2.5 sm:px-4 sm:py-3 text-center"
              >
                <p className="font-display text-lg min-[380px]:text-xl sm:text-3xl font-semibold truncate">
                  {stat.val}
                </p>
                <p className="text-[9px] sm:text-[10px] tracking-[0.08em] sm:tracking-[0.14em] uppercase text-[#c7b7a3] leading-tight">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          {/* Lucky Spin Order Streak Line */}
          <OrderStreakLine
            streak={userStreak}
            variant="dark"
            className="mt-5 max-w-2xl"
            onOpenWheel={() => setSpinModalOpen(true)}
          />

          {/* Tabs */}
          <div className="mt-7 sm:mt-8 -mx-4 px-4 sm:mx-0 sm:px-0 flex flex-nowrap sm:flex-wrap gap-2 sm:gap-2.5 overflow-x-auto sm:overflow-visible no-scrollbar pb-1">
            {[
              { id: 'profile' as const, label: 'Profile', icon: UserIcon, badge: 0, badgeLabel: '' },
              {
                id: 'placed' as const,
                label: `Placed Orders (${placedOrders.length})`,
                icon: PackageCheck,
                badge: quotedOrdersCount,
                badgeLabel: `quote${quotedOrdersCount > 1 ? 's' : ''}`,
              },
              {
                id: 'completed' as const,
                label: `Completed & Closed (${completedOrders.length})`,
                icon: CheckCircle2,
                badge: unreviewedDeliveredCount,
                badgeLabel: 'note',
              },
            ].map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTab(t.id);
                    navigate({ name: 'profile', tab: t.id }, false);
                  }}
                  className={`shrink-0 whitespace-nowrap inline-flex items-center gap-2 rounded-full px-4 sm:px-5 py-2 sm:py-2.5 text-xs font-semibold tracking-[0.1em] sm:tracking-[0.12em] uppercase transition ${
                    active
                      ? 'bg-[#E8d8c4] text-[#561c24] shadow-md'
                      : 'border border-[#c7b7a3]/35 bg-[#6d2932]/45 text-[#E8d8c4] hover:bg-[#6d2932]'
                  }`}
                >
                  <t.icon className="h-3.5 w-3.5" />
                  {t.label}
                  {t.badge > 0 && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        t.id === 'completed'
                          ? 'bg-[#f2cbd3] text-[#561c24]'
                          : 'bg-[#561c24] text-[#E8d8c4]'
                      }`}
                    >
                      {t.id === 'completed' && <Mail className="h-2.5 w-2.5" />}
                      {t.badge} {t.badgeLabel}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Content Area */}
      <section className="mx-auto max-w-6xl px-4 sm:px-8 pt-7 sm:pt-10">
        {tab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            noValidate
            className="grid gap-6 lg:grid-cols-12"
          >
            <div className="lg:col-span-6 rounded-3xl border border-[#c7b7a3] bg-[#f3e8d8] p-4 sm:p-7 space-y-4">
              <div className="flex items-center gap-2.5 pb-3 border-b border-[#c7b7a3]/70">
                <UserIcon className="h-5 w-5 text-[#6d2932]" />
                <h2 className="font-display text-2xl font-semibold">Personal Details</h2>
              </div>

              <FormField label="Full Name" required error={errors.fullName}>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    setErrors((p) => ({ ...p, fullName: undefined }));
                  }}
                  className={inputBaseClasses(Boolean(errors.fullName))}
                />
              </FormField>

              <FormField label="Email Address" hint="Account email cannot be changed.">
                <input
                  type="email"
                  value={currentUser.email}
                  disabled
                  className={`${inputBaseClasses(false)} opacity-65 cursor-not-allowed`}
                />
              </FormField>

              <FormField label="Mobile Number" required error={errors.phone}>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setErrors((p) => ({ ...p, phone: undefined }));
                  }}
                  placeholder="+91 98765 43210"
                  className={inputBaseClasses(Boolean(errors.phone))}
                />
              </FormField>
            </div>

            <div className="lg:col-span-6 rounded-3xl border border-[#c7b7a3] bg-[#f3e8d8] p-4 sm:p-7 space-y-4">
              <div className="flex items-center gap-2.5 pb-3 border-b border-[#c7b7a3]/70">
                <MapPin className="h-5 w-5 text-[#6d2932]" />
                <h2 className="font-display text-2xl font-semibold">
                  Saved Delivery Address
                </h2>
              </div>

              <FormField label="House / Flat / Street Address" error={errors.addressLine1}>
                <input
                  type="text"
                  value={addressLine1}
                  onChange={(e) => {
                    setAddressLine1(e.target.value);
                    setErrors((p) => ({ ...p, addressLine1: undefined }));
                  }}
                  placeholder="Flat number, building, street name"
                  className={inputBaseClasses(Boolean(errors.addressLine1))}
                />
              </FormField>

              <FormField label="Landmark / Area (Optional)">
                <input
                  type="text"
                  value={addressLine2}
                  onChange={(e) => setAddressLine2(e.target.value)}
                  placeholder="Near landmark or locality"
                  className={inputBaseClasses(false)}
                />
              </FormField>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="City" error={errors.city}>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => {
                      setCity(e.target.value);
                      setErrors((p) => ({ ...p, city: undefined }));
                    }}
                    className={inputBaseClasses(Boolean(errors.city))}
                  />
                </FormField>
                <FormField label="State" error={errors.stateVal}>
                  <input
                    type="text"
                    value={stateVal}
                    onChange={(e) => {
                      setStateVal(e.target.value);
                      setErrors((p) => ({ ...p, stateVal: undefined }));
                    }}
                    className={inputBaseClasses(Boolean(errors.stateVal))}
                  />
                </FormField>
                <FormField label="PIN Code" error={errors.postalCode}>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={postalCode}
                    onChange={(e) => {
                      setPostalCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                      setErrors((p) => ({ ...p, postalCode: undefined }));
                    }}
                    placeholder="6-digit PIN code"
                    className={`${inputBaseClasses(Boolean(errors.postalCode))} font-mono`}
                  />
                </FormField>
                <FormField label="Country" error={errors.country}>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => {
                      setCountry(e.target.value);
                      setErrors((p) => ({ ...p, country: undefined }));
                    }}
                    className={inputBaseClasses(Boolean(errors.country))}
                  />
                </FormField>
              </div>
            </div>

            <div className="lg:col-span-12 flex justify-end">
              <button
                type="submit"
                className="w-full sm:w-auto justify-center inline-flex items-center gap-2 rounded-full bg-[#561c24] px-8 py-3.5 text-xs font-semibold tracking-[0.16em] uppercase text-[#E8d8c4] shadow-lg transition hover:bg-[#6d2932]"
              >
                <Save className="h-4 w-4" /> Save Profile Changes
              </button>
            </div>
          </form>
        )}

        {tab === 'placed' && (
          <div className="space-y-5">
            {placedOrders.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#c7b7a3] bg-[#f3e8d8] px-6 py-16 text-center">
                <PackageCheck className="mx-auto h-10 w-10 text-[#6d2932]/65" />
                <h3 className="mt-4 font-display text-3xl font-semibold">
                  No active order requests
                </h3>
                <p className="mt-2 text-sm text-[#6d2932]">
                  Describe how you want a custom piece, and track your review &amp; price
                  quote right here.
                </p>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'category', category: 'all' })}
                  className="mt-6 rounded-full bg-[#561c24] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#E8d8c4]"
                >
                  Browse Products
                </button>
              </div>
            ) : (
              placedOrders.map((order) => renderOrderCard(order, false))
            )}
          </div>
        )}

        {tab === 'completed' && (
          <div className="space-y-5">
            {completedOrders.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#c7b7a3] bg-[#f3e8d8] px-6 py-16 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#6d2932]/65" />
                <h3 className="mt-4 font-display text-3xl font-semibold">
                  No completed or closed orders yet
                </h3>
                <p className="mt-2 text-sm text-[#6d2932]">
                  Delivered, completed, rejected, and declined orders appear here.
                </p>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'category', category: 'all' })}
                  className="mt-6 rounded-full bg-[#561c24] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#E8d8c4]"
                >
                  Browse Products
                </button>
              </div>
            ) : (
              completedOrders.map((order) => renderOrderCard(order, true))
            )}
          </div>
        )}
      </section>

      {/* Lucky Spin Discount Wheel Modal */}
      <LuckySpinWheelModal
        open={spinModalOpen}
        onClose={() => setSpinModalOpen(false)}
        canSpin={userStreak.canSpin}
        remainingForReward={userStreak.remainingForReward}
        targetOrders={userStreak.target}
        activeReward={userStreak.activeReward}
        onSpinWin={spinLuckyWheel}
      />

      {/* Cute Floral Envelope Review Modal */}
      <ReviewEnvelopeModal
        order={userOrders.find((o) => o.id === reviewOrderId) ?? null}
        onClose={() => setReviewOrderId(null)}
        onSubmit={submitOrderReview}
      />

      {/* Enlarged UPI QR Lightbox */}
      {qrZoomOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3d1218]/75 p-4 backdrop-blur-xs"
          onClick={() => setQrZoomOpen(false)}
        >
          <div
            className="relative w-full max-w-sm rounded-3xl border border-[#c7b7a3] bg-[#f3e8d8] p-5 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setQrZoomOpen(false)}
              aria-label="Close QR preview"
              className="absolute right-4 top-4 rounded-full p-1.5 text-[#561c24] hover:bg-[#c7b7a3]/50"
            >
              <X className="h-4 w-4" />
            </button>
            <p className="font-display text-2xl font-semibold text-[#561c24]">
              Scan to Pay {ADVANCE_PERCENT}% Advance
            </p>
            <div className="mt-4 overflow-hidden rounded-2xl border border-[#c7b7a3] bg-white p-2">
              <img
                src={PAYMENT_QR_IMAGE}
                alt="Handmade Bliss Paytm UPI Payment QR Code"
                className="mx-auto w-full max-w-[300px] object-contain"
              />
            </div>
            <p className="mt-3 font-mono text-xs font-bold text-[#561c24]">
              {STUDIO_UPI_ID}
            </p>
            <p className="mt-1 text-[11px] text-[#6d2932]">
              After paying, enter your UTR / UPI Ref. No. to confirm your order.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
