// The 2027 donation period starts before the calendar year changes.
export const PAYMENT_PERIOD_CUTOFF = "2026-11-25T00:00:00+05:30";
const cutoffMs = Date.parse(PAYMENT_PERIOD_CUTOFF);

export type PaymentPeriod = "2026" | "2027";
export type PaymentPeriodFilter = PaymentPeriod | "all";

export function activePaymentPeriod(now = Date.now()): PaymentPeriod {
  return now >= cutoffMs ? "2027" : "2026";
}

export function paymentRequestPeriod(createdAt: string | null): PaymentPeriod {
  // Keep old, undated rows visible in the archive. New rows get a creation timestamp.
  return activePaymentPeriod(createdAt ? Date.parse(createdAt) : NaN);
}
