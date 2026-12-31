"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Ban, Package, RotateCcw, Search, Star, Timer } from "lucide-react"
import { toast } from "sonner"
import { api, errorMessage } from "@/lib/api"
import type { RestaurantWithMenu } from "@/lib/catalog"
import { useStore } from "@/store/useStore"
import { PageTitle } from "../InfoPage"
import { StarRating } from "../StarRating"
import { EmptyState, RequireAuth, Skeleton } from "../States"
import { Button } from "../ui/button"
import { Chip } from "../ui/chip"
import { Input } from "../ui/input"

interface Order {
  id: string
  restaurantId: string
  restaurantName: string
  items: { dishId: string; name: string; price: number; quantity: number }[]
  total: number
  status: "preparing" | "on-the-way" | "delivered" | "cancelled"
  createdAt: string
  etaMinutes: number
  rating?: number
  review?: string
}

const statuses = {
  preparing: { label: "Preparing", color: "bg-secondary text-secondary-foreground" },
  "on-the-way": { label: "On the way", color: "bg-primary/10 text-primary" },
  delivered: { label: "Delivered", color: "bg-emerald-600/10 text-emerald-800" },
  cancelled: { label: "Cancelled", color: "bg-destructive/10 text-destructive" },
}
const tabs = ["all", ...Object.keys(statuses)] as ("all" | Order["status"])[]

function ReviewForm({ onSubmit, onCancel }: { onSubmit: (rating: number, review: string) => Promise<void>; onCancel: () => void }) {
  const [rating, setRating] = useState(5)
  const [review, setReview] = useState("")
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        void onSubmit(rating, review)
      }}
      className="mt-4 animate-rise space-y-3 border-t border-border pt-4"
    >
      <StarRating value={rating} onChange={setRating} />
      <Input aria-label="Review" placeholder="Write a review (optional)" maxLength={1000} value={review} onChange={(e) => setReview(e.target.value)} />
      <div className="flex gap-2">
        <Button type="submit" size="sm">Submit review</Button>
        <Button type="button" size="sm" variant="ghost" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  )
}

