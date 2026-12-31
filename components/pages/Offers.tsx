"use client"

import { useEffect, useState } from "react"
import { Check, Copy, Gift, IndianRupee, Percent, Truck } from "lucide-react"
import { toast } from "sonner"
import { api } from "@/lib/api"
import type { DbOffer } from "@/lib/db"
import { PageTitle } from "../InfoPage"
import { EmptyState, Skeleton } from "../States"
import { Badge } from "../ui/badge"
import { Button } from "../ui/button"

const kinds = {
  percent: { icon: Percent, label: "Percentage off" },
  "free-delivery": { icon: Truck, label: "Free delivery" },
  flat: { icon: IndianRupee, label: "Flat discount" },
}

export function Offers() {
  const [offers, setOffers] = useState<(DbOffer & { expired: boolean })[] | null>(null)
  const [copied, setCopied] = useState("")

  useEffect(() => {
    api.getOffers().then(setOffers).catch(() => setOffers([]))
  }, [])

  const copy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(code)
      toast.success(`Code ${code} copied. Apply it at checkout.`)
    } catch {
      toast.error("Could not copy the code")
    }
  }

  if (offers?.length === 0) {
    return <EmptyState icon={Gift} title="No offers available right now" text="Check back soon for new deals." />
  }
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <PageTitle>Offers & coupons</PageTitle>
      <p className="mt-1 mb-8 text-muted-foreground">Apply a code at checkout and the discount is deducted instantly.</p>
      {!offers ? (
        <Skeleton />
      ) : (
        <div className="stagger space-y-4">
          {offers.map((o) => {
            const { icon: Icon, label } = kinds[o.type as keyof typeof kinds] ?? kinds.flat
            return (
              <article key={o.id} className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-5" aria-hidden />
                </div>
                <div className="flex-1">
                  <h2 className="flex flex-wrap items-center gap-2 font-bold">
                    {o.code} <Badge variant="outline">{o.expired ? "Expired" : label}</Badge>
                  </h2>
                  <p className="text-sm text-muted-foreground">{o.description}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Min order ₹{o.minOrder} · Valid till{" "}
                    {new Date(o.validTill).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => void copy(o.code)} disabled={o.expired}>
                  {copied === o.code ? <Check /> : <Copy />} {copied === o.code ? "Copied" : "Copy code"}
                </Button>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
