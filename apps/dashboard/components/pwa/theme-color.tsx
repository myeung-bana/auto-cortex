"use client"

import { useTheme } from "next-themes"

/** Colours the browser or installed-app title bar like the page header (--background, light and dark). */
export function ThemeColor() {
  const { resolvedTheme } = useTheme()
  return <meta name="theme-color" content={resolvedTheme === "dark" ? "#0a0a0a" : "#ffffff"} />
}
