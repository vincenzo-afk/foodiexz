import type { Metadata } from "next"
import { Partner } from "@/components/pages/info/Partner"

export const metadata: Metadata = { title: "Partner with us" }

export default function Page() {
  return <Partner />
}
