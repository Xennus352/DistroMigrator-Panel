import { AdminError, requireAdmin } from './_lib/admin.js'
import { CommunityError, moderationData, setPostVisibility, setReplyVisibility, setReportStatus } from './_lib/community.js'
import { listContent, removeContent, saveContent } from './_lib/content.js'

const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'GET' && request.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
    if (request.method === 'POST' && request.headers.get('origin') !== new URL(request.url).origin) return json({ error: 'Invalid origin' }, 403)
    try {
      await requireAdmin(request)
      if (request.method === 'GET') {
        const [community, content] = await Promise.all([moderationData(), listContent()])
        return json({ community, content })
      }
      const body = await request.json() as Record<string, unknown>
      const id = typeof body.id === 'string' && /^[A-Za-z0-9_-]{1,36}$/.test(body.id) ? body.id : ''
      if (body.action === 'postVisibility' && id && (body.status === 'visible' || body.status === 'hidden')) return json({ item: await setPostVisibility(id, body.status) })
      if (body.action === 'replyVisibility' && id && (body.status === 'visible' || body.status === 'hidden')) return json({ item: await setReplyVisibility(id, body.status) })
      if (body.action === 'reportStatus' && id && (body.status === 'open' || body.status === 'resolved')) return json({ item: await setReportStatus(id, body.status) })
      if (body.action === 'saveContent') return json({ item: await saveContent(body) })
      if (body.action === 'removeContent' && id) return json({ item: await removeContent(id) })
      return json({ error: 'Invalid action' }, 400)
    } catch (error) {
      if (error instanceof AdminError || error instanceof CommunityError) return json({ error: error.message }, error.status)
      return json({ error: 'Management service is temporarily unavailable' }, 503)
    }
  },
}
