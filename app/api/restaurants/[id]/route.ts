import { NextResponse } from "next/server"
import { getRestaurantWithMenu } from "@/lib/catalog"

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const restaurant = getRestaurantWithMenu((await params).id)
  if (!restaurant) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json(restaurant)
}
