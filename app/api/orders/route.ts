import { NextResponse, type NextRequest } from "next/server"
import { db, haversine } from "@/lib/db"
import { requireAuth } from "@/lib/auth"
import { notify, syncOrderStatus } from "@/lib/orders"
import { calculateBill, couponDiscount } from "@/lib/pricing"
import { createOrderSchema, validationError } from "@/lib/validation"
import { debitWallet } from "@/lib/wallet"

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req)
  if (auth instanceof NextResponse) return auth

  const body = await req.json().catch(() => null)
  const parsed = createOrderSchema.safeParse({
    ...body,
    idempotencyKey: req.headers.get("Idempotency-Key") || body?.idempotencyKey,
  })
  if (!parsed.success) return NextResponse.json({ error: validationError(parsed.error) }, { status: 400 })

  const { restaurantId, total, paymentMethod, deliveryAddress, items, tip, deliveryNote, couponCode, idempotencyKey } = parsed.data
  const user = db.getUserById(auth.userId)
  if (!user) return NextResponse.json({ error: "Session expired" }, { status: 401 })

  if (idempotencyKey) {
    const existing = db.getOrderByIdempotencyKey(user.id, idempotencyKey)
    if (existing) return NextResponse.json({ orderId: existing.id, duplicate: true })
  }

  const restaurant = db.getRestaurantById(restaurantId)
  if (!restaurant) return NextResponse.json({ error: "Restaurant not found" }, { status: 404 })

  // Prices always come from the menu, never from the request. A cart may span several
  // restaurants (for a per-restaurant fee); the first one anchors delivery tracking.
  const orderItems = []
  const restaurantIds = new Set([restaurantId])
  for (const item of items) {
    const dish = db.getDishById(item.dishId)
    const source = dish && db.getRestaurantById(dish.restaurantId)
    if (!dish || !source) {
      return NextResponse.json({ error: `${item.name} is no longer available` }, { status: 409 })
    }
    if (!source.isOpen) return NextResponse.json({ error: `${source.name} is closed right now` }, { status: 409 })
    restaurantIds.add(source.id)
    orderItems.push({ dishId: dish.id, name: dish.name, price: dish.price, quantity: item.quantity, isVeg: dish.isVeg, image: dish.image })
  }

  const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  let discount = 0
  if (couponCode) {
    const offer = db.getOffers().find((o) => o.code.toUpperCase() === couponCode.toUpperCase())
    discount = offer ? couponDiscount(offer, subtotal) : 0
    if (discount === 0) return NextResponse.json({ error: "The applied coupon is no longer valid" }, { status: 409 })
  }
  const bill = calculateBill({ subtotal, restaurantCount: restaurantIds.size, discount, tip })
  if (Math.abs(bill.total - total) > 1) {
    return NextResponse.json({ error: "Cart totals changed. Please review the updated total.", expected: bill }, { status: 409 })
  }

  if (paymentMethod === "wallet" && !debitWallet(user.id, bill.total, `Order payment: ${restaurant.name}`)) {
    return NextResponse.json(
      { error: "Insufficient wallet balance. Please top up or choose another payment method." },
      { status: 402 },
    )
  }

  const orderId = `ORD-${crypto.randomUUID().slice(0, 13).toUpperCase()}`
  const now = Date.now()
  db.createOrder(
    {
      id: orderId,
      userId: user.id,
      restaurantId,
      restaurantName: restaurant.name,
      total: bill.total,
      paymentMethod,
      deliveryAddress: JSON.stringify(deliveryAddress),
      deliveryLat: deliveryAddress.lat,
      deliveryLng: deliveryAddress.lng,
      restaurantLat: restaurant.lat,
      restaurantLng: restaurant.lng,
      status: "preparing",
      statusHistory: [{ status: "preparing", at: now }],
      createdAt: new Date(now).toISOString(),
      deliveryFee: bill.deliveryFee,
      tip,
      deliveryNote: deliveryNote || null,
      idempotencyKey,
    },
    orderItems.map((item) => ({ ...item, orderId })),
  )
  notify(user.id, {
    title: "Order placed",
    message: `${restaurant.name} is preparing your order.`,
    type: "order",
    link: `/order/${orderId}`,
    eventKey: `order-created:${orderId}`,
  })
  return NextResponse.json({ orderId, wallet: user.wallet })
}

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req)
  if (auth instanceof NextResponse) return auth

  const orders = db.getOrdersByUser(auth.userId).map((order) => {
    const o = syncOrderStatus(order)
    const km =
      o.restaurantLat && o.deliveryLat
        ? haversine({ lat: o.restaurantLat, lng: o.restaurantLng! }, { lat: o.deliveryLat, lng: o.deliveryLng! })
        : 3
    const remaining = km * (1 - Math.min(1, (Date.now() - new Date(o.createdAt).getTime()) / 60000 / 8))
    return {
      id: o.id,
      restaurantId: o.restaurantId,
      restaurantName: o.restaurantName,
      items: db.getOrderItems(o.id).map(({ dishId, name, price, quantity, isVeg }) => ({ dishId, name, price, quantity, isVeg })),
      total: o.total,
      status: o.status,
      createdAt: o.createdAt,
      etaMinutes: o.status === "delivered" ? 0 : Math.max(1, Math.round((remaining / 30) * 60)),
      paymentMethod: o.paymentMethod,
      rating: o.rating,
      review: o.review,
    }
  })
  return NextResponse.json(orders)
}
