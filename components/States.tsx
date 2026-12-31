"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import type { LucideIcon } from "lucide-react"
import { useHydrated, useStore } from "@/store/useStore"
import { Button } from "./ui/button"

export function Skeleton({ rows = 3, className = "h-28" }: { rows?: number; className?: string }) {
  return (
    <div role="status" aria-label="Loading" className="space-y-4">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className={`animate-pulse rounded-xl bg-muted ${className}`} />
      ))}
    </div>
  )
}

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  text?: string
  action?: { href: string; label: string }
}

export function EmptyState({ icon: Icon, title, text, action }: EmptyStateProps) {
  return (
    <div className="mx-auto max-w-2xl animate-rise px-4 py-16 text-center">
      <Icon className="mx-auto mb-4 size-12 text-muted-foreground opacity-50" aria-hidden />
      <h2 className="mb-2 text-2xl font-bold">{title}</h2>
      {text && <p className="mb-6 text-muted-foreground">{text}</p>}
      {action && (
        <Button asChild>
          <Link href={action.href}>{action.label}</Link>
        </Button>
      )}
    </div>
  )
}

/** Renders children only for signed-in users; waits for the saved session so nobody sees a false sign-in prompt. */
export function RequireAuth({ icon, text, children }: { icon: LucideIcon; text: string; children: React.ReactNode }) {
  const hydrated = useHydrated()
  const signedIn = useStore((s) => s.user !== null)
  const pathname = usePathname()

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <Skeleton />
      </div>
    )
  }
  if (!signedIn) {
    return (
      <EmptyState
        icon={icon}
        title="Please sign in"
        text={text}
        action={{ href: `/auth?next=${encodeURIComponent(pathname)}`, label: "Sign in" }}
      />
    )
  }
  return children
}
