"use client"

import { Heart } from "lucide-react"
import { cn } from "@/lib/utils"
import { useStore } from "@/store/useStore"

export function FavoriteButton({ restaurantId, name, className }: { restaurantId: string; name: string; className?: string }) {
  const saved = useStore((s) => s.favorites.includes(restaurantId))
  const toggle = useStore((s) => s.toggleFavorite)
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${name} from favorites` : `Save ${name} to favorites`}
      onClick={() => void toggle(restaurantId)}
      className={cn("press flex size-10 items-center justify-center rounded-full bg-white/95 shadow-md hover:bg-white", className)}
    >
      <Heart
        key={String(saved)}
        className={saved ? "size-5 animate-pop fill-red-500 text-red-500" : "size-5 text-neutral-600"}
      />
    </button>
  )
}
