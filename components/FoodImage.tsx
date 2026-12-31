"use client"

import { useState } from "react"
import { ImageOff } from "lucide-react"
import { cn } from "@/lib/utils"

/** Asks Unsplash for the size and format we actually display instead of a 1080px JPEG. */
function sized(src: string, width: number) {
  if (!src.startsWith("https://images.unsplash.com/")) return src
  return `${src.split("?")[0]}?auto=format&fit=crop&crop=entropy&q=70&w=${width}`
}

interface FoodImageProps {
  src?: string
  alt: string
  /** Widest size in CSS pixels at which the image is displayed. */
  width: number
  priority?: boolean
  className?: string
}

export function FoodImage({ src, alt, width, priority, className }: FoodImageProps) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <div role="img" aria-label={alt} className={cn("flex items-center justify-center bg-muted text-muted-foreground", className)}>
        <ImageOff className="size-6 opacity-40" aria-hidden />
      </div>
    )
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- Unsplash's CDN already resizes and converts formats
    <img
      // Catches images that failed before React attached onError.
      ref={(img) => {
        if (img?.complete && img.naturalWidth === 0) setFailed(true)
      }}
      src={sized(src, width)}
      srcSet={`${sized(src, width)} 1x, ${sized(src, width * 2)} 2x`}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      onError={() => setFailed(true)}
      className={cn("bg-muted object-cover", className)}
    />
  )
}
