"use client"

import { useEffect, useState } from "react"
import { Heart } from "lucide-react"
import { toast } from "sonner"
import { api, errorMessage } from "@/lib/api"
import type { RestaurantSummary } from "@/lib/catalog"
import { useStore } from "@/store/useStore"
import { PageTitle } from "../InfoPage"
import { RestaurantCard } from "../RestaurantCard"
import { EmptyState, RequireAuth, Skeleton } from "../States"

function FavoriteList() {
  const favorites = useStore((s) => s.favorites)
  const [all, setAll] = useState<RestaurantSummary[] | null>(null)

  useEffect(() => {
    api
      .getRestaurants()
      .then(setAll)
      .catch((error) => {
        toast.error(errorMessage(error, "Could not load favorites"))
        setAll([])
      })
  }, [])

  const saved = all?.filter((r) => favorites.includes(r.id))
  if (saved?.length === 0) {
    return (
      <EmptyState
        icon={Heart}
        title="No favorites yet"
        text="Tap the heart on any restaurant to save it here."
        action={{ href: "/", label: "Explore restaurants" }}
      />
    )
  }
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <PageTitle>
        <Heart className="size-6 fill-red-500 text-red-500" aria-hidden /> My favorites
      </PageTitle>
      {!saved ? (
        <Skeleton />
      ) : (
        <div className="stagger grid gap-6 sm:grid-cols-2">
          {saved.map((r) => (
            <div key={r.id}>
              <RestaurantCard restaurant={r} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function Favorites() {
  return (
    <RequireAuth icon={Heart} text="Save your favorite restaurants by signing in.">
      <FavoriteList />
    </RequireAuth>
  )
}
