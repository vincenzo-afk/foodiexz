"use client"

import { Star } from "lucide-react"
import type { DbDish } from "@/lib/db"
import { useStore } from "@/store/useStore"
import { DietMark } from "./DietMark"
import { FoodImage } from "./FoodImage"
import { QuantityStepper } from "./QuantityStepper"

export function DishCard({ dish, restaurantName, available = true }: { dish: DbDish; restaurantName: string; available?: boolean }) {
  // Subscribes to this dish's quantity only, so other cart changes don't re-render the menu.
  const quantity = useStore((s) => s.cart.find((i) => i.dishId === dish.id)?.quantity ?? 0)
  const addToCart = useStore((s) => s.addToCart)

  return (
    <article className="flex gap-4 rounded-xl border border-border bg-card p-4 pb-6 transition-colors hover:border-primary/30">
      <div className="min-w-0 flex-1">
        <div className="mb-2 flex items-center gap-2">
          <DietMark isVeg={dish.isVeg} />
          {dish.bestseller && <span className="rounded bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-800">Bestseller</span>}
        </div>
        <h3 className="font-semibold">{dish.name}</h3>
        <p className="my-1 line-clamp-2 text-sm text-muted-foreground">{dish.description}</p>
        <p className="flex items-center gap-3 text-sm">
          <span className="font-semibold">₹{dish.price}</span>
          <span className="flex items-center gap-1 text-muted-foreground">
            <Star className="size-3 fill-amber-400 text-amber-400" aria-hidden /> {dish.rating}
          </span>
        </p>
      </div>
      <div className="relative size-28 shrink-0">
        <FoodImage src={dish.image} alt="" width={112} className="size-full rounded-lg" />
        <div className="absolute inset-x-0 -bottom-3 flex justify-center">
          {quantity > 0 ? (
            <QuantityStepper dishId={dish.id} name={dish.name} quantity={quantity} />
          ) : (
            <button
              type="button"
              disabled={!available}
              aria-label={`Add ${dish.name}`}
              onClick={() =>
                addToCart({
                  dishId: dish.id,
                  restaurantId: dish.restaurantId,
                  restaurantName,
                  name: dish.name,
                  price: dish.price,
                  image: dish.image,
                  isVeg: dish.isVeg,
                })
              }
              className="press rounded-lg border-2 border-primary bg-card px-6 py-1.5 font-semibold text-primary shadow-sm hover:bg-primary hover:text-primary-foreground disabled:pointer-events-none disabled:opacity-50"
            >
              ADD
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
