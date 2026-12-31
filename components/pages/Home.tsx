"use client"

import { startTransition, useDeferredValue, useEffect, useMemo, useState, ViewTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Clock, History, MapPin, Search, Sparkles } from "lucide-react"
import { api } from "@/lib/api"
import type { RestaurantSummary } from "@/lib/catalog"
import { NO_FILTERS, useStore, type Filters } from "@/store/useStore"
import { FilterPanel } from "../FilterPanel"
import { FoodImage } from "../FoodImage"
import { PromoCarousel } from "../PromoCarousel"
import { RestaurantCard } from "../RestaurantCard"
import { Chip } from "../ui/chip"

const quickChips: { label: string; filters: Partial<Filters> }[] = [
  { label: "All", filters: {} },
  { label: "Veg", filters: { vegOnly: true } },
  { label: "Indian", filters: { cuisine: ["Indian"] } },
  { label: "Chinese", filters: { cuisine: ["Chinese"] } },
  { label: "Pizza & Pasta", filters: { cuisine: ["Pizza", "Pasta"] } },
  { label: "Burgers", filters: { cuisine: ["Burgers"] } },
  { label: "Japanese", filters: { cuisine: ["Japanese"] } },
  { label: "Mexican", filters: { cuisine: ["Mexican"] } },
]
const filterKey = (f: Filters) => JSON.stringify([f.rating, f.maxPrice, f.vegOnly, [...f.cuisine].sort()])

const sorters = {
  Recommended: (a, b) => b.rating - a.rating || a.distanceKm - b.distanceKm,
  Fastest: (a, b) => parseInt(a.deliveryTime) - parseInt(b.deliveryTime),
  Nearest: (a, b) => a.distanceKm - b.distanceKm,
  "Cost: low to high": (a, b) => a.priceForTwo - b.priceForTwo,
} satisfies Record<string, (a: RestaurantSummary, b: RestaurantSummary) => number>
type SortKey = keyof typeof sorters

type Recommendation = RestaurantSummary & { recommendationReasons: string[] }

