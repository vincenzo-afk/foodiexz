import { ViewTransition } from "react"
import Link from "next/link"
import { Clock, MapPin, Star, Tag, TrendingUp } from "lucide-react"
import type { RestaurantSummary } from "@/lib/catalog"
import { FavoriteButton } from "./FavoriteButton"
import { FoodImage } from "./FoodImage"
import { Badge } from "./ui/badge"

export function RestaurantCard({ restaurant: r, priority }: { restaurant: RestaurantSummary; priority?: boolean }) {
  return (
    <article className="group relative overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-[transform,border-color] duration-300 ease-out-soft hover:-translate-y-1.5 hover:border-primary/30">
      <div className="relative h-48 overflow-hidden bg-muted">
        <ViewTransition name={`restaurant-${r.id}`} share="morph" default="none">
          <FoodImage
            src={r.image}
            alt=""
            width={420}
            priority={priority}
            className="size-full transition-transform duration-500 ease-out-soft group-hover:scale-105"
          />
        </ViewTransition>
        {!r.isOpen ? (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <Badge variant="destructive" className="text-base">Currently closed</Badge>
          </div>
        ) : (
          r.offer && (
            <p className="absolute inset-x-0 bottom-0 flex items-center gap-1.5 bg-linear-to-t from-black/80 to-transparent p-3 text-sm font-semibold text-white">
              <Tag className="size-4" aria-hidden /> {r.offer}
            </p>
          )
        )}
        {r.rating >= 4.7 && (
          <Badge className="absolute top-3 left-3 bg-emerald-700">
            <TrendingUp className="mr-1 size-3" aria-hidden /> Top rated
          </Badge>
        )}
      </div>

      <div className="p-4">
        <h3 className="mb-1 line-clamp-1 text-lg font-bold transition-colors group-hover:text-primary">
          {/* The link covers the whole card, keeping the favorite button outside it. */}
          <Link href={`/restaurant/${r.id}`} className="after:absolute after:inset-0">
            {r.name}
          </Link>
        </h3>
        <p className="line-clamp-1 text-sm text-muted-foreground">{r.cuisine.join(" • ")}</p>
        <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">Popular: {r.popularDishes.join(", ")}</p>
        <div className="my-3 flex items-center justify-between text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="flex items-center gap-0.5 rounded bg-primary px-2 py-1 font-semibold text-primary-foreground">
              <Star className="size-3.5 fill-current" aria-hidden /> {r.rating}
            </span>
            ({r.totalRatings})
          </span>
          <span className="flex items-center gap-1 font-medium">
            <Clock className="size-4" aria-hidden /> {r.deliveryTime} min
          </span>
        </div>
        <div className="flex items-center justify-between border-t border-border pt-3 text-sm">
          <span className="flex items-center gap-1 text-muted-foreground">
            <MapPin className="size-4" aria-hidden /> {r.distance}
          </span>
          <span className="font-semibold">₹{r.priceForTwo} for two</span>
        </div>
      </div>
      <FavoriteButton restaurantId={r.id} name={r.name} className="absolute top-3 right-3" />
    </article>
  )
}
