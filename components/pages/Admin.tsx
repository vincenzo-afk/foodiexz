"use client"

import { useCallback, useEffect, useState } from "react"
import { BarChart3, BellRing, RefreshCw, ShieldCheck, Store, Users } from "lucide-react"
import { toast } from "sonner"
import { api, errorMessage } from "@/lib/api"
import type { DbAuditLog, UserRole } from "@/lib/db"
import { useStore } from "@/store/useStore"
import { PageTitle } from "../InfoPage"
import { EmptyState, RequireAuth, Skeleton } from "../States"
import { Button } from "../ui/button"

interface Overview {
  users: number
  restaurants: number
  openRestaurants: number
  activeOrders: number
  searches: number
  restaurantViews: number
  cartAdds: number
  confirmedOrders: number
  cancelledOrders: number
  revenue: number
  scheduledOrders: number
  failedNotifications: unknown[]
  recentAudit: DbAuditLog[]
}
interface AdminUser {
  id: string
  name: string
  email: string
  role: UserRole
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="overflow-hidden rounded-xl border border-border bg-card">
      <h2 className="border-b border-border p-5 font-bold">{title}</h2>
      {children}
    </section>
  )
}

function Dashboard() {
  const [overview, setOverview] = useState<Overview | null>(null)
  const [users, setUsers] = useState<AdminUser[]>([])

  const load = useCallback(async () => {
    try {
      const [nextOverview, nextUsers] = await Promise.all([api.getAdminOverview(), api.getAdminUsers()])
      setOverview(nextOverview)
      setUsers(nextUsers)
    } catch (error) {
      toast.error(errorMessage(error, "Could not load the dashboard"))
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const changeRole = async (id: string, role: UserRole) => {
    try {
      await api.updateUserRole(id, role)
      setUsers((all) => all.map((u) => (u.id === id ? { ...u, role } : u)))
      toast.success("User role updated")
    } catch (error) {
      toast.error(errorMessage(error, "Could not update the role"))
    }
  }

  if (!overview) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <Skeleton />
      </div>
    )
  }

  const metrics = [
    { label: "Users", value: overview.users, icon: Users },
    { label: "Open restaurants", value: `${overview.openRestaurants}/${overview.restaurants}`, icon: Store },
    { label: "Active orders", value: overview.activeOrders, icon: BellRing },
    { label: "Revenue", value: `₹${overview.revenue.toLocaleString("en-IN")}`, icon: BarChart3 },
  ]
  const health = [
    ["Confirmed orders", overview.confirmedOrders],
    ["Cancelled orders", overview.cancelledOrders],
    ["Scheduled orders", overview.scheduledOrders],
    ["Failed notifications", overview.failedNotifications.length],
  ]
  const funnel = [
    ["Searches", overview.searches],
    ["Restaurant views", overview.restaurantViews],
    ["Cart additions", overview.cartAdds],
    ["Confirmed orders", overview.confirmedOrders],
  ]

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div className="flex items-center justify-between gap-4">
        <PageTitle back="/">Operations dashboard</PageTitle>
        <Button variant="outline" onClick={() => void load()}>
          <RefreshCw /> Refresh
        </Button>
      </div>

      <div className="stagger grid grid-cols-2 gap-4 lg:grid-cols-4">
        {metrics.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-xl border border-border bg-card p-5">
            <Icon className="mb-3 size-5 text-primary" aria-hidden />
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="mt-1 text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="User access">
          <ul className="divide-y divide-border">
            {users.map((u) => (
              <li key={u.id} className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="truncate font-medium">{u.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                </div>
                <select
                  aria-label={`Role for ${u.name}`}
                  value={u.role}
                  onChange={(e) => void changeRole(u.id, e.target.value as UserRole)}
                  className="rounded-lg border border-border bg-background px-2 py-1.5 text-sm"
                >
                  <option value="user">User</option>
                  <option value="restaurant_manager">Restaurant manager</option>
                  <option value="admin">Admin</option>
                </select>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="System health">
          <dl className="space-y-4 p-5 text-sm">
            {health.map(([label, value]) => (
              <div key={label} className="flex justify-between">
                <dt>{label}</dt>
                <dd className="font-bold">{value}</dd>
              </div>
            ))}
          </dl>
        </Panel>
      </div>

      <Panel title="Conversion funnel">
        <dl className="grid grid-cols-2 gap-4 p-5 text-sm md:grid-cols-4">
          {funnel.map(([label, value]) => (
            <div key={label}>
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="mt-1 text-2xl font-bold">{value}</dd>
            </div>
          ))}
        </dl>
      </Panel>

      <Panel title="Recent audit activity">
        {overview.recentAudit.length === 0 ? (
          <p className="p-5 text-sm text-muted-foreground">Audit activity will appear here.</p>
        ) : (
          <ul className="divide-y divide-border text-sm">
            {overview.recentAudit.map((entry) => (
              <li key={entry.id} className="flex justify-between gap-4 p-4">
                <span className="min-w-0 truncate">{entry.action} · {entry.targetType}/{entry.targetId}</span>
                <span className="shrink-0 text-muted-foreground">{new Date(entry.createdAt).toLocaleString("en-IN")}</span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  )
}

export function Admin() {
  const isAdmin = useStore((s) => s.user?.role === "admin")
  return (
    <RequireAuth icon={ShieldCheck} text="Sign in with an administrator account.">
      {isAdmin ? (
        <Dashboard />
      ) : (
        <EmptyState
          icon={ShieldCheck}
          title="Admin access required"
          text="This workspace is only available to FoodiezX administrators."
          action={{ href: "/", label: "Back to FoodiezX" }}
        />
      )}
    </RequireAuth>
  )
}
