import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") || "").trim().toLowerCase()
  return NextResponse.json(
    db.searchDishes(q).map((dish) => ({ ...dish, restaurantName: db.getRestaurantById(dish.restaurantId)?.name ?? "" })),
  )
}
