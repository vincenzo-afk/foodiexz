import type { Metadata } from "next"
import { Addresses } from "@/components/pages/Addresses"

export const metadata: Metadata = { title: "Saved addresses" }

export default function Page() {
  return <Addresses />
}
