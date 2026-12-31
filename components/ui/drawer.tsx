"use client"

import { useEffect, useRef } from "react"
import { X } from "lucide-react"

interface DrawerProps {
  open: boolean
  onClose: () => void
  title: string
  actions?: React.ReactNode
  footer?: React.ReactNode
  children: React.ReactNode
}

/** Side panel on the native <dialog>, which provides focus trapping, Escape and top-layer stacking. */
export function Drawer({ open, onClose, title, actions, footer, children }: DrawerProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (open && !dialog?.open) dialog?.showModal()
    if (!open && dialog?.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="drawer bg-card text-card-foreground shadow-2xl"
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between border-b border-border p-4">
          <h2 className="text-lg font-semibold">{title}</h2>
          <div className="flex items-center gap-1">
            {actions}
            <button type="button" onClick={onClose} aria-label="Close" className="press rounded-lg p-2 hover:bg-muted">
              <X className="size-5" />
            </button>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto overscroll-contain">{children}</div>
        {footer && <footer className="flex gap-3 border-t border-border p-4">{footer}</footer>}
      </div>
    </dialog>
  )
}
