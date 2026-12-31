import { db } from "@/lib/db"

function record(userId: string, amount: number, type: "credit" | "debit", reason: string) {
  db.addWalletTransaction({ id: `WT-${crypto.randomUUID()}`, userId, amount, type, reason, at: Date.now() })
}

/** Adds money and returns the new balance, or null when the user does not exist. */
export function creditWallet(userId: string, amount: number, reason: string): number | null {
  const user = db.getUserById(userId)
  if (!user) return null
  const balance = user.wallet + amount
  db.updateUserWallet(userId, balance)
  record(userId, amount, "credit", reason)
  return balance
}

/** Debits the wallet; returns false (and changes nothing) when funds are insufficient. */
export function debitWallet(userId: string, amount: number, reason: string): boolean {
  const user = db.getUserById(userId)
  if (!user || user.wallet < amount) return false
  db.updateUserWallet(userId, user.wallet - amount)
  record(userId, amount, "debit", reason)
  return true
}
