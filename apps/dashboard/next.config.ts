import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  transpilePackages: ["@autocore/ui", "@autocore/utils"],
  experimental: {
    // Media uploads go through a server action: 4 MB per image plus form overhead.
    serverActions: { bodySizeLimit: "5mb" },
  },
}

export default nextConfig
