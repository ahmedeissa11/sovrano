// Formatting helpers

/**
 * Currency is centralised here so it can be changed in one place.
 *
 * Prices are stored and handled as PLAIN NUMBERS (e.g. 12400). That numeric
 * value is NEVER altered and is the sole basis for all cart/order math.
 * `formatPrice` only controls how that number is *displayed*.
 *
 * Display format: "12,400 EGP"  (grouped thousands + EGP suffix).
 */
export const CURRENCY = 'EGP'
export const LOCALE = 'en-US'

/** Format a numeric price for display, e.g. 12400 -> "12,400 EGP". */
export const formatPrice = (value: number): string => {
  const grouped = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 }).format(value)
  return `${grouped} ${CURRENCY}`
}
