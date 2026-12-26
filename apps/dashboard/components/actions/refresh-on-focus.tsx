"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"

const MIN_INTERVAL_MS = 5_000

/**
 * Fetches the page's data again when the user comes back to it, so changes made elsewhere show.
 * What is typed in a form stays: the refresh keeps client state.
 */
export function RefreshOnFocus() {
  const router = useRouter()
  useEffect(() => {
    let last = Date.now()
    function refresh() {
      if (document.visibilityState !== "visible" || Date.now() - last < MIN_INTERVAL_MS) return
      last = Date.now()
      router.refresh()
    }
    window.addEventListener("focus", refresh)
    document.addEventListener("visibilitychange", refresh)
    return () => {
      window.removeEventListener("focus", refresh)
      document.removeEventListener("visibilitychange", refresh)
    }
  }, [router])
  return null
}
