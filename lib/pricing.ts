// Single source of truth for bill maths, shared by the client UI and the API.
export const FREE_DELIVERY_MIN = 199
export const DELIVERY_FEE = 25
export const EXTRA_RESTAURANT_FEE = 20
export const TAX_RATE = 0.05

export interface CouponRule {
  minOrder: number
  maxDiscount: number
  discountPercent: number | null
  validTill: string
}

export interface BillInput {
  subtotal: number
  restaurantCount?: number
  discount?: number
  tip?: number
}

export function calculateBill({ subtotal, restaurantCount = 1, discount = 0, tip = 0 }: BillInput) {
  const deliveryFee = subtotal > 0 && subtotal < FREE_DELIVERY_MIN ? DELIVERY_FEE : 0
  const multiFee = Math.max(0, restaurantCount - 1) * EXTRA_RESTAURANT_FEE
  const taxes = Math.round(subtotal * TAX_RATE)
  const total = Math.max(subtotal + deliveryFee + multiFee + taxes - discount + tip, 0)
  return { subtotal, deliveryFee, multiFee, taxes, discount, tip, total }
}

export function isCouponExpired(validTill: string, now = Date.now()) {
  return Boolean(validTill) && new Date(`${validTill}T23:59:59.999Z`).getTime() < now
}

/** Rupee discount for a coupon, or 0 when it does not apply to this subtotal. */
export function couponDiscount(offer: CouponRule, subtotal: number, now = Date.now()) {
  if (isCouponExpired(offer.validTill, now) || subtotal < offer.minOrder) return 0
  const raw = offer.discountPercent ? (subtotal * offer.discountPercent) / 100 : offer.maxDiscount
  return Math.round(Math.min(raw, offer.maxDiscount))
}
