import type { Metadata } from "next"
import { Cookie } from "@/components/pages/info/Cookie"

export const metadata: Metadata = { title: "Cookie policy" }

export default function Page() {
  return <Cookie />
}
