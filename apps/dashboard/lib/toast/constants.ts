import { cookieName } from "../instance"
import type { ToastType } from "."

export const FLASH_COOKIE = cookieName("flash-toast")

export interface FlashToast {
  type: ToastType
  message: string
  description?: string
}
