import { Home } from "@/components/pages/Home"
import { restaurantSummary } from "@/lib/catalog"
import { db } from "@/lib/db"

export default function Page() {
  return <Home restaurants={db.getRestaurants().map(restaurantSummary)} />
}
