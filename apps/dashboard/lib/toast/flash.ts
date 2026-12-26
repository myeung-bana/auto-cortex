import "server-only"
import { cookies } from "next/headers"
import { FLASH_COOKIE, type FlashToast } from "./constants"

/**
 * Shows a toast on the page a server action redirects to. Call it right before redirect().
 * The browser can read this cookie: never put anything private in it.
 */
export async function flashToast(flash: FlashToast) {
  ;(await cookies()).set(FLASH_COOKIE, JSON.stringify(flash), {
    sameSite: "lax",
    path: "/",
    maxAge: 30,
  })
}
