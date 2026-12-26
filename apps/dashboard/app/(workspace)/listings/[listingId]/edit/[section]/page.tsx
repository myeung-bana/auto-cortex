import { notFound, redirect } from "next/navigation"
import { ROUTES } from "@/lib/constants/routes"

/** The edit page used to be split into tabs. Their addresses lead to the matching section. */
const MOVED: Record<string, string> = {
  gallery: "photos",
  pricing: "price",
  details: "vehicle",
  features: "features",
}

export default async function MovedEditSection({
  params,
}: {
  params: Promise<{ listingId: string; section: string }>
}) {
  const { listingId, section } = await params
  if (!Object.hasOwn(MOVED, section)) notFound()
  redirect(`${ROUTES.listingEdit(listingId)}#${MOVED[section]}`)
}
