import { PageHeader } from "@autocore/ui"
import { MediaLibrary } from "@/components/media/media-library"
import { getDataProvider } from "@/lib/data"
import { MEDIA_PAGE_SIZE } from "@/lib/media/shared"
import { getSessionUser } from "@/lib/session"

export default async function MediaPage() {
  const user = await getSessionUser()
  if (!user) return null
  const initial = await getDataProvider().getMedia(user.businessSpaceId, { limit: MEDIA_PAGE_SIZE })

  return (
    <div className="space-y-6">
      <PageHeader
        title="Media Library"
        description="Upload an image once and use it anywhere in your business space."
      />
      <MediaLibrary initial={initial} />
    </div>
  )
}
