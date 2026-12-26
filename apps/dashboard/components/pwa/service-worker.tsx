"use client"

import { useEffect } from "react"

/** Registers public/sw.js, which shows the offline page. Production only, so it never gets in the way of `next dev`. */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return
    navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch((error) => {
      console.warn("Service worker not registered", error)
    })
  }, [])
  return null
}
