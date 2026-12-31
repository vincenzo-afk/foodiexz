import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { requireAuth, signToken } from "@/lib/auth"
import { publicUser } from "@/lib/user"

export async function GET(req: Request) {
  const auth = await requireAuth(req)
  if (auth instanceof NextResponse) return auth
  const user = db.getUserById(auth.userId)
  // A valid token for a missing account means the session is dead, so clients should sign out.
  if (!user) return NextResponse.json({ error: "Session expired" }, { status: 401 })
  return NextResponse.json({ token: signToken(user.id), user: publicUser(user) })
}
