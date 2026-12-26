/** What people paste into Claude to connect it. `key` may be a placeholder. */
export interface McpConnection {
  /** Names the connection in Claude. */
  name: string
  url: string
  key: string
}

/** Letters, digits and dashes only: Claude uses it in tool names. */
export function connectionName(spaceName: string) {
  const slug = spaceName
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
  return slug || "business-space"
}

/**
 * For claude_desktop_config.json, which only starts local programs: mcp-remote passes the
 * messages on. The header has no space in `args` because some versions split it there.
 */
export function desktopConfig({ name, url, key }: McpConnection) {
  return JSON.stringify(
    {
      mcpServers: {
        [name]: {
          command: "npx",
          args: ["-y", "mcp-remote", url, "--header", "Authorization:${AUTH_HEADER}"],
          env: { AUTH_HEADER: `Bearer ${key}` },
        },
      },
    },
    null,
    2
  )
}

export function claudeCodeCommand({ name, url, key }: McpConnection) {
  return `claude mcp add --transport http ${name} ${url} --header "Authorization: Bearer ${key}"`
}
