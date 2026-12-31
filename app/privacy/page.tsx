import type { Metadata } from "next"
import { Privacy } from "@/components/pages/info/Privacy"

export const metadata: Metadata = { title: "Privacy policy" }

export default function Page() {
  return <Privacy />
}
