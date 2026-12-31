"use client"

import { useSyncExternalStore } from "react"
import { toast } from "sonner"
import { create } from "zustand"
import { persist } from "zustand/middleware"
import { api, ApiError } from "@/lib/api"
import { calculateBill } from "@/lib/pricing"

export interface Address {
  id: string
  type?: string
  address: string
  landmark?: string
  lat?: number
  lng?: number
  isDefault: boolean
}

export interface User {
  id: string
  name: string
  email: string
  phone: string
  addresses: Address[]
  dietaryPreference: "all" | "veg" | "non-veg"
  wallet: number
  role: "user" | "admin" | "restaurant_manager"
  notificationPreferences?: { inApp: boolean; email: boolean; orderUpdates: boolean; promotions: boolean }
  personalizationOptOut?: boolean
  createdAt?: string
}

export interface CartItem {
  dishId: string
  restaurantId: string
  restaurantName: string
  name: string
  price: number
  quantity: number
  image: string
  isVeg: boolean
}

export interface Filters {
  rating: number | null
  maxPrice: number | null
  cuisine: string[]
  vegOnly: boolean
}

export const NO_FILTERS: Filters = { rating: null, maxPrice: null, cuisine: [], vegOnly: false }

interface AppState {
  user: User | null
  login: (email: string, password: string) => Promise<void>
  signup: (name: string, email: string, password: string, phone: string) => Promise<void>
  logout: () => void
  hydrateSession: () => Promise<void>
  updateProfile: (data: Partial<User>) => void
  refreshAddresses: () => Promise<Address[]>

  cart: CartItem[]
  addToCart: (item: Omit<CartItem, "quantity">, quantity?: number) => void
  updateQuantity: (dishId: string, quantity: number) => void
  clearCart: () => void

  favorites: string[]
  toggleFavorite: (restaurantId: string) => Promise<void>

  recentlyViewed: string[]
  addToRecentlyViewed: (restaurantId: string) => void
  clearRecentlyViewed: () => void

  searchQuery: string
  setSearchQuery: (query: string) => void
  filters: Filters
  setFilters: (filters: Partial<Filters>) => void
}

type Session = { token: string; user: User & { favorites?: string[] } }
type Persisted = Pick<AppState, "user" | "cart" | "favorites" | "recentlyViewed">

const TOKEN_KEY = "authToken"

const pickPersisted = (s: Partial<Persisted>): Persisted => ({
  user: s.user ?? null,
  cart: s.cart ?? [],
  favorites: s.favorites ?? [],
  recentlyViewed: s.recentlyViewed ?? [],
})

export const useStore = create<AppState>()(
  persist<AppState, [], [], Persisted>(
    (set, get) => {
      const startSession = ({ token, user: { favorites = [], ...user } }: Session) => {
        localStorage.setItem(TOKEN_KEY, token)
        set({ user, favorites })
      }

      return {
        user: null,
        login: async (email, password) => startSession(await api.login(email, password)),
        signup: async (name, email, password, phone) => startSession(await api.signup(name, email, password, phone)),
        logout: () => {
          localStorage.removeItem(TOKEN_KEY)
          set({ user: null, cart: [], favorites: [], recentlyViewed: [] })
        },
        hydrateSession: async () => {
          if (!localStorage.getItem(TOKEN_KEY)) {
            if (get().user) set({ user: null, favorites: [] })
            return
          }
          try {
            startSession(await api.getSession())
          } catch (error) {
            // Only a rejected token ends the session; being offline should not sign anyone out.
            if (error instanceof ApiError && error.status === 401) {
              localStorage.removeItem(TOKEN_KEY)
              set({ user: null, favorites: [] })
            }
          }
        },
        updateProfile: (data) => set((s) => (s.user ? { user: { ...s.user, ...data } } : s)),
        refreshAddresses: async () => {
          const addresses: Address[] = await api.getAddresses()
          get().updateProfile({ addresses })
          return addresses
        },

        cart: [],
        addToCart: (item, quantity = 1) => {
          const { cart } = get()
          const known = cart.some((i) => i.restaurantId === item.restaurantId)
          set({
            cart: cart.some((i) => i.dishId === item.dishId)
              ? cart.map((i) => (i.dishId === item.dishId ? { ...i, quantity: Math.min(99, i.quantity + quantity) } : i))
              : [...cart, { ...item, quantity }],
          })
          if (cart.length > 0 && !known) toast.info("Ordering from another restaurant adds a ₹20 delivery fee")
          api.trackEvent({ name: "cart_item_added", restaurantId: item.restaurantId, properties: { dishId: item.dishId, quantity } })
        },
        updateQuantity: (dishId, quantity) =>
          set((s) => ({
            cart:
              quantity <= 0
                ? s.cart.filter((i) => i.dishId !== dishId)
                : s.cart.map((i) => (i.dishId === dishId ? { ...i, quantity: Math.min(99, quantity) } : i)),
          })),
        clearCart: () => set({ cart: [] }),

        favorites: [],
        toggleFavorite: async (restaurantId) => {
          if (!get().user) {
            toast.error("Please sign in to save favorites")
            return
          }
          const saved = get().favorites.includes(restaurantId)
          const apply = (add: boolean) =>
            set((s) => {
              const rest = s.favorites.filter((id) => id !== restaurantId)
              return { favorites: add ? [...rest, restaurantId] : rest }
            })
          // Update instantly, then roll back if the server disagrees.
          apply(!saved)
          try {
            await (saved ? api.removeFromFavorites(restaurantId) : api.addToFavorites(restaurantId))
          } catch {
            apply(saved)
            toast.error("Could not update favorites")
          }
        },

        recentlyViewed: [],
        addToRecentlyViewed: (id) =>
          set((s) => ({ recentlyViewed: [id, ...s.recentlyViewed.filter((other) => other !== id)].slice(0, 5) })),
        clearRecentlyViewed: () => set({ recentlyViewed: [] }),

        searchQuery: "",
        setSearchQuery: (searchQuery) => set({ searchQuery }),
        filters: NO_FILTERS,
        setFilters: (filters) => set((s) => ({ filters: { ...s.filters, ...filters } })),
      }
    },
    {
      name: "foodiezx-storage",
      version: 2,
      // Restored by <Providers> after hydration so server and client markup match.
      skipHydration: true,
      partialize: pickPersisted,
      migrate: (old) => pickPersisted((old ?? {}) as Partial<Persisted>),
    },
  ),
)

const subscribeHydration = (onChange: () => void) => useStore.persist.onFinishHydration(onChange)

/** False during server render and until saved state (session, cart) has been restored. */
export const useHydrated = () =>
  useSyncExternalStore(subscribeHydration, () => useStore.persist.hasHydrated(), () => false)

export const selectCartCount = (s: AppState) => s.cart.reduce((sum, i) => sum + i.quantity, 0)
export const selectSubtotal = (s: AppState) => s.cart.reduce((sum, i) => sum + i.price * i.quantity, 0)

/** Current bill for the cart, using the same rules the server enforces. */
export function useBill(extras: { discount?: number; tip?: number } = {}) {
  const subtotal = useStore(selectSubtotal)
  const restaurantCount = useStore((s) => new Set(s.cart.map((i) => i.restaurantId)).size)
  return calculateBill({ subtotal, restaurantCount, ...extras })
}
