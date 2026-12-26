"use client"

import { useState } from "react"

/**
 * Tracks which version of a record a form was filled from. `latest` comes from the page, which
 * refreshes on its own; the form keeps its fields, so it has to know when they are out of date.
 */
export function useRecordVersion(latest: string | undefined) {
  const [version, setVersion] = useState(latest)
  const [refused, setRefused] = useState(false)
  return {
    version,
    changed: refused || version !== latest,
    /** After a save from this form. */
    saved(updatedAt: string | undefined) {
      setRefused(false)
      if (updatedAt) setVersion(updatedAt)
    },
    /** After the server refused a save because the record changed. */
    refuse: () => setRefused(true),
  }
}
