import { db, type DbUser } from "@/lib/db"

/** Public shape of a user, identical across signup, login and session refresh. Never includes the password hash. */
export function publicUser(user: DbUser) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone || "",
    wallet: user.wallet,
    addresses: db.getAddressesByUser(user.id),
    favorites: db.getFavorites(user.id),
    dietaryPreference: user.dietaryPreference,
    role: user.role,
    notificationPreferences: user.notificationPreferences,
    personalizationOptOut: user.personalizationOptOut ?? false,
    createdAt: user.createdAt,
  }
}