function OrderList() {
  const router = useRouter()
  const addToCart = useStore((s) => s.addToCart)
  const clearCart = useStore((s) => s.clearCart)
  const updateProfile = useStore((s) => s.updateProfile)
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [reviewing, setReviewing] = useState<string | null>(null)
  const [tab, setTab] = useState<(typeof tabs)[number]>("all")
  const [search, setSearch] = useState("")

  useEffect(() => {
    api
      .getOrders()
      .then(setOrders)
      .catch((error) => {
        toast.error(errorMessage(error, "Could not load your orders"))
        setOrders([])
      })
  }, [])

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    return orders?.filter((o) => (tab === "all" || o.status === tab) && `${o.restaurantName} ${o.id}`.toLowerCase().includes(q))
  }, [orders, tab, search])

  const patch = (id: string, data: Partial<Order>) => setOrders((all) => all?.map((o) => (o.id === id ? { ...o, ...data } : o)) ?? null)

  // Uses today's menu and prices rather than replaying stale order data.
  const reorder = async (order: Order) => {
    try {
      const { dishes, name }: RestaurantWithMenu = await api.getRestaurantById(order.restaurantId)
      const available = order.items.flatMap((item) => {
        const dish = dishes.find((d) => d.id === item.dishId)
        return dish ? [{ dish, quantity: item.quantity }] : []
      })
      if (available.length === 0) {
        toast.error("None of these items are currently available")
        return
      }
      clearCart()
      for (const { dish, quantity } of available) {
        addToCart(
          { dishId: dish.id, name: dish.name, price: dish.price, image: dish.image, restaurantId: dish.restaurantId, restaurantName: name, isVeg: dish.isVeg },
          quantity,
        )
      }
      const skipped = order.items.length - available.length
      toast.success(skipped > 0 ? `Added to cart; ${skipped} unavailable item(s) skipped` : "Added to cart")
      router.push("/cart")
    } catch (error) {
      toast.error(errorMessage(error, "Could not reorder"))
    }
  }

  const cancel = async (id: string) => {
    try {
      const { wallet } = await api.cancelOrder(id)
      patch(id, { status: "cancelled" })
      if (typeof wallet === "number") updateProfile({ wallet })
      toast.success("Order cancelled")
    } catch (error) {
      toast.error(errorMessage(error, "Could not cancel this order"))
    }
  }

  const submitReview = async (id: string, rating: number, review: string) => {
    try {
      await api.submitReview(id, rating, review)
      patch(id, { rating, review })
      setReviewing(null)
      toast.success("Thanks for your review!")
    } catch (error) {
      toast.error(errorMessage(error, "Could not submit your review"))
    }
  }

  if (orders?.length === 0) {
    return <EmptyState icon={Package} title="No orders yet" text="Hungry?" action={{ href: "/", label: "Start ordering" }} />
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4 px-4 py-8">
      <PageTitle back="/profile">My orders</PageTitle>
      <label className="relative block">
        <span className="sr-only">Search orders</span>
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input className="pl-9" placeholder="Search by restaurant or order ID" value={search} onChange={(e) => setSearch(e.target.value)} />
      </label>
      <div className="scrollbar-none flex gap-2 overflow-x-auto p-1">
        {tabs.map((key) => (
          <Chip key={key} active={tab === key} onClick={() => setTab(key)}>
            {key === "all" ? "All" : statuses[key].label}
          </Chip>
        ))}
      </div>

      {!visible ? (
        <Skeleton className="h-40" />
      ) : visible.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">No orders match your filters.</p>
      ) : (
        <div className="stagger space-y-4">
          {visible.map((order) => {
            const live = order.status === "preparing" || order.status === "on-the-way"
            return (
              <article key={order.id} className="rounded-xl border border-border bg-card p-5">
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold">{order.restaurantName}</h2>
                    <p className="text-xs text-muted-foreground">
                      #{order.id} · {new Date(order.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                    </p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${statuses[order.status].color}`}>
                    {statuses[order.status].label}
                  </span>
                </div>
                <ul className="mb-3 space-y-1 text-sm text-muted-foreground">
                  {order.items.map((item) => (
                    <li key={item.dishId} className="flex justify-between">
                      <span>{item.quantity} × {item.name}</span>
                      <span>₹{item.price * item.quantity}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <span className="font-bold">Total: ₹{order.total}</span>
                  <div className="flex flex-wrap items-center gap-2">
                    {live && (
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Timer className="size-3.5 text-primary" aria-hidden /> {order.etaMinutes} min
                      </span>
                    )}
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/order/${order.id}`}>{live ? "Track" : "View"}</Link>
                    </Button>
                    {order.status === "preparing" && (
                      <Button variant="outline" size="sm" className="text-destructive" onClick={() => void cancel(order.id)}>
                        <Ban /> Cancel
                      </Button>
                    )}
                    {order.status === "delivered" && (
                      <>
                        <Button variant="outline" size="sm" onClick={() => void reorder(order)}>
                          <RotateCcw /> Reorder
                        </Button>
                        {order.rating ? (
                          <span className="flex items-center gap-1 text-sm">
                            <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden /> {order.rating} rated
                          </span>
                        ) : (
                          <Button variant="outline" size="sm" onClick={() => setReviewing(order.id)}>
                            <Star /> Rate
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </div>
                {order.review && <p className="mt-3 border-t border-border pt-3 text-sm text-muted-foreground italic">“{order.review}”</p>}
                {reviewing === order.id && (
                  <ReviewForm onSubmit={(rating, review) => submitReview(order.id, rating, review)} onCancel={() => setReviewing(null)} />
                )}
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function Orders() {
  return (
    <RequireAuth icon={Package} text="View your order history by signing in.">
      <OrderList />
    </RequireAuth>
  )
}
