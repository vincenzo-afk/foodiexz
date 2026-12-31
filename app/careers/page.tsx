import type { Metadata } from "next"
import { Careers } from "@/components/pages/info/Careers"

export const metadata: Metadata = { title: "Careers" }

export default function Page() {
  return <Careers />
}
