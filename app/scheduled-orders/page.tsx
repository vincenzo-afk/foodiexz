import type { Metadata } from "next"
import { ScheduledOrders } from "@/components/pages/ScheduledOrders"

export const metadata: Metadata = { title: "Scheduled orders" }

export default function Page() {
  return <ScheduledOrders />
}
