import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { RestaurantDetail } from "@/components/pages/RestaurantDetail"
import { getRestaurantWithMenu } from "@/lib/catalog"
import { db } from "@/lib/db"

type Props = { params: Promise<{ id: string }> }

export const generateStaticParams = () => db.getRestaurants().map(({ id }) => ({ id }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const restaurant = getRestaurantWithMenu((await params).id)
  return restaurant ? { title: restaurant.name, description: restaurant.description } : {}
}

export default async function Page({ params }: Props) {
  const restaurant = getRestaurantWithMenu((await params).id)
  if (!restaurant) notFound()
  return <RestaurantDetail restaurant={restaurant} />
}
