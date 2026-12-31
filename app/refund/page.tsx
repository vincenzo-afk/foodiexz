import type { Metadata } from "next"
import { Refund } from "@/components/pages/info/Refund"

export const metadata: Metadata = { title: "Refund policy" }

export default function Page() {
  return <Refund />
}
