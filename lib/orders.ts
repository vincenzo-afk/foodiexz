import { db, type DbNotification, type DbOrder } from "@/lib/db"
import { creditWallet } from "@/lib/wallet"

type NotificationInput = Pick<DbNotification, "title" | "message" | "type" | "link" | "eventKey">

export function notify(userId: string, notification: NotificationInput) {
  return db.createNotification({
    ...notification,
    id: `N-${crypto.randomUUID()}`,
    userId,
    read: false,
    deliveryStatus: "in-app",
    createdAt: new Date().toISOString(),
  })
}

/** Advances an order along its simulated journey and notifies the customer on each change. */
export function syncOrderStatus(order: DbOrder): DbOrder {
  const previous = order.status
  db.advanceOrderStatus(order)
  if (order.status !== previous) {
    const delivered = order.status === "delivered"
    notify(order.userId, {
      title: delivered ? "Order delivered" : "Your order is on the way",
      message: delivered ? `Enjoy your meal from ${order.restaurantName}!` : `Your rider has left ${order.restaurantName}.`,
      type: delivered ? "success" : "order",
      link: `/order/${order.id}`,
      eventKey: `order-status:${order.id}:${order.status}`,
    })
  }
  return order
}

/** Cancels an order still in the kitchen, refunding wallet payments. Returns an error message on failure. */
export function cancelOrder(order: DbOrder): string | null {
  syncOrderStatus(order)
  if (order.status === "cancelled") return "Order is already cancelled"
  if (order.status === "delivered") return "Order has been delivered and cannot be cancelled"
  if (order.status !== "preparing") return "Your rider is already on the way, so this order can't be cancelled"

  db.updateOrder(order.id, {
    status: "cancelled",
    statusHistory: [...order.statusHistory, { status: "cancelled", at: Date.now() }],
  })
  const refunded = order.paymentMethod === "wallet"
  if (refunded) creditWallet(order.userId, order.total, `Refund: ${order.restaurantName}`)
  notify(order.userId, {
    title: "Order cancelled",
    message: refunded ? `₹${order.total} was refunded to your wallet.` : `Your ${order.restaurantName} order was cancelled.`,
    type: "warning",
    link: `/order/${order.id}`,
    eventKey: `order-status:${order.id}:cancelled`,
  })
  return null
}
