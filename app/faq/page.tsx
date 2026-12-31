import type { Metadata } from "next"
import { FAQ } from "@/components/pages/info/FAQ"

export const metadata: Metadata = { title: "FAQ" }

export default function Page() {
  return <FAQ />
}
