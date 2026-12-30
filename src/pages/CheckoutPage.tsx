import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Download,
  Gift,
  Lock,
  MessageSquareText,
  Send,
  ShieldCheck,
  Sparkles,
  Tag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { FormField, inputBaseClasses } from '../components/ui/FormField';
import { ProductArtwork } from '../components/ProductArtwork';
import { LuckySpinWheelModal } from '../components/LuckySpinWheelModal';
import {
  FieldErrors,
  validateEmail,
  validateFullName,
  validatePhone,
  validatePostalCode,
  validateRequired,
} from '../utils/validation';

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    hasPhysicalItems,
    currentUser,
    userStreak,
    spinLuckyWheel,
    navigate,
    openAuthModal,
    updateItemDescription,
    submitOrderRequest,
  } = useStore();
  const [spinModalOpen, setSpinModalOpen] = useState(false);

  const [contactEmail, setContactEmail] = useState(currentUser?.email ?? '');
  const [fullName, setFullName] = useState(
    currentUser?.savedAddress?.fullName ?? currentUser?.fullName ?? ''
  );
  const [phone, setPhone] = useState(
    currentUser?.savedAddress?.phone ?? currentUser?.phone ?? ''
  );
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

  const [giftWrap, setGiftWrap] = useState(false);
  const [orderDescription, setOrderDescription] = useState('');
  const [preferredDeadline, setPreferredDeadline] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    if (!currentUser) {
      openAuthModal(
        'login',
        'Please sign in before submitting your custom order request.',
        { name: 'checkout' }
      );
    }
  }, [currentUser, openAuthModal]);

  if (!currentUser) {
    return (
      <div className="min-h-[80vh] bg-[#E8d8c4] pt-36 pb-20 px-6 text-center text-[#561c24]">
        <div className="mx-auto max-w-md rounded-3xl border border-[#c7b7a3] bg-[#f3e8d8] p-10">
          <Lock className="mx-auto h-10 w-10 text-[#6d2932]" />
          <h1 className="mt-4 font-display text-3xl font-semibold">Sign In Required</h1>
          <p className="mt-2 text-sm text-[#6d2932]">
            Please sign in or create an account to submit your custom order request and
            receive your price quote.
          </p>
          <button
            type="button"
            onClick={() =>
              openAuthModal('login', 'Sign in before submitting your order request.', {
                name: 'checkout',
              })
            }
            className="mt-6 rounded-full bg-[#561c24] px-7 py-3 text-xs font-semibold tracking-[0.16em] uppercase text-[#E8d8c4] hover:bg-[#6d2932]"
          >
            Sign In / Create Account
          </button>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-[80vh] bg-[#E8d8c4] pt-36 pb-20 px-6 text-center text-[#561c24]">
        <div className="mx-auto max-w-md rounded-3xl border border-[#c7b7a3] bg-[#f3e8d8] p-10">
          <h1 className="font-display text-3xl font-semibold">Your request bag is empty</h1>
          <p className="mt-2 text-sm text-[#6d2932]">
            Add Handmade, Digital, Resin, or Lippan products before describing your custom order.
          </p>
          <button
            type="button"
            onClick={() => navigate({ name: 'category', category: 'all' })}
            className="mt-6 rounded-full bg-[#561c24] px-7 py-3 text-xs font-semibold tracking-[0.16em] uppercase text-[#E8d8c4] hover:bg-[#6d2932]"
          >
            Browse All Products
          </button>
        </div>
      </div>
    );
  }

  const clearErr = (k: string) => {
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: FieldErrors = {
      contactEmail: validateEmail(contactEmail),
      fullName: validateFullName(fullName, 'Recipient name'),
      phone: validatePhone(phone),
      orderDescription: validateRequired(orderDescription, 'Order description', 10),
    };

    if (hasPhysicalItems) {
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

    if (Object.keys(clean).length > 0) {
      window.scrollTo({ top: 120, behavior: 'smooth' });
      return;
    }

    submitOrderRequest({
      fullName,
      contactPhone: phone,
      contactEmail,
      shippingAddress: hasPhysicalItems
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
        : undefined,
      giftWrap: hasPhysicalItems && giftWrap,
      orderDescription,
      preferredDeadline,
    });
  };

  const errorCount = Object.keys(errors).length;

  return (
    <div className="min-h-screen bg-[#E8d8c4] text-[#561c24] pt-[74px] sm:pt-[84px] pb-16 sm:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-8 pt-5 sm:pt-6">
        <button
          type="button"
          onClick={() => navigate({ name: 'category', category: 'all' })}
          className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] uppercase text-[#6d2932] hover:text-[#561c24]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Continue Browsing
        </button>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#6d2932]">
              Custom Order Request
            </p>
            <h1 className="font-display text-3xl min-[380px]:text-4xl sm:text-5xl font-semibold">
              Describe Your Order
            </h1>
          </div>
          <span className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-full bg-[#561c24]/10 px-3.5 py-1.5 text-xs font-medium text-[#561c24]">
            <ShieldCheck className="h-4 w-4" /> Signed in as {currentUser.fullName}
          </span>
        </div>

        {/* 3-Step Visual Explainer */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3 rounded-3xl border border-[#c7b7a3] bg-[#f3e8d8] p-4 sm:p-5">
          {[
            {
              icon: MessageSquareText,
              title: '1. You Describe',
              desc: 'Share exact colors, text, sizes & deadline. No payment now.',
              active: true,
            },
            {
              icon: Tag,
              title: '2. Studio Reviews & Quotes',
              desc: 'Studio accepts with a custom price or updates you with a reason.',
              active: false,
            },
            {
              icon: CheckCircle2,
              title: '3. Pay 50% & Confirm Order',
              desc: 'Scan QR to pay 50% advance, enter UTR & confirm to start work.',
              active: false,
            },
          ].map((step) => (
            <div
              key={step.title}
              className={`flex items-start gap-3 rounded-2xl p-3.5 ${
                step.active
                  ? 'bg-[#561c24] text-[#E8d8c4]'
                  : 'bg-[#E8d8c4]/70 text-[#561c24]'
              }`}
            >
              <step.icon className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.08em]">{step.title}</p>
                <p
                  className={`mt-0.5 text-[11px] leading-snug ${
                    step.active ? 'text-[#c7b7a3]' : 'text-[#6d2932]'
                  }`}
                >
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {errorCount > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            role="alert"
            className="mt-6 flex items-start gap-3 rounded-2xl bg-[#561c24] px-5 py-4 text-sm text-[#E8d8c4]"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">
                Please fix {errorCount} {errorCount === 1 ? 'field' : 'fields'} below before
                submitting your request.
              </p>
              <p className="mt-0.5 text-xs text-[#c7b7a3]">
                All required details are highlighted inline.
              </p>
            </div>
          </motion.div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Left Form Column */}
          <div className="lg:col-span-7 space-y-6">
            {/* 1. Describe How You Want Your Order */}
            <section className="rounded-3xl border border-[#c7b7a3] bg-[#f3e8d8] p-4 sm:p-7">
              <div className="flex items-center gap-3 pb-4 border-b border-[#c7b7a3]/70">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#561c24] text-xs font-bold text-[#E8d8c4]">
                  1
                </span>
                <div>
                  <h2 className="font-display text-2xl font-semibold">
                    How Should We Make Your Order?
                  </h2>
                  <p className="text-xs text-[#6d2932]">
                    Tell us your vision so our studio can quote an accurate custom price.
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                <FormField
                  label="Overall Order Description"
                  required
                  error={errors.orderDescription}
                  hint="Include theme, color palette, occasion, size preferences, names/text, quantity breakdown, or reference ideas."
                >
                  <textarea
                    rows={4}
                    value={orderDescription}
                    onChange={(e) => {
                      setOrderDescription(e.target.value);
                      clearErr('orderDescription');
                    }}
                    placeholder="Example: I'd like a burgundy & gold theme wedding gift hamper with couple initials 'A & R', handwritten note inside, and matching floral resin coasters. Needed for an engagement next Friday..."
                    className={inputBaseClasses(Boolean(errors.orderDescription))}
                  />
                </FormField>

                <FormField
                  label="Preferred Delivery / Needed-By Date (Optional)"
                  hint="Helps our studio confirm feasibility and turnaround time."
                >
                  <input
                    type="date"
                    value={preferredDeadline}
                    onChange={(e) => setPreferredDeadline(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className={inputBaseClasses(false)}
                  />
                </FormField>

                {/* Per-item descriptions */}
                <div className="pt-2 space-y-3">
                  <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#561c24]">
                    Item-by-Item Details (Optional)
                  </p>
                  {cart.map(({ product, quantity, customDescription }) => (
                    <div
                      key={product.id}
                      className="rounded-2xl border border-[#c7b7a3] bg-[#E8d8c4]/60 p-3.5 space-y-2"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-[#c7b7a3]">
                          <ProductArtwork artwork={product.artwork} alt={product.name} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-base font-semibold leading-tight truncate">
                            {product.name}
                          </p>
                          <p className="text-[11px] text-[#6d2932]">
                            Qty {quantity} &bull; {product.dimensionsOrFormat}
                          </p>
                        </div>
                      </div>
                      <textarea
                        rows={2}
                        value={customDescription}
                        onChange={(e) =>
                          updateItemDescription(product.id, e.target.value)
                        }
                        placeholder={`Specific instructions for ${product.name} (colors, text, shape, style...)`}
                        className="w-full rounded-xl border border-[#c7b7a3] bg-[#f3e8d8] px-3 py-2 text-base sm:text-xs text-[#561c24] placeholder:text-[#6d2932]/45 outline-none transition focus:border-[#561c24]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 2. Contact */}
            <section className="rounded-3xl border border-[#c7b7a3] bg-[#f3e8d8] p-4 sm:p-7">
              <div className="flex items-center gap-3 pb-4 border-b border-[#c7b7a3]/70">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#561c24] text-xs font-bold text-[#E8d8c4]">
                  2
                </span>
                <div>
                  <h2 className="font-display text-2xl font-semibold">Contact Details</h2>
                  <p className="text-xs text-[#6d2932]">
                    We&rsquo;ll reach you if we need clarifications before quoting.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <FormField label="Full Name" required error={errors.fullName}>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      clearErr('fullName');
                    }}
                    placeholder="Enter full name"
                    className={inputBaseClasses(Boolean(errors.fullName))}
                  />
                </FormField>

                <FormField label="Mobile Number" required error={errors.phone}>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      clearErr('phone');
                    }}
                    placeholder="+91 98765 43210"
                    className={inputBaseClasses(Boolean(errors.phone))}
                  />
                </FormField>

                <FormField
                  label="Email Address"
                  required
                  error={errors.contactEmail}
                  className="sm:col-span-2"
                >
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => {
                      setContactEmail(e.target.value);
                      clearErr('contactEmail');
                    }}
                    placeholder="you@example.com"
                    className={inputBaseClasses(Boolean(errors.contactEmail))}
                  />
                </FormField>
              </div>
            </section>

            {/* 3. Shipping OR Digital Notice */}
            <section className="rounded-3xl border border-[#c7b7a3] bg-[#f3e8d8] p-4 sm:p-7">
              <div className="flex items-center gap-3 pb-4 border-b border-[#c7b7a3]/70">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#561c24] text-xs font-bold text-[#E8d8c4]">
                  3
                </span>
                <div>
                  <h2 className="font-display text-2xl font-semibold">
                    {hasPhysicalItems ? 'Delivery Address (India)' : 'Digital Delivery'}
                  </h2>
                  <p className="text-xs text-[#6d2932]">
                    {hasPhysicalItems
                      ? 'Used by the studio to estimate shipping in your quote.'
                      : 'No shipping address needed for digital-only requests.'}
                  </p>
                </div>
              </div>

              {hasPhysicalItems ? (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <FormField
                    label="House / Flat / Street Address"
                    required
                    error={errors.addressLine1}
                    className="sm:col-span-2"
                  >
                    <input
                      type="text"
                      value={addressLine1}
                      onChange={(e) => {
                        setAddressLine1(e.target.value);
                        clearErr('addressLine1');
                      }}
                      placeholder="Flat number, building, street name"
                      className={inputBaseClasses(Boolean(errors.addressLine1))}
                    />
                  </FormField>

                  <FormField
                    label="Landmark / Area (Optional)"
                    className="sm:col-span-2"
                  >
                    <input
                      type="text"
                      value={addressLine2}
                      onChange={(e) => setAddressLine2(e.target.value)}
                      placeholder="Near landmark or locality"
                      className={inputBaseClasses(false)}
                    />
                  </FormField>

                  <FormField label="City" required error={errors.city}>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => {
                        setCity(e.target.value);
                        clearErr('city');
                      }}
                      placeholder="e.g., Pune"
                      className={inputBaseClasses(Boolean(errors.city))}
                    />
                  </FormField>

                  <FormField label="State" required error={errors.stateVal}>
                    <input
                      type="text"
                      value={stateVal}
                      onChange={(e) => {
                        setStateVal(e.target.value);
                        clearErr('stateVal');
                      }}
                      placeholder="e.g., Maharashtra"
                      className={inputBaseClasses(Boolean(errors.stateVal))}
                    />
                  </FormField>

                  <FormField label="PIN Code" required error={errors.postalCode}>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={postalCode}
                      onChange={(e) => {
                        setPostalCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                        clearErr('postalCode');
                      }}
                      placeholder="6-digit PIN code"
                      className={`${inputBaseClasses(Boolean(errors.postalCode))} font-mono`}
                    />
                  </FormField>

                  <FormField label="Country" required error={errors.country}>
                    <input
                      type="text"
                      value={country}
                      onChange={(e) => {
                        setCountry(e.target.value);
                        clearErr('country');
                      }}
                      placeholder="India"
                      className={inputBaseClasses(Boolean(errors.country))}
                    />
                  </FormField>

                  {/* Gift Wrap Request Toggle (quoted by admin) */}
                  <label className="sm:col-span-2 mt-2 flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-[#c7b7a3] bg-[#E8d8c4]/75 p-4 transition hover:border-[#561c24]/50">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#6d2932] text-[#E8d8c4]">
                        <Gift className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold">Request Signature Gift Wrapping</p>
                        <p className="text-xs text-[#6d2932]">
                          Burgundy box, satin cream ribbon &amp; custom card — factored into your quote.
                        </p>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={giftWrap}
                      onChange={(e) => setGiftWrap(e.target.checked)}
                      className="h-5 w-5 shrink-0 accent-[#561c24] cursor-pointer"
                    />
                  </label>
                </div>
              ) : (
                <div className="mt-5 flex items-start gap-3 rounded-2xl border border-dashed border-[#6d2932]/35 bg-[#E8d8c4]/70 p-4 text-sm text-[#561c24]">
                  <Download className="mt-0.5 h-5 w-5 shrink-0 text-[#6d2932]" />
                  <div>
                    <p className="font-semibold">Digital Order Fulfillment</p>
                    <p className="mt-0.5 text-xs text-[#6d2932]">
                      Once you confirm the quoted price, finished files will be delivered to{' '}
                      <strong>{contactEmail || currentUser.email}</strong>.
                    </p>
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Right Request Summary Column */}
          <aside className="lg:col-span-5">
            <div className="lg:sticky lg:top-[92px] rounded-3xl border border-[#c7b7a3] bg-[#561c24] p-5 sm:p-7 text-[#E8d8c4] shadow-2xl shadow-[#561c24]/20">
              <h2 className="font-display text-3xl font-semibold">Request Summary</h2>
              <p className="mt-1 text-xs text-[#c7b7a3]">
                {cart.reduce((s, i) => s + i.quantity, 0)} selected item(s) &bull; No payment today
              </p>

              <ul className="mt-6 max-h-[340px] space-y-3 overflow-y-auto pr-1">
                {cart.map(({ product, quantity, customDescription }) => (
                  <li
                    key={product.id}
                    className="rounded-2xl bg-[#6d2932]/55 p-3 space-y-1.5"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#c7b7a3]/35">
                        <ProductArtwork artwork={product.artwork} alt={product.name} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-base font-semibold leading-tight truncate">
                          {product.name}
                        </p>
                        <p className="text-[11px] text-[#c7b7a3]">
                          Qty {quantity} &bull; {product.category}
                        </p>
                      </div>
                      <span className="rounded-full bg-[#E8d8c4]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#E8d8c4]">
                        TBD
                      </span>
                    </div>
                    {customDescription.trim() && (
                      <p className="text-[11px] italic text-[#c7b7a3] line-clamp-2 pl-0 sm:pl-15">
                        &ldquo;{customDescription.trim()}&rdquo;
                      </p>
                    )}
                  </li>
                ))}
              </ul>

              <div className="mt-6 space-y-2.5 border-t border-[#c7b7a3]/25 pt-5 text-sm">
                <div className="flex justify-between text-[#c7b7a3]">
                  <span>Gift Wrapping</span>
                  <span className="text-[#E8d8c4]">
                    {hasPhysicalItems && giftWrap ? 'Requested' : 'No'}
                  </span>
                </div>
                {userStreak.enabled && (
                  <div className="flex items-center justify-between gap-2 text-[#c7b7a3]">
                    <span>Lucky Spin Reward</span>
                    {userStreak.activeReward ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#f5d99b] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#3d1218]">
                        <Sparkles className="h-3 w-3" />
                        {userStreak.activeReward.discountPercent}% OFF Applied
                      </span>
                    ) : userStreak.canSpin ? (
                      <button
                        type="button"
                        onClick={() => setSpinModalOpen(true)}
                        className="inline-flex items-center gap-1 rounded-full bg-[#f5d99b] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#3d1218] transition hover:bg-[#f3e8d8] wax-seal-pulse"
                      >
                        <Sparkles className="h-3 w-3" />
                        Spin (5%–50% OFF)
                      </button>
                    ) : userStreak.reservedOrderId ? (
                      <span className="text-[#E8d8c4] text-right font-medium">
                        {userStreak.reservedDiscountPercent
                          ? `${userStreak.reservedDiscountPercent}% OFF reserved (${userStreak.reservedOrderId})`
                          : `Reserved (${userStreak.reservedOrderId})`}
                      </span>
                    ) : (
                      <span className="text-[#E8d8c4] text-right font-medium">
                        {userStreak.cycleProgress}/{userStreak.target} completed
                      </span>
                    )}
                  </div>
                )}
                <div className="flex justify-between text-[#c7b7a3]">
                  <span>Custom Price Quote</span>
                  <span className="text-[#E8d8c4]">Sent after review</span>
                </div>
                <div className="flex flex-wrap justify-between gap-2 border-t border-[#c7b7a3]/25 pt-3 text-base font-semibold">
                  <span>Due Now</span>
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-[#c7b7a3]" /> ₹0 (Quote First)
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#E8d8c4] px-6 py-4 text-xs font-bold tracking-[0.18em] uppercase text-[#561c24] shadow-lg transition hover:bg-[#f3e8d8] active:scale-[0.98]"
              >
                <Send className="h-3.5 w-3.5" />
                Submit Order Request
              </button>

              <p className="mt-3 text-center text-[11px] text-[#c7b7a3]">
                Pay 50% advance via QR (enter UTR) to start work, and the remaining 50%
                before shipping. No Cash on Delivery (COD).
              </p>
            </div>
          </aside>
        </form>
      </div>

      <LuckySpinWheelModal
        open={spinModalOpen}
        onClose={() => setSpinModalOpen(false)}
        canSpin={userStreak.canSpin}
        remainingForReward={userStreak.remainingForReward}
        targetOrders={userStreak.target}
        activeReward={userStreak.activeReward}
        onSpinWin={spinLuckyWheel}
      />
    </div>
  );
};
