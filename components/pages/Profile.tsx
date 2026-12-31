"use client"

import { useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight, CalendarClock, Gift, Heart, LogOut, MapPin, Package, Settings, User, Wallet } from "lucide-react"
import { api } from "@/lib/api"
import { useStore } from "@/store/useStore"
import { RequireAuth } from "../States"
import { Button } from "../ui/button"

function ProfileContent() {
  const router = useRouter()
  const user = useStore((s) => s.user)!
  const favoriteCount = useStore((s) => s.favorites.length)
  const updateProfile = useStore((s) => s.updateProfile)
  const logout = useStore((s) => s.logout)

  useEffect(() => {
    api.getWallet().then(({ wallet }) => updateProfile({ wallet })).catch(() => undefined)
  }, [updateProfile])

  const menu = [
    { icon: Package, label: "My orders", desc: "Track, reorder and review", href: "/orders" },
    { icon: CalendarClock, label: "Scheduled orders", desc: "Plan a future delivery", href: "/scheduled-orders" },
    { icon: MapPin, label: "Saved addresses", desc: `${user.addresses.length} saved`, href: "/addresses" },
    { icon: Heart, label: "Favorites", desc: `${favoriteCount} saved`, href: "/favorites" },
    { icon: Gift, label: "Offers", desc: "Current deals and codes", href: "/offers" },
    { icon: Settings, label: "Settings & wallet", desc: `₹${user.wallet} balance`, href: "/settings" },
  ]

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6 flex items-center gap-4 rounded-2xl bg-linear-to-br from-primary to-[oklch(0.5_0.17_35)] p-6 text-primary-foreground">
        <span className="flex size-16 items-center justify-center rounded-full bg-white/20 text-2xl font-bold">
          {user.name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold">{user.name}</h1>
          <p className="truncate text-sm">{user.email}</p>
          <p className="mt-1 flex items-center gap-1 text-sm">
            <Wallet className="size-4" aria-hidden /> ₹{user.wallet} wallet balance
          </p>
        </div>
      </div>

      <div className="stagger divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
        {menu.map(({ icon: Icon, label, desc, href }) => (
          <Link key={href} href={href} className="group flex items-center gap-4 p-4 transition-colors hover:bg-muted/50">
            <span className="rounded-full bg-primary/10 p-2">
              <Icon className="size-4 text-primary" aria-hidden />
            </span>
            <span className="flex-1">
              <span className="block text-sm font-medium">{label}</span>
              <span className="block text-xs text-muted-foreground">{desc}</span>
            </span>
            <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        ))}
      </div>

      <Button
        variant="outline"
        className="mt-6 w-full border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
        onClick={() => {
          router.push("/")
          logout()
        }}
      >
        <LogOut /> Log out
      </Button>
    </div>
  )
}

export function Profile() {
  return (
    <RequireAuth icon={User} text="View your profile by signing in.">
      <ProfileContent />
    </RequireAuth>
  )
}
