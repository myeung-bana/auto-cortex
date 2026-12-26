"use client"

import { createContext, useContext } from "react"
import { formatDate, formatDateTime, formatRelativeTime } from "@/lib/format"

const TimeZoneContext = createContext<string | undefined>(undefined)

export function TimeZoneProvider({
  timeZone,
  children,
}: {
  timeZone: string
  children: React.ReactNode
}) {
  return <TimeZoneContext.Provider value={timeZone}>{children}</TimeZoneContext.Provider>
}

const FORMATS = { date: formatDate, datetime: formatDateTime, relative: formatRelativeTime }

/** A date in the business space's timezone. Use it for every date in the Business Space. */
export function SpaceTime({
  value,
  format = "date",
}: {
  value: string
  format?: keyof typeof FORMATS
}) {
  const timeZone = useContext(TimeZoneContext)
  return (
    <time dateTime={value} suppressHydrationWarning>
      {FORMATS[format](value, timeZone)}
    </time>
  )
}
