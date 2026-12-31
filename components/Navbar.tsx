"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { CalendarClock, Heart, LayoutDashboard, MapPin, Menu, Search, ShoppingCart, User, X } from "lucide-react"
import { selectCartCount, useHydrated, useStore } from "@/store/useStore"
import { Logo } from "./Logo"
import { NotificationPanel } from "./NotificationPanel"
import { Button } from "./ui/button"

const iconLink = "press relative rounded-lg p-2 hover:bg-secondary hover:text-primary"

function SearchBox({ className }: { className: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const query = useStore((s) => s.searchQuery)
  const setQuery = useStore((s) => s.setSearchQuery)

  return (
    <label className={`relative block ${className}`}>
      <span className="sr-only">Search restaurants or dishes</span>
      <Search className="absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <input
        type="search"
        placeholder="Search restaurants or dishes..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => pathname !== "/search" && router.push("/search")}
        className="w-full rounded-lg border border-border bg-secondary py-2.5 pr-4 pl-10 transition-colors hover:border-primary/50 focus:border-primary focus:outline-none"
      />
    </label>
  )
}

function CartLink() {
  const count = useStore(selectCartCount)
  return (
    <Link href="/cart" className={iconLink} aria-label={`Cart, ${count} items`}>
      <ShoppingCart className="size-5" />
      {count > 0 && (
        // Re-keying on count replays the pop whenever something is added.
        <span
          key={count}
          className="absolute -top-1 -right-1 flex size-5 animate-pop items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  )
}

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const user = useStore((s) => s.user)
  const hydrated = useHydrated()
  const address = user?.addresses.find((a) => a.isDefault)
  const isAdmin = user?.role === "admin"

  const menu = [
    { href: "/", label: "Home" },
    { href: "/offers", label: "Offers" },
    ...(user
      ? [
          { href: "/favorites", label: "Favorites" },
          { href: "/orders", label: "Orders" },
          { href: "/scheduled-orders", label: "Scheduled orders" },
          { href: "/profile", label: "Profile" },
        ]
      : [{ href: "/auth", label: "Sign in" }]),
    ...(isAdmin ? [{ href: "/admin", label: "Admin dashboard" }] : []),
  ]

  return (
    <nav className="sticky top-0 z-40 border-b border-border bg-card" style={{ viewTransitionName: "site-nav" }}>
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex h-16 items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2" aria-label="FoodiezX home">
            <Logo />
            <span className="hidden text-lg font-bold text-primary sm:inline">FoodiezX</span>
          </Link>

          <Link href="/addresses" className="press hidden max-w-52 items-center gap-3 rounded-lg bg-secondary px-4 py-2 hover:bg-secondary/80 md:flex">
            <MapPin className="size-4 shrink-0 text-primary" aria-hidden />
            <span className="min-w-0">
              <span className="block text-sm font-medium">{address?.type ?? "New Delhi"}</span>
              <span className="block truncate text-xs text-muted-foreground">{address?.address ?? "Connaught Place"}</span>
            </span>
          </Link>

          <SearchBox className="hidden max-w-md flex-1 md:block" />

          <div className="flex items-center gap-1">
            {user && <NotificationPanel />}
            <div className="hidden items-center gap-1 md:flex">
              {user && (
                <>
                  <Link href="/favorites" className={iconLink} aria-label="Favorites">
                    <Heart className="size-5" />
                  </Link>
                  <Link href="/scheduled-orders" className={iconLink} aria-label="Scheduled orders">
                    <CalendarClock className="size-5" />
                  </Link>
                </>
              )}
              {isAdmin && (
                <Link href="/admin" className={iconLink} aria-label="Admin dashboard">
                  <LayoutDashboard className="size-5" />
                </Link>
              )}
            </div>
            <CartLink />
            <div className="ml-2 hidden md:block">
              {user ? (
                <Link href="/profile" className="press flex items-center gap-2 rounded-lg border border-border px-3 py-2 hover:bg-secondary">
                  <User className="size-5" aria-hidden />
                  <span className="text-sm font-medium">{user.name.split(" ")[0]}</span>
                </Link>
              ) : (
                <Button asChild className={hydrated ? "" : "invisible"}>
                  <Link href="/auth">Sign in</Link>
                </Button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-expanded={menuOpen}
              aria-label="Menu"
              className={`${iconLink} md:hidden`}
            >
              {menuOpen ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </div>
        </div>
        <div className="pb-3 md:hidden">
          <SearchBox className="" />
        </div>
      </div>

      <div className="collapsible md:hidden" data-open={menuOpen}>
        <ul>
          {menu.map(({ href, label }) => (
            <li key={href} className="border-t border-border">
              <Link href={href} onClick={() => setMenuOpen(false)} className="block px-6 py-3 hover:bg-secondary">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}
