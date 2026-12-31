import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { couponDiscount, isCouponExpired } from "@/lib/pricing"
import { couponValidationSchema, validationError } from "@/lib/validation"

export async function GET(req: Request) {
  const totalParam = new URL(req.url).searchParams.get("total")
  const total = totalParam === null ? NaN : Number(totalParam)
  const hasTotal = Number.isFinite(total) && total >= 0

  return NextResponse.json(
    db.getOffers().map((offer) => {
      const discountAmount = hasTotal ? couponDiscount(offer, total) : 0
      return { ...offer, expired: isCouponExpired(offer.validTill), canApply: discountAmount > 0, discountAmount }
    }),
  )
}

export async function POST(req: Request) {
  const parsed = couponValidationSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ valid: false, message: validationError(parsed.error) }, { status: 400 })
  }
  const { code, orderTotal } = parsed.data
  const offer = db.getOffers().find((o) => o.code.toUpperCase() === code.toUpperCase())
  if (!offer) return NextResponse.json({ valid: false, message: "Invalid coupon code" })
  if (isCouponExpired(offer.validTill)) return NextResponse.json({ valid: false, message: "This offer has expired" })
  if (orderTotal < offer.minOrder) {
    return NextResponse.json({ valid: false, message: `Minimum order of ₹${offer.minOrder} required` })
  }
  const discount = couponDiscount(offer, orderTotal)
  return NextResponse.json({ valid: true, code: offer.code, discount, message: `₹${discount} saved!` })
}
