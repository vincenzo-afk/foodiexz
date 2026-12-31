import type { Metadata } from "next"
import { Help } from "@/components/pages/info/Help"

export const metadata: Metadata = { title: "Help center" }

export default function Page() {
  return <Help />
}
