export const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
] as const

export const PAYMENT_STATUSES = ['UNPAID', 'AWAITING_VERIFICATION', 'PAID', 'FAILED'] as const
