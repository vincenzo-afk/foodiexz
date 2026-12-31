import { NextResponse } from "next/server"
import { restaurantSummary } from "@/lib/catalog"
import { db } from "@/lib/db"

export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") || "").trim().toLowerCase()
  return NextResponse.json(db.searchRestaurants(q).map(restaurantSummary))
}
