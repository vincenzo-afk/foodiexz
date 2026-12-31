import { NextResponse, type NextRequest } from "next/server"
import { db } from "@/lib/db"
import { requireAuth } from "@/lib/auth"
import { validationError, walletTopUpSchema } from "@/lib/validation"
import { creditWallet } from "@/lib/wallet"

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req)
  if (auth instanceof NextResponse) return auth

  const parsed = walletTopUpSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: validationError(parsed.error) }, { status: 400 })
  const wallet = creditWallet(auth.userId, parsed.data.amount, parsed.data.reason || "Wallet top-up")
  if (wallet === null) return NextResponse.json({ error: "User not found" }, { status: 404 })
  return NextResponse.json({ wallet })
}

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req)
  if (auth instanceof NextResponse) return auth

  const user = db.getUserById(auth.userId)
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 })
  return NextResponse.json({ wallet: user.wallet, transactions: db.getWalletTransactions(user.id).slice(-20) })
}
