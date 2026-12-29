import { listContent, saveContent } from '../_lib/content.js'

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Cache-Control': 'no-store',
}

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers })
    if (request.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405, headers })

    try {
      const body = await request.json().catch(() => ({})) as Record<string, unknown>
      const platform = body.platform === 'windows' || body.platform === 'macos' ? body.platform : 'linux'
      const items = await listContent(false).catch(() => [])
      const existing = items.find((item) => item.kind === 'app' && item.slug === 'download-stats')?.data ?? {}
      const toNum = (v: unknown) => typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0

      const next = {
        panelClicks: toNum(existing.panelClicks) + 1,
        windows: toNum(existing.windows) + (platform === 'windows' ? 1 : 0),
        linux: toNum(existing.linux) + (platform === 'linux' ? 1 : 0),
        macos: toNum(existing.macos) + (platform === 'macos' ? 1 : 0),
      }

      await saveContent({
        kind: 'app',
        slug: 'download-stats',
        status: 'published',
        data: next,
      })

      return Response.json({ ok: true, ...next }, { headers })
    } catch {
      return Response.json({ ok: false }, { status: 200, headers })
    }
  },
}
