"use client"

import { useEffect, useMemo, useState, ViewTransition } from "react"
import Link from "next/link"
import { ArrowLeft, Clock, MapPin, Star, Utensils } from "lucide-react"
import { api } from "@/lib/api"
import type { RestaurantWithMenu } from "@/lib/catalog"
import { selectCartCount, selectSubtotal, useStore } from "@/store/useStore"
import { DishCard } from "../DishCard"
import { FavoriteButton } from "../FavoriteButton"
import { FoodImage } from "../FoodImage"
import { Chip } from "../ui/chip"

function CartBar() {
  const count = useStore(selectCartCount)
  const subtotal = useStore(selectSubtotal)
  if (count === 0) return null
  return (
    <div className="pointer-events-none sticky bottom-4 z-30 mt-8 flex justify-center">
      <Link
        href="/cart"
        className="press pointer-events-auto flex animate-rise items-center gap-3 rounded-full bg-primary px-6 py-3 text-primary-foreground shadow-xl"
      >
        <span key={count} className="animate-pop rounded-full bg-white/20 px-2.5 py-0.5 text-sm font-semibold">
          {count}
        </span>
        <span className="font-semibold tabular-nums">₹{subtotal}</span>
        <span className="text-sm">View cart</span>
      </Link>
    </div>
  )
}

export function RestaurantDetail({ restaurant }: { restaurant: RestaurantWithMenu }) {
  const { id, dishes } = restaurant
  const addToRecentlyViewed = useStore((s) => s.addToRecentlyViewed)
  const mixesRestaurants = useStore((s) => s.cart.length > 0 && s.cart.every((i) => i.restaurantId !== id))
  const [category, setCategory] = useState("All")
  const [vegOnly, setVegOnly] = useState(false)
  const [priceSort, setPriceSort] = useState("")

  useEffect(() => {
    const track = () => addToRecentlyViewed(id)
    api.trackEvent({ name: "restaurant_viewed", restaurantId: id })
    // On a direct visit, wait for saved state so restoring it doesn't overwrite this entry.
    if (useStore.persist.hasHydrated()) track()
    else return useStore.persist.onFinishHydration(track)
  }, [id, addToRecentlyViewed])

  const categories = useMemo(() => ["All", ...new Set(dishes.map((d) => d.category))], [dishes])
  const visible = useMemo(() => {
    const list = dishes.filter((d) => (category === "All" || d.category === category) && (!vegOnly || d.isVeg))
    if (priceSort) list.sort((a, b) => (priceSort === "asc" ? a.price - b.price : b.price - a.price))
    return list
  }, [dishes, category, vegOnly, priceSort])

  return (
    <div className="pb-4">
      <div className="relative h-72 overflow-hidden">
        <ViewTransition name={`restaurant-${id}`} share="morph" default="none">
          <FoodImage src={restaurant.image} alt="" width={1080} priority className="size-full" />
        </ViewTransition>
        <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/20 to-transparent" />
        <Link href="/" className="press absolute top-4 left-4 flex items-center gap-1 rounded-full bg-white/95 px-3 py-1.5 text-sm font-medium text-neutral-900 hover:bg-white">
          <ArrowLeft className="size-4" aria-hidden /> Back
        </Link>
        <FavoriteButton restaurantId={id} name={restaurant.name} className="absolute top-4 right-4" />
        <div className="absolute inset-x-0 bottom-4 mx-auto max-w-4xl px-4 text-white">
          <h1 className="mb-1 text-3xl font-bold">{restaurant.name}</h1>
          <p className="line-clamp-2">{restaurant.description}</p>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4">
        <div className="flex flex-wrap gap-x-5 gap-y-2 py-5 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Star className="size-4 fill-amber-400 text-amber-400" aria-hidden />
            <strong className="text-foreground">{restaurant.rating}</strong> ({restaurant.totalRatings} ratings)
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="size-4" aria-hidden /> {restaurant.deliveryTime} min
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="size-4" aria-hidden /> {restaurant.address}
          </span>
          <span>₹{restaurant.priceForTwo} for two</span>
          {!restaurant.isOpen && <span className="rounded bg-destructive px-2 py-0.5 text-xs font-medium text-white">Closed</span>}
        </div>

        {restaurant.offer && (
          <p className="mb-4 rounded-xl border border-border bg-card px-4 py-3 text-sm font-bold text-primary">{restaurant.offer}</p>
        )}
        {mixesRestaurants && (
          <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Your cart has items from another restaurant. You can order from both for an extra ₹20 delivery fee.
          </p>
        )}

        <h2 className="mb-3 flex items-center gap-2 text-2xl font-bold">
          <Utensils className="size-5" aria-hidden /> Menu
        </h2>
        <div className="scrollbar-none flex gap-2 overflow-x-auto p-1">
          {categories.map((c) => (
            <Chip key={c} active={category === c} onClick={() => setCategory(c)}>
              {c}
            </Chip>
          ))}
        </div>
        <div className="my-4 flex flex-wrap items-center gap-4 text-sm">
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={vegOnly} onChange={(e) => setVegOnly(e.target.checked)} className="size-4 accent-primary" />
            Veg only
          </label>
          <label className="flex items-center gap-2">
            Price
            <select value={priceSort} onChange={(e) => setPriceSort(e.target.value)} className="rounded-full border border-border bg-card px-3 py-1.5">
              <option value="">Default</option>
              <option value="asc">Low to high</option>
              <option value="desc">High to low</option>
            </select>
          </label>
        </div>

        {visible.length > 0 ? (
          <div key={`${category}-${vegOnly}-${priceSort}`} className="stagger space-y-4">
            {visible.map((dish) => (
              <DishCard key={dish.id} dish={dish} restaurantName={restaurant.name} available={restaurant.isOpen} />
            ))}
          </div>
        ) : (
          <p className="py-10 text-center text-muted-foreground">No dishes match these filters.</p>
        )}
        <CartBar />
      </div>
    </div>
  )
}
