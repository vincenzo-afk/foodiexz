import type { Metadata } from "next"
import { Contact } from "@/components/pages/info/Contact"

export const metadata: Metadata = { title: "Contact us" }

export default function Page() {
  return <Contact />
}
