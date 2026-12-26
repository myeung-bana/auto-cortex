import "server-only"
import packageJson from "../../package.json"
import { RELEASES } from "./releases"

export { RELEASES } from "./releases"

const { version } = packageJson

/** The running version. `build` is the short git commit, or null when it was not known at build time. */
export const app = {
  version,
  build: process.env.APP_BUILD || null,
  release: RELEASES.find((release) => release.version === version) ?? null,
}
