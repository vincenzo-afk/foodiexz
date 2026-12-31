const API_URL = process.env.NEXT_PUBLIC_API_URL || "/api"

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message)
  }
}

async function request(endpoint: string, method = "GET", body?: unknown) {
  const headers = new Headers()
  const token = localStorage.getItem("authToken")
  if (token) headers.set("Authorization", `Bearer ${token}`)
  if (body !== undefined) headers.set("Content-Type", "application/json")

  const response = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await response.json().catch(() => null)
  if (!response.ok) throw new ApiError(data?.error || data?.message || "Something went wrong. Please try again.", response.status)
  return data
}

const id = encodeURIComponent

export const api = {
  // Catalog
  getRestaurants: () => request("/restaurants"),
  getRestaurantById: (restaurantId: string) => request(`/restaurants/${id(restaurantId)}`),
  searchRestaurants: (query: string) => request(`/restaurants/search?q=${id(query)}`),
  searchDishes: (query: string) => request(`/dishes/search?q=${id(query)}`),
  getRecommendations: () => request("/recommendations"),

  // Session
  signup: (name: string, email: string, password: string, phone?: string) =>
    request("/auth/signup", "POST", { name, email, password, phone }),
  login: (email: string, password: string) => request("/auth/login", "POST", { email, password }),
  getSession: () => request("/user"),
  updatePreferences: (preferences: unknown) => request("/notifications/preferences", "PUT", preferences),

  // Orders
  placeOrder: (order: unknown) => request("/orders", "POST", order),
  getOrders: () => request("/orders"),
  getOrderTracking: (orderId: string) => request(`/orders/${id(orderId)}/tracking`),
  cancelOrder: (orderId: string) => request(`/orders/${id(orderId)}`, "DELETE"),
  submitReview: (orderId: string, rating: number, review: string) =>
    request(`/orders/${id(orderId)}/review`, "POST", { rating, review }),
  getScheduledOrders: () => request("/scheduled-orders"),
  createScheduledOrder: (order: unknown) => request("/scheduled-orders", "POST", order),
  cancelScheduledOrder: (orderId: string) => request(`/scheduled-orders/${id(orderId)}`, "DELETE"),

  // Offers and wallet
  getOffers: (orderTotal?: number) => request(orderTotal === undefined ? "/offers" : `/offers?total=${orderTotal}`),
  validateCoupon: (code: string, orderTotal: number) => request("/offers", "POST", { code, orderTotal }),
  getWallet: () => request("/wallet"),
  topUpWallet: (amount: number) => request("/wallet", "POST", { amount }),

  // Addresses
  getAddresses: () => request("/addresses"),
  createAddress: (address: unknown) => request("/addresses", "POST", address),
  updateAddress: (addressId: string, address: unknown) => request(`/addresses/${id(addressId)}`, "PUT", address),
  deleteAddress: (addressId: string) => request(`/addresses/${id(addressId)}`, "DELETE"),
  setDefaultAddress: (addressId: string) => request(`/addresses/${id(addressId)}/default`, "PUT"),

  // Notifications and favorites
  getNotifications: () => request("/notifications"),
  markNotificationRead: (notificationId: string) => request(`/notifications/${id(notificationId)}`, "PUT"),
  markAllNotificationsRead: () => request("/notifications", "POST"),
  addToFavorites: (restaurantId: string) => request(`/favorites/${id(restaurantId)}`, "POST"),
  removeFromFavorites: (restaurantId: string) => request(`/favorites/${id(restaurantId)}`, "DELETE"),

  // Admin
  getAdminOverview: () => request("/admin/overview"),
  getAdminUsers: () => request("/admin/users"),
  updateUserRole: (userId: string, role: string) => request(`/admin/users/${id(userId)}/role`, "PUT", { role }),

  sendContact: (data: { name: string; email: string; message: string }) => request("/contact", "POST", data),

  /** Fire-and-forget: analytics must never delay or break the interface. */
  trackEvent: (event: { name: string; restaurantId?: string; properties?: Record<string, unknown> }) => {
    void request("/analytics", "POST", event).catch(() => undefined)
  },
}

export const errorMessage = (error: unknown, fallback: string) => (error instanceof Error && error.message) || fallback
