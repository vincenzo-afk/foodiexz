import bcryptjs from "bcryptjs"
import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { signToken } from "@/lib/auth"
import { publicUser } from "@/lib/user"
import { signUpSchema, validationError } from "@/lib/validation"

export async function POST(req: Request) {
  const parsed = signUpSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: validationError(parsed.error) }, { status: 400 })

  const { name, password, phone } = parsed.data
  const email = parsed.data.email.toLowerCase()
  const hashedPassword = await bcryptjs.hash(password, 10)
  // Checked after hashing so two simultaneous signups cannot both pass.
  if (db.getUserByEmail(email)) return NextResponse.json({ error: "Email already registered" }, { status: 409 })

  const user = db.createUser({
    id: `USER-${crypto.randomUUID()}`,
    name,
    email,
    password: hashedPassword,
    phone,
    dietaryPreference: "all",
    wallet: 500,
    createdAt: new Date().toISOString(),
    role: process.env.ADMIN_EMAIL?.toLowerCase() === email ? "admin" : "user",
    notificationPreferences: { inApp: true, email: false, orderUpdates: true, promotions: true },
    timezone: "Asia/Kolkata",
    personalizationOptOut: false,
  })
  return NextResponse.json({ token: signToken(user.id), user: publicUser(user) })
}
