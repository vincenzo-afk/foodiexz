import type { Metadata } from "next"
import { Search } from "@/components/pages/Search"

export const metadata: Metadata = { title: "Search" }

export default function Page() {
  return <Search />
}
