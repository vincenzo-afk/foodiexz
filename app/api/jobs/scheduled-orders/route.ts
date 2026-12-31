import { NextResponse, type NextRequest } from "next/server"
import { requireAdmin } from "@/lib/auth"
import { db } from "@/lib/db"
import { notify } from "@/lib/orders"
import { calculateBill } from "@/lib/pricing"
import { debitWallet } from "@/lib/wallet"

export async function POST(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET
  if (!cronSecret || req.headers.get("x-cron-secret") !== cronSecret) {
    const auth = await requireAdmin(req)
    if (auth instanceof NextResponse) return auth
  }
  const processed: string[] = []

  for (const scheduled of db.getDueScheduledOrders()) {
    const fail = (failureReason: string) => {
      db.updateScheduledOrder(scheduled.id, { status: "failed", failureReason })
      notify(scheduled.userId, {
        title: "Scheduled order could not be placed",
        message: `${scheduled.restaurantName}: ${failureReason}.`,
        type: "warning",
        link: "/scheduled-orders",
        eventKey: `scheduled-failed:${scheduled.id}`,
      })
    }

    const restaurant = db.getRestaurantById(scheduled.restaurantId)
    if (!restaurant?.isOpen) {
      fail("Restaurant is unavailable")
      continue
    }
    const dishes = scheduled.items.map((item) => db.getDishById(item.dishId))
    if (dishes.some((dish) => !dish)) {
      fail("One or more dishes are no longer available")
      continue
    }
    const subtotal = dishes.reduce((sum, dish, i) => sum + dish!.price * scheduled.items[i].quantity, 0)
    if (Math.abs(calculateBill({ subtotal }).total - scheduled.total) > 1) {
      fail("Menu prices changed before the cutoff")
      continue
    }
    if (scheduled.paymentMethod === "wallet" && !debitWallet(scheduled.userId, scheduled.total, `Order payment: ${restaurant.name}`)) {
      fail("Insufficient wallet balance")
      continue
    }

    const orderId = `ORD-${crypto.randomUUID().slice(0, 13).toUpperCase()}`
    const address = JSON.parse(scheduled.deliveryAddress) as { lat?: number; lng?: number }
    db.updateScheduledOrder(scheduled.id, { status: "ready" })
    db.createOrder(
      {
        id: orderId,
        userId: scheduled.userId,
        restaurantId: scheduled.restaurantId,
        restaurantName: scheduled.restaurantName,
        total: scheduled.total,
        paymentMethod: scheduled.paymentMethod,
        deliveryAddress: scheduled.deliveryAddress,
        deliveryLat: address.lat,
        deliveryLng: address.lng,
        restaurantLat: restaurant.lat,
        restaurantLng: restaurant.lng,
        status: "preparing",
        statusHistory: [{ status: "preparing", at: Date.now() }],
        createdAt: new Date().toISOString(),
      },
      scheduled.items.map(({ dishId, name, price, quantity, isVeg, image }) => ({ orderId, dishId, name, price, quantity, isVeg, image })),
    )
    notify(scheduled.userId, {
      title: "Scheduled order is being prepared",
      message: `${scheduled.restaurantName} has started preparing your order.`,
      type: "order",
      link: `/order/${orderId}`,
      eventKey: `scheduled-ready:${scheduled.id}`,
    })
    processed.push(scheduled.id)
  }

  return NextResponse.json({ processed: processed.length, ids: processed })
}
