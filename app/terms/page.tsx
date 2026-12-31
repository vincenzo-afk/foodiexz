import type { Metadata } from "next"
import { Terms } from "@/components/pages/info/Terms"

export const metadata: Metadata = { title: "Terms & conditions" }

export default function Page() {
  return <Terms />
}
