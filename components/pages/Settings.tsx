"use client"

import { useState } from "react"
import { Bell, Leaf, Shield, Sparkles, User as UserIcon, Wallet, type LucideIcon } from "lucide-react"
import { toast } from "sonner"
import { api, errorMessage } from "@/lib/api"
import { useStore, type User } from "@/store/useStore"
import { PageTitle } from "../InfoPage"
import { RequireAuth } from "../States"
import { Button } from "../ui/button"
import { Chip } from "../ui/chip"
import { Input } from "../ui/input"
import { Switch } from "../ui/switch"

const MAX_TOP_UP = 10_000 // Matches walletTopUpSchema on the server.

function Section({ icon: Icon, title, text, children }: { icon: LucideIcon; title: string; text?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <h2 className="mb-2 flex items-center gap-2 font-bold">
        <Icon className="size-5 text-primary" aria-hidden /> {title}
      </h2>
      {text && <p className="mb-4 text-sm text-muted-foreground">{text}</p>}
      {children}
    </section>
  )
}

function SettingsContent() {
  const user = useStore((s) => s.user)!
  const updateProfile = useStore((s) => s.updateProfile)
  const [amount, setAmount] = useState("")
  const [toppingUp, setToppingUp] = useState(false)
  const notificationsOn = user.notificationPreferences?.inApp ?? true

  // Apply instantly and restore the previous value if saving fails.
  const save = async (local: Partial<User>, remote: Record<string, unknown>) => {
    const previous = Object.fromEntries(Object.keys(local).map((key) => [key, user[key as keyof User]]))
    updateProfile(local)
    try {
      await api.updatePreferences(remote)
    } catch (error) {
      updateProfile(previous)
      toast.error(errorMessage(error, "Could not save this preference"))
    }
  }

  const topUp = async (value: number) => {
    setToppingUp(true)
    try {
      const { wallet } = await api.topUpWallet(value)
      updateProfile({ wallet })
      setAmount("")
      toast.success(`₹${value} added to your wallet`)
    } catch (error) {
      toast.error(errorMessage(error, "Top-up failed"))
    } finally {
      setToppingUp(false)
    }
  }

  const details = [
    ["Name", user.name],
    ["Email", user.email],
    ["Phone", user.phone || "Not added"],
    ["Member since", user.createdAt ? new Date(user.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" }) : "-"],
  ]

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-8">
      <PageTitle back="/profile">Settings</PageTitle>

      <Section icon={Wallet} title="FoodiezX wallet" text="Top up and pay instantly at checkout.">
        <p className="mb-4 flex items-center justify-between rounded-lg bg-muted px-4 py-3 text-sm">
          Current balance
          <span key={user.wallet} className="animate-pop text-xl font-bold text-primary tabular-nums">₹{user.wallet}</span>
        </p>
        <div className="mb-3 flex flex-wrap gap-2">
          {[100, 200, 500].map((value) => (
            <Chip key={value} active={false} disabled={toppingUp} onClick={() => void topUp(value)}>
              + ₹{value}
            </Chip>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            void topUp(Number(amount))
          }}
          className="flex gap-2"
        >
          <Input
            type="number"
            aria-label="Top-up amount"
            placeholder={`Other amount (max ₹${MAX_TOP_UP.toLocaleString("en-IN")})`}
            min={1}
            max={MAX_TOP_UP}
            step={1}
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <Button type="submit" disabled={toppingUp}>
            {toppingUp ? "Adding..." : "Add money"}
          </Button>
        </form>
      </Section>

      <Section icon={Leaf} title="Dietary preference" text="Used to tailor your restaurant recommendations.">
        <div className="flex flex-wrap gap-2">
          {(["all", "veg", "non-veg"] as const).map((value) => (
            <Chip
              key={value}
              active={user.dietaryPreference === value}
              onClick={() => void save({ dietaryPreference: value }, { dietaryPreference: value })}
            >
              {{ all: "All", veg: "Vegetarian", "non-veg": "Non-vegetarian" }[value]}
            </Chip>
          ))}
        </div>
      </Section>

      <Section icon={Bell} title="Notifications">
        <div className="flex items-center justify-between gap-4 text-sm text-muted-foreground">
          Receive updates about orders and offers.
          <Switch
            label="Notifications"
            checked={notificationsOn}
            onChange={(on) => {
              const changes = { inApp: on, orderUpdates: on, promotions: on }
              void save({ notificationPreferences: { email: false, ...user.notificationPreferences, ...changes } }, changes)
            }}
          />
        </div>
      </Section>

      <Section icon={Sparkles} title="Personalized discovery">
        <div className="flex items-center justify-between gap-4 text-sm text-muted-foreground">
          Use your favorites and order history to improve recommendations.
          <Switch
            label="Personalized discovery"
            checked={!user.personalizationOptOut}
            onChange={(on) => void save({ personalizationOptOut: !on }, { personalizationOptOut: !on })}
          />
        </div>
      </Section>

      <Section icon={UserIcon} title="Account">
        <dl className="grid grid-cols-2 gap-3 text-sm">
          {details.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="truncate font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </div>
  )
}

export function Settings() {
  return (
    <RequireAuth icon={Shield} text="Manage your settings by signing in.">
      <SettingsContent />
    </RequireAuth>
  )
}
