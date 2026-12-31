"use client"

import { Minus, Plus } from "lucide-react"
import { useStore } from "@/store/useStore"

export function QuantityStepper({ dishId, name, quantity }: { dishId: string; name: string; quantity: number }) {
  const update = useStore((s) => s.updateQuantity)
  const button = "press px-2.5 py-2 hover:bg-primary/10"
  return (
    <div className="flex items-center rounded-lg border-2 border-primary bg-card text-primary shadow-sm">
      <button type="button" aria-label={`Remove one ${name}`} onClick={() => update(dishId, quantity - 1)} className={button}>
        <Minus className="size-4" />
      </button>
      <span key={quantity} aria-live="polite" className="min-w-6 animate-pop text-center font-semibold tabular-nums">
        {quantity}
      </span>
      <button type="button" aria-label={`Add one ${name}`} onClick={() => update(dishId, quantity + 1)} className={button}>
        <Plus className="size-4" />
      </button>
    </div>
  )
}
