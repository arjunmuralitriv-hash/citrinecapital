export type Price = { amount: number | null; currency: string; period?: "month" | "year" };

// INR groups in lakhs and crores in its own locale; other currencies use international grouping.
const locale = (currency: string) => (currency === "INR" ? "en-IN" : "en");

/** A listing's price or rent as shown on the site; no amount means the listing asks for enquiries. */
export function formatPrice({ amount, currency, period }: Price): string {
  if (amount === null) return period ? "Terms on request" : "Price on request";
  const text = new Intl.NumberFormat(locale(currency), { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
  return period ? `${text} / ${period}` : text;
}

/** A short figure for filters and chips: ₹62 Cr, ₹95 L, €18.5M. */
export function formatCompact(amount: number, currency: string): string {
  return new Intl.NumberFormat(locale(currency), { notation: "compact", style: "currency", currency, maximumFractionDigits: 1 })
    .format(amount).replace(/(\d)(Cr|L)$/, "$1 $2");
}
