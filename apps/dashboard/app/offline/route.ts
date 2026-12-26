import { instance } from "@/lib/instance"

export const dynamic = "force-static"

const escapeHtml = (text: string) =>
  text.replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char]!)

/**
 * Shown by public/sw.js when a page cannot be loaded. Self-contained, because
 * no stylesheet or script can be fetched while offline.
 */
export function GET() {
  const name = escapeHtml(instance.product.name)
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Offline · ${name}</title>
<style>
  body { margin: 0; min-height: 100vh; min-height: 100dvh; display: grid; place-items: center; background: #fff; color: #0a0a0a; font: 16px/1.5 system-ui, sans-serif; }
  main { max-width: 22rem; padding: 1.5rem; text-align: center; }
  h1 { margin: 0 0 .5rem; font-size: 1.25rem; }
  p { margin: 0 0 1.5rem; color: #666; }
  button { padding: .75rem 1.25rem; border: 0; border-radius: .5rem; background: #0a0a0a; color: #fff; font: inherit; font-weight: 500; cursor: pointer; }
</style>
</head>
<body>
<main>
  <h1>You're offline</h1>
  <p>${name} needs an internet connection. This page reloads when you're back online.</p>
  <button type="button" onclick="location.reload()">Try again</button>
</main>
<script>addEventListener("online", () => location.reload())</script>
</body>
</html>`
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } })
}
