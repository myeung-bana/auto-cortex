"use client"

import { useEffect } from "react"

/**
 * Asks before unsaved changes are lost: on closing or reloading the tab, and on following a
 * link in the app. Next.js gives no way to stop the browser's Back button.
 */
export function useLeaveWarning(unsaved: boolean) {
  useEffect(() => {
    if (!unsaved) return

    function beforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault()
    }
    function click(event: MouseEvent) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return
      const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null
      if (!link || link.target === "_blank") return
      if (link.pathname === location.pathname && link.hash) return
      if (!window.confirm("Leave without saving? Your changes to this listing will be lost.")) {
        event.preventDefault()
        event.stopPropagation()
      }
    }
    window.addEventListener("beforeunload", beforeUnload)
    document.addEventListener("click", click, true)
    return () => {
      window.removeEventListener("beforeunload", beforeUnload)
      document.removeEventListener("click", click, true)
    }
  }, [unsaved])
}
