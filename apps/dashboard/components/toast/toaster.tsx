"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import { Toaster as Sonner } from "sonner"
import { toast } from "@/lib/toast"
import { FLASH_COOKIE, type FlashToast } from "@/lib/toast/constants"

/** Mounted once, in the root layout. Shows every toast in the app. */
export function Toaster() {
  const { resolvedTheme } = useTheme()
  return (
    <>
      <Sonner
        theme={resolvedTheme === "dark" ? "dark" : "light"}
        // Centred: top-right would cover the theme button and account menu.
        position="top-center"
        richColors
        closeButton
        style={{ fontFamily: "inherit" }}
        mobileOffset={{ top: "calc(env(safe-area-inset-top) + 1rem)" }}
      />
      {/* After Sonner: it has to be listening before the first toast is sent. */}
      <FlashReader />
    </>
  )
}

/** Shows the toast a server action left before redirecting here (lib/toast/flash). */
function FlashReader() {
  const pathname = usePathname()
  useEffect(() => {
    const flash = takeFlash()
    if (flash) toast[flash.type]?.(flash.message, { description: flash.description })
  }, [pathname])
  return null
}

function takeFlash(): FlashToast | null {
  const prefix = `${FLASH_COOKIE}=`
  const cookie = document.cookie.split("; ").find((entry) => entry.startsWith(prefix))
  if (!cookie) return null
  document.cookie = `${FLASH_COOKIE}=; path=/; max-age=0; samesite=lax`
  try {
    return JSON.parse(decodeURIComponent(cookie.slice(prefix.length)))
  } catch {
    return null
  }
}
