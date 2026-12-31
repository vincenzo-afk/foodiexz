import { NextResponse } from "next/server"
import { restaurantSummary } from "@/lib/catalog"
import { db } from "@/lib/db"

export async function GET() {
  return NextResponse.json(db.getRestaurants().map(restaurantSummary))
}
