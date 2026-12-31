import jwt from "jsonwebtoken"
import { NextResponse, type NextRequest } from "next/server"
import { db, type UserRole } from "@/lib/db"

// Without JWT_SECRET, use a random per-process key rather than a public default that anyone
// could sign tokens with. Accounts are process-local too, so sessions lose nothing extra.
const globalSecret = globalThis as typeof globalThis & { __foodiexzJwtSecret?: string }
const JWT_SECRET =
  process.env.JWT_SECRET || (globalSecret.__foodiexzJwtSecret ??= crypto.randomUUID() + crypto.randomUUID())

export function signToken(userId: string): string {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "30d" })
}

export function decodeToken(token: string): { userId: string } | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    return typeof decoded === "object" && typeof decoded.userId === "string" ? { userId: decoded.userId } : null
  } catch {
    return null
  }
}

export function unauthorized(message = "No token"): NextResponse {
  return NextResponse.json({ error: message }, { status: 401 })
}

export async function requireAuth(req: Request): Promise<{ userId: string } | NextResponse> {
  const header = req.headers.get("authorization")
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null
  if (!token) return unauthorized("No token")
  const decoded = decodeToken(token)
  if (!decoded) return unauthorized("Invalid token")
  return decoded
}

export async function requireRole(req: NextRequest, roles: UserRole[]): Promise<{ userId: string; role: UserRole } | NextResponse> {
  const auth = await requireAuth(req)
  if (auth instanceof NextResponse) return auth
  const role = db.getUserRole(auth.userId)
  if (!roles.includes(role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  return { ...auth, role }
}

export async function requireAdmin(req: NextRequest) {
  return requireRole(req, ["admin"])
}
