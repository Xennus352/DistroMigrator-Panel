import { listContent } from './_lib/content.js'

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'GET') return Response.json({ error: 'Method not allowed' }, { status: 405 })
    try {
      return Response.json({ items: await listContent(true) }, { headers: { 'Cache-Control': 'no-store' } })
    } catch {
      return Response.json({ error: 'Content is temporarily unavailable' }, { status: 503 })
    }
  },
}
