import "server-only"
import { getDataProvider } from "../data"
import { hasModule } from "../modules"
import { getSessionUser } from "../session"

/** Whether forms may offer images from the Media Library: it can be switched off per space. */
export async function mediaLibraryEnabled(): Promise<boolean> {
  const user = await getSessionUser()
  if (!user) return false
  const space = await getDataProvider().getBusinessSpace(user.businessSpaceId)
  return hasModule("media", user, space)
}
