import type { Metadata } from "next"
import { Offers } from "@/components/pages/Offers"

export const metadata: Metadata = { title: "Offers & coupons" }

export default function Page() {
  return <Offers />
}
