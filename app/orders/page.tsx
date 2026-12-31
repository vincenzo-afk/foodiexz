import type { Metadata } from "next"
import { Orders } from "@/components/pages/Orders"

export const metadata: Metadata = { title: "My orders" }

export default function Page() {
  return <Orders />
}
