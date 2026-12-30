export const PAYMENT_QR_IMAGE = '/images/payment-qr.jpg';
export const STUDIO_UPI_ID = '9235332429@ptyes';
export const ADVANCE_PERCENT = 50;

export function getPaymentBreakdown(total: number): {
  total: number;
  advanceAmount: number;
  remainingAmount: number;
} {
  const safeTotal = Math.max(0, Math.round(total));
  const advanceAmount = Math.ceil((safeTotal * ADVANCE_PERCENT) / 100);
  const remainingAmount = Math.max(0, safeTotal - advanceAmount);
  return {
    total: safeTotal,
    advanceAmount,
    remainingAmount,
  };
}
