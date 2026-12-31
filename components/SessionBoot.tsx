"use client"

import { useEffect } from "react"
import { useStore } from "@/store/useStore"

/** Restores saved state after hydration, then confirms the session with the server. */
export function SessionBoot() {
  useEffect(() => {
    void Promise.resolve(useStore.persist.rehydrate()).then(() => useStore.getState().hydrateSession())
  }, [])
  return null
}