export function Home({ restaurants }: { restaurants: RestaurantSummary[] }) {
  const router = useRouter()
  const filters = useStore((s) => s.filters)
  const setFilters = useStore((s) => s.setFilters)
  const query = useStore((s) => s.searchQuery)
  const setQuery = useStore((s) => s.setSearchQuery)
  const recentlyViewed = useStore((s) => s.recentlyViewed)
  const clearRecentlyViewed = useStore((s) => s.clearRecentlyViewed)
  const userId = useStore((s) => s.user?.id)

  const [picks, setPicks] = useState<Recommendation[]>([])
  const [sort, setSort] = useState<SortKey>("Recommended")
  const search = useDeferredValue(query).trim().toLowerCase()
  // Zustand updates are synchronous; deferring lets list changes animate as a transition.
  const applied = useDeferredValue(filters)

  // Personalized picks only make sense for signed-in customers; everyone else sees the ranked list below.
  useEffect(() => {
    if (!userId) return
    let active = true
    api
      .getRecommendations()
      .then((data) => active && setPicks(data.personalized ? data.sections.recommended.slice(0, 3) : []))
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [userId])

  const cuisines = useMemo(() => [...new Set(restaurants.flatMap((r) => r.cuisine))].sort(), [restaurants])
  const visible = useMemo(
    () =>
      restaurants
        .filter(
          (r) =>
            (!search || `${r.name} ${r.cuisine.join(" ")} ${r.description}`.toLowerCase().includes(search)) &&
            (applied.cuisine.length === 0 || r.cuisine.some((c) => applied.cuisine.includes(c))) &&
            (!applied.vegOnly || r.hasVeg) &&
            (!applied.rating || r.rating >= applied.rating) &&
            (!applied.maxPrice || r.priceForTwo <= applied.maxPrice),
        )
        .sort(sorters[sort]),
    [restaurants, search, applied, sort],
  )
  const recent = recentlyViewed.flatMap((id) => restaurants.find((r) => r.id === id) ?? [])
  const currentKey = filterKey(filters)

  return (
    <>
      <section className="bg-linear-to-br from-primary/10 via-accent/10 to-background px-4 py-12">
        <div className="mx-auto max-w-6xl">
          <p className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="size-4 text-primary" aria-hidden /> Delivering across New Delhi
          </p>
          <h1 className="mb-3 text-4xl font-bold md:text-5xl">
            Hungry? <span className="text-primary">We've got you</span>
          </h1>
          <p className="mb-6 text-muted-foreground">Order from the best restaurants around you, delivered fast.</p>
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault()
              if (query.trim()) router.push("/search")
            }}
            className="flex max-w-xl items-center gap-2 rounded-full border border-border bg-card py-2 pr-2 pl-4 shadow-sm transition-shadow focus-within:border-primary focus-within:shadow-md"
          >
            <Search className="size-5 text-muted-foreground" aria-hidden />
            <input
              type="search"
              aria-label="Search for restaurants or dishes"
              placeholder="Search for restaurants or dishes..."
              className="min-w-0 flex-1 bg-transparent text-sm outline-none"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className="press rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
              Search
            </button>
          </form>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-10 px-4 py-8">
        {recent.length > 0 && (
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-xl font-semibold">
                <History className="size-5 text-primary" aria-hidden /> Recently viewed
              </h2>
              <button type="button" onClick={clearRecentlyViewed} className="text-sm text-muted-foreground hover:text-foreground">
                Clear
              </button>
            </div>
            <div className="stagger scrollbar-none flex gap-4 overflow-x-auto pb-2">
              {recent.map((r) => (
                <Link
                  key={r.id}
                  href={`/restaurant/${r.id}`}
                  className="group w-48 shrink-0 overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-primary/40"
                >
                  <FoodImage src={r.image} alt="" width={192} className="h-24 w-full" />
                  <span className="block p-3">
                    <span className="line-clamp-1 text-sm font-medium group-hover:text-primary">{r.name}</span>
                    <span className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="size-3" aria-hidden /> {r.deliveryTime} min
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {userId && picks.length > 0 && (
          <section>
            <h2 className="mb-4 text-xl font-semibold">Picked for you</h2>
            <div className="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {picks.map((r) => (
                <Link
                  key={r.id}
                  href={`/restaurant/${r.id}`}
                  className="flex gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/50"
                >
                  <FoodImage src={r.image} alt="" width={80} className="size-20 rounded-lg" />
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{r.name}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">★ {r.rating} · {r.deliveryTime} min</span>
                    <span className="mt-2 line-clamp-2 text-xs text-primary">{r.recommendationReasons[0]}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section>
          <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold">
            <Sparkles className="size-5 text-accent" aria-hidden /> Today's best offers
          </h2>
          <PromoCarousel />
        </section>

        <section>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold">Restaurants near you</h2>
              <p className="text-sm text-muted-foreground" aria-live="polite">
                {visible.length} {visible.length === 1 ? "option" : "options"} available
              </p>
            </div>
            <label className="flex items-center gap-2 text-sm">
              Sort by
              <select
                value={sort}
                onChange={(e) => {
                  const next = e.target.value as SortKey
                  startTransition(() => setSort(next))
                }}
                className="rounded-full border border-border bg-card px-3 py-2 font-medium"
              >
                {Object.keys(sorters).map((key) => (
                  <option key={key}>{key}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="scrollbar-none mb-6 flex gap-2 overflow-x-auto p-1">
            <FilterPanel cuisines={cuisines} onApply={setFilters} />
            {quickChips.map((chip) => {
              const next = { ...NO_FILTERS, ...chip.filters }
              return (
                <Chip key={chip.label} active={filterKey(next) === currentKey} onClick={() => setFilters(next)}>
                  {chip.label}
                </Chip>
              )
            })}
          </div>

          {visible.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground">
              <p className="text-lg">No restaurants match your search.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery("")
                  setFilters(NO_FILTERS)
                }}
                className="mt-3 text-primary underline"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((r) => (
                <ViewTransition key={r.id}>
                  <div>
                    <RestaurantCard restaurant={r} />
                  </div>
                </ViewTransition>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  )
}
