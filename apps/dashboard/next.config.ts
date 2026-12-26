import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  transpilePackages: ["@autocore/ui", "@autocore/utils"],
  // Never stream page metadata: it would land in <body>, where browsers ignore the
  // manifest link, and the Dashboard could not be installed as an app.
  htmlLimitedBots: /.*/,
  experimental: {
    // Media uploads go through a server action: 4 MB per image plus form overhead.
    serverActions: { bodySizeLimit: "5mb" },
  },
}

export default nextConfig
