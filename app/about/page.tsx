import type { Metadata } from "next"
import { About } from "@/components/pages/info/About"

export const metadata: Metadata = { title: "About us" }

export default function Page() {
  return <About />
}
