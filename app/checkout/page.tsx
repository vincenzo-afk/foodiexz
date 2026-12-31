import type { Metadata } from "next"
import { Checkout } from "@/components/pages/Checkout"

export const metadata: Metadata = { title: "Checkout" }

export default function Page() {
  return <Checkout />
}
