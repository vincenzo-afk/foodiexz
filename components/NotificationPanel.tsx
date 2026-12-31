"use client"

import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Bell, CheckCheck, CircleCheck, Info, Package, TriangleAlert } from "lucide-react"
import { api } from "@/lib/api"
import type { DbNotification } from "@/lib/db"
import { Drawer } from "./ui/drawer"

const icons = { success: CircleCheck, warning: TriangleAlert, order: Package, info: Info }

const formatTime = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { hour: "2-digit", minute: "2-digit", day: "numeric", month: "short" })

export function NotificationPanel() {
  const router = useRouter()
  const [items, setItems] = useState<DbNotification[]>([])
  const [open, setOpen] = useState(false)
  const unread = items.filter((n) => !n.read).length

  const load = useCallback(() => {
    api
      .getNotifications()
      .then((response) => setItems(response.notifications))
      .catch(() => undefined)
  }, [])

  useEffect(() => {
    load()
    window.addEventListener("focus", load)
    return () => window.removeEventListener("focus", load)
  }, [load])

  const select = (item: DbNotification) => {
    if (!item.read) {
      setItems((all) => all.map((n) => (n.id === item.id ? { ...n, read: true } : n)))
      void api.markNotificationRead(item.id).catch(load)
    }
    if (item.link) {
      setOpen(false)
      router.push(item.link)
    }
  }

  const readAll = () => {
    setItems((all) => all.map((n) => ({ ...n, read: true })))
    void api.markAllNotificationsRead().catch(load)
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true)
          load()
        }}
        aria-label={`Notifications, ${unread} unread`}
        className="press relative rounded-lg p-2 hover:bg-secondary hover:text-primary"
      >
        <Bell className="size-5" />
        {unread > 0 && (
          <span
            key={unread}
            className="absolute -top-1 -right-1 flex size-5 animate-pop items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground"
          >
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title="Notifications"
        actions={
          unread > 0 && (
            <button type="button" onClick={readAll} aria-label="Mark all as read" className="press rounded-lg p-2 hover:bg-muted">
              <CheckCheck className="size-5" />
            </button>
          )
        }
      >
        {items.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-muted-foreground">
            <Bell className="mb-4 size-12 opacity-50" aria-hidden />
            No notifications yet
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {items.map((item) => {
              const Icon = icons[item.type]
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => select(item)}
                    className={`flex w-full gap-3 p-4 text-left transition-colors hover:bg-muted ${item.read ? "" : "bg-primary/5"}`}
                  >
                    <Icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                    <span className="flex-1">
                      <span className="block font-medium">{item.title}</span>
                      <span className="block text-sm text-muted-foreground">{item.message}</span>
                      <span className="mt-1 block text-xs text-muted-foreground">{formatTime(item.createdAt)}</span>
                    </span>
                    {!item.read && <span className="mt-2 size-2 shrink-0 rounded-full bg-primary" aria-label="Unread" />}
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </Drawer>
    </>
  )
}
