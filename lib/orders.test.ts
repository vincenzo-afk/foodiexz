import { beforeEach, describe, expect, it } from "vitest"
import { db, type DbOrder } from "./db"
import { cancelOrder, syncOrderStatus } from "./orders"
import { creditWallet, debitWallet } from "./wallet"

let userId: string

beforeEach(() => {
  userId = crypto.randomUUID()
  db.createUser({ id: userId, name: "Test", email: `${userId}@example.com`, password: "x", dietaryPreference: "all", wallet: 500, createdAt: "", role: "user" })
})

const createOrder = (data: Partial<DbOrder> = {}) =>
  db.createOrder(
    {
      id: crypto.randomUUID(), userId, restaurantId: "1", restaurantName: "Spice Junction", total: 200, paymentMethod: "wallet",
      deliveryAddress: "{}", status: "preparing", statusHistory: [], createdAt: new Date().toISOString(), ...data,
    },
    [],
  )
const balance = () => db.getUserById(userId)!.wallet

describe("wallet", () => {
  it("returns the true balance after a top-up", () => {
    expect(creditWallet(userId, 100, "Top-up")).toBe(600)
    expect(balance()).toBe(600)
  })

  it("refuses to overdraw", () => {
    expect(debitWallet(userId, 501, "Order")).toBe(false)
    expect(balance()).toBe(500)
  })
})

describe("cancelOrder", () => {
  it("refunds wallet payments exactly once", () => {
    const order = createOrder()
    expect(cancelOrder(order)).toBeNull()
    expect(balance()).toBe(700)
    expect(cancelOrder(order)).toMatch(/already cancelled/)
    expect(balance()).toBe(700)
  })

  it("does not credit the wallet for cash orders", () => {
    cancelOrder(createOrder({ paymentMethod: "cod" }))
    expect(balance()).toBe(500)
  })

  it("refuses once the rider should have left, even if nobody was tracking", () => {
    const order = createOrder({ createdAt: new Date(Date.now() - 5 * 60_000).toISOString() })
    expect(cancelOrder(order)).toMatch(/on the way/)
    expect(balance()).toBe(500)
  })
})

describe("syncOrderStatus", () => {
  it("delivers overdue orders and notifies once", () => {
    const order = createOrder({ createdAt: new Date(Date.now() - 60 * 60_000).toISOString() })
    syncOrderStatus(order)
    syncOrderStatus(order)
    expect(order.status).toBe("delivered")
    expect(db.getNotificationsByUser(userId)).toHaveLength(1)
  })
})
