import type { Metadata } from "next"
import { Auth } from "@/components/pages/Auth"

export const metadata: Metadata = { title: "Sign in" }

export default function Page() {
  return <Auth />
}
