import { NextResponse, type NextRequest } from "next/server"
import { db } from "@/lib/db"
import { requireAuth } from "@/lib/auth"
import { cancelOrder, syncOrderStatus } from "@/lib/orders"
import { orderStatusSchema, validationError } from "@/lib/validation"

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuth(req)
  if (auth instanceof NextResponse) return auth

  const { id } = await params
  const order = db.getOrderById(id)
  if (!order || order.userId !== auth.userId) return NextResponse.json({ error: "Order not found" }, { status: 404 })
  syncOrderStatus(order)
  return NextResponse.json({ id: order.id, status: order.status, createdAt: order.createdAt })
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuth(req)
  if (auth instanceof NextResponse) return auth

  const { id } = await params
  try {
    const parsed = orderStatusSchema.safeParse(await req.json())
    if (!parsed.success) {
      return NextResponse.json({ error: validationError(parsed.error) }, { status: 400 })
    }
    const order = db.getOrderById(id)
    if (!order || order.userId !== auth.userId) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }

    // Customers may only cancel; every other transition is driven by the delivery timeline.
    const error = parsed.data.status === "cancelled" ? cancelOrder(order) : "This status transition is not allowed"
    if (error) return NextResponse.json({ error }, { status: 409 })
    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 })
  }
}
