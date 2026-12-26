import { toast as sonner } from "sonner"

/**
 * The one way to show a toast. Import it from here, never from "sonner", so every
 * message looks and behaves the same. Look and position: components/toast/toaster.tsx.
 *
 * Before a redirect in a server action, use flashToast() from lib/toast/flash instead.
 */
export type ToastType = "success" | "error" | "info" | "warning"

export interface ToastOptions {
  /** A second, quieter line. */
  description?: string
  /** Showing the same id again replaces that toast instead of adding one. */
  id?: string
}

/** Problems stay longer, so there is time to read them. */
const DURATION: Record<ToastType, number> = {
  success: 4_000,
  info: 5_000,
  warning: 8_000,
  error: 8_000,
}

function show(type: ToastType) {
  return (message: string, options?: ToastOptions) =>
    sonner[type](message, { duration: DURATION[type], ...options })
}

export const toast = {
  success: show("success"),
  error: show("error"),
  info: show("info"),
  warning: show("warning"),
}
