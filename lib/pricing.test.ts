import { describe, expect, it } from "vitest"
import { calculateBill, couponDiscount } from "./pricing"

const percent = { minOrder: 199, maxDiscount: 100, discountPercent: 50, validTill: "2099-12-31" }

describe("calculateBill", () => {
  it("charges delivery only below the free-delivery threshold", () => {
    expect(calculateBill({ subtotal: 198 }).deliveryFee).toBe(25)
    expect(calculateBill({ subtotal: 199 }).deliveryFee).toBe(0)
    expect(calculateBill({ subtotal: 0 }).total).toBe(0)
  })

  it("adds a fee per extra restaurant, tax and tip, minus the discount", () => {
    expect(calculateBill({ subtotal: 400, restaurantCount: 3, discount: 100, tip: 20 })).toMatchObject({
      multiFee: 40,
      taxes: 20,
      total: 380,
    })
  })
})

describe("couponDiscount", () => {
  it("caps percentage coupons and enforces the minimum order", () => {
    expect(couponDiscount(percent, 1000)).toBe(100)
    expect(couponDiscount(percent, 199)).toBe(100)
    expect(couponDiscount(percent, 198)).toBe(0)
  })

  it("ignores expired coupons", () => {
    expect(couponDiscount({ ...percent, validTill: "2020-01-01" }, 500)).toBe(0)
  })
})
