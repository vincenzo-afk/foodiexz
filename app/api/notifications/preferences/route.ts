import { NextResponse, type NextRequest } from "next/server"
import { db } from "@/lib/db"
import { requireAuth } from "@/lib/auth"
import { notificationPreferencesSchema } from "@/lib/featureValidation"
import { z } from "zod"

const preferencesSchema = notificationPreferencesSchema.extend({
  timezone: z.string().trim().min(1).max(64).optional(),
  personalizationOptOut: z.boolean().optional(),
  dietaryPreference: z.enum(["all", "veg", "non-veg"]).optional(),
})

export async function PUT(req: NextRequest) {
  const auth = await requireAuth(req)
  if (auth instanceof NextResponse) return auth
  const parsed = preferencesSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: "Invalid preferences" }, { status: 400 })
  const { timezone, personalizationOptOut, dietaryPreference, ...changes } = parsed.data
  const current = db.getUserById(auth.userId)
  if (!current) return NextResponse.json({ error: "Session expired" }, { status: 401 })
  // Only touch what was sent, so saving one preference never resets another.
  const user = db.updateUserPreferences(auth.userId, {
    notificationPreferences: { inApp: true, email: false, orderUpdates: true, promotions: true, ...current.notificationPreferences, ...changes },
    ...(timezone !== undefined && { timezone }),
    ...(personalizationOptOut !== undefined && { personalizationOptOut }),
    ...(dietaryPreference !== undefined && { dietaryPreference }),
  })
  return NextResponse.json({ success: true, notificationPreferences: user?.notificationPreferences, timezone: user?.timezone, personalizationOptOut: user?.personalizationOptOut })
}
