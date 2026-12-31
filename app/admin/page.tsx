import type { Metadata } from "next"
import { Admin } from "@/components/pages/Admin"

export const metadata: Metadata = { title: "Operations dashboard" }

export default function Page() {
  return <Admin />
}
