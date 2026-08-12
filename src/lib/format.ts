// Formatting helpers

/** Currency is centralised so it can be changed in one place (e.g. to EGP). */
export const CURRENCY = 'USD'
export const LOCALE = 'en-US'

export const formatPrice = (value: number): string =>
  new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency: CURRENCY,
    maximumFractionDigits: 0,
  }).format(value)
