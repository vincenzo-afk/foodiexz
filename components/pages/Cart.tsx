"use client"

import Link from "next/link"
import { ShoppingBag, Trash2 } from "lucide-react"
import { selectCartCount, useBill, useHydrated, useStore } from "@/store/useStore"
import { BillDetails } from "../BillDetails"
import { DietMark } from "../DietMark"
import { FoodImage } from "../FoodImage"
import { PageTitle } from "../InfoPage"
import { QuantityStepper } from "../QuantityStepper"
import { EmptyState, Skeleton } from "../States"
import { Button } from "../ui/button"

export function Cart() {
  const hydrated = useHydrated()
  const cart = useStore((s) => s.cart)
  const count = useStore(selectCartCount)
  const signedIn = useStore((s) => s.user !== null)
  const updateQuantity = useStore((s) => s.updateQuantity)
  const clearCart = useStore((s) => s.clearCart)
  const bill = useBill()

  if (hydrated && cart.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Your cart is empty"
        text="Looks like you haven't added anything yet."
        action={{ href: "/", label: "Explore restaurants" }}
      />
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <div className="flex items-center justify-between">
        <PageTitle back="/">
          Cart
          {hydrated && <span className="text-sm font-normal text-muted-foreground">({count} {count === 1 ? "item" : "items"})</span>}
        </PageTitle>
        {hydrated && (
          <button type="button" onClick={clearCart} className="text-sm text-destructive hover:underline">
            Clear cart
          </button>
        )}
      </div>

      {!hydrated ? (
        <Skeleton />
      ) : (
        <>
          <ul className="stagger space-y-3">
            {cart.map((item) => (
              <li key={item.dishId} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
                <FoodImage src={item.image} alt="" width={80} className="size-20 rounded-lg" />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 font-medium">
                    <DietMark isVeg={item.isVeg} /> <span className="truncate">{item.name}</span>
                  </p>
                  <p className="mb-2 truncate text-sm text-muted-foreground">{item.restaurantName}</p>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold tabular-nums">₹{item.price * item.quantity}</span>
                    <QuantityStepper dishId={item.dishId} name={item.name} quantity={item.quantity} />
                  </div>
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${item.name}`}
                  onClick={() => updateQuantity(item.dishId, 0)}
                  className="press p-2 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
          <BillDetails bill={bill} />
          <Button size="lg" className="w-full rounded-full" asChild>
            <Link href={signedIn ? "/checkout" : "/auth?next=/checkout"}>
              {signedIn ? "Proceed to checkout" : "Sign in to checkout"}
            </Link>
          </Button>
        </>
      )}
    </div>
  )
}
