import { ApiError, errorMessage } from "./api/errors"

/** What a save action returns. Errors are not thrown: Next.js hides thrown messages in production. */
export interface SaveResult {
  error?: string
  /** Not saved: someone else changed the record after this form was opened. */
  changed?: boolean
  /** The record's new version, for the next save from the same form. */
  updatedAt?: string
}

export function saveError(error: unknown, fallback: string): SaveResult {
  if (error instanceof ApiError && error.code === "record-changed") {
    return { error: error.message, changed: true }
  }
  return { error: errorMessage(error, fallback) }
}
