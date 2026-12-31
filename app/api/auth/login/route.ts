import bcryptjs from "bcryptjs"
import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { signToken } from "@/lib/auth"
import { publicUser } from "@/lib/user"
import { loginSchema, validationError } from "@/lib/validation"

export async function POST(req: Request) {
  const parsed = loginSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: validationError(parsed.error) }, { status: 400 })

  const user = db.getUserByEmail(parsed.data.email)
  if (!user || !(await bcryptjs.compare(parsed.data.password, user.password))) {
    return NextResponse.json({ error: "Incorrect email or password" }, { status: 401 })
  }
  return NextResponse.json({ token: signToken(user.id), user: publicUser(user) })
}
