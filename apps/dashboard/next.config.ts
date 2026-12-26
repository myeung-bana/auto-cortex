import { execSync } from "node:child_process"
import type { NextConfig } from "next"

/** Short git commit for the Help page: from the host's variable, or git; empty if neither is there. */
function buildCommit(): string {
  const fromHost = process.env.APP_BUILD ?? process.env.VERCEL_GIT_COMMIT_SHA
  if (fromHost) return fromHost.slice(0, 7)
  try {
    return execSync("git rev-parse --short=7 HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim()
  } catch {
    return ""
  }
}

const nextConfig: NextConfig = {
  env: { APP_BUILD: buildCommit() },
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
