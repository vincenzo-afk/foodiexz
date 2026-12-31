import { NextResponse, type NextRequest } from "next/server"
import { db } from "@/lib/db"
import { requireAuth } from "@/lib/auth"
import { cancelOrder } from "@/lib/orders"

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuth(req)
  if (auth instanceof NextResponse) return auth
  const { id } = await params

  const order = db.getOrderById(id)
  if (!order || order.userId !== auth.userId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }
  let deliveryAddress = {}
  try {
    deliveryAddress = JSON.parse(order.deliveryAddress)
  } catch {
    deliveryAddress = {}
  }
  return NextResponse.json({
    ...order,
    items: db.getOrderItems(id),
    deliveryAddress,
  })
}

// User-initiated cancellation — matches the standard delivery-app rule:
// allowed while the order is still in the kitchen, locked once the rider is on the way.
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuth(req)
  if (auth instanceof NextResponse) return auth
  const { id } = await params

  const order = db.getOrderById(id)
  if (!order || order.userId !== auth.userId) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 })
  }
  const error = cancelOrder(order)
  if (error) return NextResponse.json({ error }, { status: 409 })
  return NextResponse.json({ id, status: "cancelled", wallet: db.getUserById(auth.userId)?.wallet })
}
