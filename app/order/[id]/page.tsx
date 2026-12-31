import type { Metadata } from "next"
import { OrderTracking } from "@/components/pages/OrderTracking"

export const metadata: Metadata = { title: "Track order" }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <OrderTracking id={(await params).id} />
}
