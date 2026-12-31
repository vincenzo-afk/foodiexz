import { db, type DbRestaurant } from "@/lib/db"

/** Restaurant fields needed by list views; keeps full menus out of list payloads. */
export function restaurantSummary(r: DbRestaurant) {
  const dishes = db.getDishesByRestaurant(r.id)
  return {
    id: r.id,
    name: r.name,
    cuisine: r.cuisine,
    rating: r.rating,
    deliveryTime: r.deliveryTime,
    distance: r.distance,
    distanceKm: r.distanceKm,
    image: r.image,
    priceForTwo: r.priceForTwo,
    offer: r.offer,
    isOpen: r.isOpen,
    totalRatings: r.totalRatings,
    description: r.description,
    hasVeg: dishes.some((d) => d.isVeg),
    popularDishes: [...dishes].sort((a, b) => b.rating - a.rating).slice(0, 2).map((d) => d.name),
  }
}

export type RestaurantSummary = ReturnType<typeof restaurantSummary>

export function getRestaurantWithMenu(id: string) {
  const restaurant = db.getRestaurantById(id)
  return restaurant ? { ...restaurant, dishes: db.getDishesByRestaurant(id) } : null
}

export type RestaurantWithMenu = NonNullable<ReturnType<typeof getRestaurantWithMenu>>
