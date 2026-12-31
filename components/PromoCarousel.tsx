"use client"

import { useEffect, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

// Matches the seeded offers in lib/seedData.ts.
const promos = [
  { title: "50% OFF", subtitle: "On orders above ₹199, up to ₹100", code: "FOODIE50", background: "linear-gradient(135deg, oklch(0.58 0.21 29), oklch(0.45 0.18 29))" },
  { title: "Free Delivery", subtitle: "On orders above ₹199", code: "FREEDEL", background: "linear-gradient(135deg, oklch(0.6 0.17 50), oklch(0.5 0.2 29))" },
  { title: "₹100 OFF", subtitle: "Welcome offer on orders above ₹299", code: "WELCOME100", background: "linear-gradient(135deg, oklch(0.6 0.13 45), oklch(0.52 0.2 29))" },
]

const arrow =
  "press absolute top-1/2 -mt-5 flex size-10 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30"

export function PromoCarousel() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const go = (step: number) => setIndex((i) => (i + step + promos.length) % promos.length)

  useEffect(() => {
    if (paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    // Restarts on every change, so a manual click always gets a full interval.
    const timer = setTimeout(() => setIndex((i) => (i + 1) % promos.length), 5000)
    return () => clearTimeout(timer)
  }, [index, paused])

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Offers"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative h-48 overflow-hidden rounded-2xl"
    >
      <div
        className="flex h-full transition-transform duration-600 ease-out-soft"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {promos.map((promo, i) => (
          <div
            key={promo.code}
            aria-hidden={i !== index}
            className="flex w-full shrink-0 flex-col items-start justify-center px-16 text-white"
            style={{ background: promo.background }}
          >
            <p className="mb-1 text-3xl font-bold">{promo.title}</p>
            <p className="mb-4">{promo.subtitle}</p>
            <span className="rounded-lg border border-white/30 bg-white/20 px-4 py-2 font-medium">Code: {promo.code}</span>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => go(-1)} aria-label="Previous offer" className={`${arrow} left-3`}>
        <ChevronLeft className="size-6" />
      </button>
      <button type="button" onClick={() => go(1)} aria-label="Next offer" className={`${arrow} right-3`}>
        <ChevronRight className="size-6" />
      </button>
      <div className="absolute inset-x-0 bottom-2 flex justify-center">
        {promos.map((promo, i) => (
          <button key={promo.code} type="button" onClick={() => setIndex(i)} aria-label={`Show offer ${i + 1}`} aria-current={i === index} className="p-2">
            <span className={`block size-2 rounded-full bg-white transition-opacity ${i === index ? "" : "opacity-50"}`} />
          </button>
        ))}
      </div>
    </div>
  )
}
