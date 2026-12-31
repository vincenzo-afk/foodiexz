"use client"

import { useEffect, useState } from "react"
import { Search as SearchIcon, Store, UtensilsCrossed } from "lucide-react"
import { api } from "@/lib/api"
import type { RestaurantSummary } from "@/lib/catalog"
import type { DbDish } from "@/lib/db"
import { useStore } from "@/store/useStore"
import { DishCard } from "../DishCard"
import { RestaurantCard } from "../RestaurantCard"
import { EmptyState, Skeleton } from "../States"
import { Chip } from "../ui/chip"

interface Results {
  query: string
  restaurants: RestaurantSummary[]
  dishes: (DbDish & { restaurantName: string })[]
}

export function Search() {
  const query = useStore((s) => s.searchQuery).trim()
  const [tab, setTab] = useState<"restaurants" | "dishes" | null>(null)
  const [results, setResults] = useState<Results | null>(null)
  const [failedQuery, setFailedQuery] = useState<string | null>(null)

  useEffect(() => {
    if (!query) return
    let active = true // Drops responses that arrive after the query has moved on.
    const timer = setTimeout(async () => {
      try {
        const [restaurants, dishes] = await Promise.all([api.searchRestaurants(query), api.searchDishes(query)])
        if (!active) return
        setResults({ query, restaurants, dishes })
        setFailedQuery(null)
        api.trackEvent({ name: "search_submitted", properties: { queryLength: query.length } })
      } catch {
        if (active) setFailedQuery(query)
      }
    }, 200)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [query])

  if (!query) {
    return <EmptyState icon={SearchIcon} title="What are you craving?" text="Search for a restaurant, dish or cuisine above." />
  }
  if (failedQuery === query) {
    return <EmptyState icon={SearchIcon} title="Search is unavailable" text="Check your connection and try again." />
  }

  // Show whichever tab has matches until the customer picks one.
  const shown = tab ?? (results && results.restaurants.length === 0 && results.dishes.length > 0 ? "dishes" : "restaurants")
  const stale = results?.query !== query

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Results for “{query}”</h1>
      <div className="mb-6 flex gap-2">
        <Chip active={shown === "restaurants"} onClick={() => setTab("restaurants")}>
          <Store className="size-4" aria-hidden /> Restaurants{results && ` (${results.restaurants.length})`}
        </Chip>
        <Chip active={shown === "dishes"} onClick={() => setTab("dishes")}>
          <UtensilsCrossed className="size-4" aria-hidden /> Dishes{results && ` (${results.dishes.length})`}
        </Chip>
      </div>

      {!results ? (
        <Skeleton />
      ) : (
        <div className={`transition-opacity ${stale ? "opacity-50" : ""}`} aria-busy={stale}>
          {results[shown].length === 0 ? (
            <p className="py-16 text-center text-muted-foreground">
              No {shown} found for “{results.query}”.
            </p>
          ) : shown === "restaurants" ? (
            <div className="stagger grid gap-6 sm:grid-cols-2">
              {results.restaurants.map((r) => (
                <div key={r.id}>
                  <RestaurantCard restaurant={r} />
                </div>
              ))}
            </div>
          ) : (
            <div className="stagger space-y-4">
              {results.dishes.map((dish) => (
                <DishCard key={dish.id} dish={dish} restaurantName={dish.restaurantName} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
