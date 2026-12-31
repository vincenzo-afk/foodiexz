"use client"

import { useState } from "react"
import { SlidersHorizontal } from "lucide-react"
import { NO_FILTERS, useStore, type Filters } from "@/store/useStore"
import { Button } from "./ui/button"
import { Chip } from "./ui/chip"
import { Drawer } from "./ui/drawer"

const MAX_PRICE = 1000
const ratings = [4.7, 4.5, 4]

export function FilterPanel({ cuisines, onApply }: { cuisines: string[]; onApply: (filters: Filters) => void }) {
  const filters = useStore((s) => s.filters)
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(filters)
  const active = [filters.rating, filters.maxPrice, filters.cuisine.length, filters.vegOnly].filter(Boolean).length

  const apply = (next: Filters) => {
    onApply(next)
    setOpen(false)
  }

  return (
    <>
      <Chip
        active={active > 0}
        aria-haspopup="dialog"
        onClick={() => {
          setDraft(filters)
          setOpen(true)
        }}
      >
        <SlidersHorizontal className="size-4" aria-hidden /> Filters{active > 0 && ` (${active})`}
      </Chip>

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title="Filters"
        footer={
          <>
            <Button variant="outline" size="lg" className="flex-1" onClick={() => apply(NO_FILTERS)}>
              Clear all
            </Button>
            <Button size="lg" className="flex-1" onClick={() => apply(draft)}>
              Apply filters
            </Button>
          </>
        }
      >
        <div className="space-y-8 p-6">
          <fieldset>
            <legend className="mb-3 font-semibold">Minimum rating</legend>
            <div className="flex flex-wrap gap-2">
              {ratings.map((rating) => (
                <Chip
                  key={rating}
                  active={draft.rating === rating}
                  onClick={() => setDraft({ ...draft, rating: draft.rating === rating ? null : rating })}
                >
                  {rating}+ ★
                </Chip>
              ))}
            </div>
          </fieldset>

          <label className="block">
            <span className="mb-3 flex justify-between font-semibold">
              Price for two
              <span className="text-muted-foreground">{draft.maxPrice ? `Up to ₹${draft.maxPrice}` : "Any"}</span>
            </span>
            <input
              type="range"
              min={200}
              max={MAX_PRICE}
              step={50}
              value={draft.maxPrice ?? MAX_PRICE}
              onChange={(e) => {
                const value = Number(e.target.value)
                setDraft({ ...draft, maxPrice: value === MAX_PRICE ? null : value })
              }}
              className="w-full accent-primary"
            />
          </label>

          <fieldset>
            <legend className="mb-3 font-semibold">Cuisine</legend>
            <div className="flex flex-wrap gap-2">
              {cuisines.map((cuisine) => {
                const selected = draft.cuisine.includes(cuisine)
                return (
                  <Chip
                    key={cuisine}
                    active={selected}
                    onClick={() =>
                      setDraft({
                        ...draft,
                        cuisine: selected ? draft.cuisine.filter((c) => c !== cuisine) : [...draft.cuisine, cuisine],
                      })
                    }
                  >
                    {cuisine}
                  </Chip>
                )
              })}
            </div>
          </fieldset>

          <label className="flex cursor-pointer items-center gap-3 font-semibold">
            <input
              type="checkbox"
              checked={draft.vegOnly}
              onChange={(e) => setDraft({ ...draft, vegOnly: e.target.checked })}
              className="size-4 accent-primary"
            />
            Has vegetarian dishes
          </label>
        </div>
      </Drawer>
    </>
  )
}
