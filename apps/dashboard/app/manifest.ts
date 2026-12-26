import type { MetadataRoute } from "next"
import { appIcon, instance } from "@/lib/instance"

/** Lets the Dashboard be installed as an app. Names and icons come from instance.config.ts. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: instance.product.name,
    short_name: instance.product.shortName ?? instance.product.name,
    description: instance.product.description,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: appIcon("icon-192.png"), sizes: "192x192", type: "image/png" },
      { src: appIcon("icon-512.png"), sizes: "512x512", type: "image/png" },
      { src: appIcon("maskable-512.png"), sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  }
}
