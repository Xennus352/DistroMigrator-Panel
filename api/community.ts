import { CommunityError, createPost, createReply, createReport, listPostsPage, rateLimit } from './_lib/community.js'
import { notifyManager } from './_lib/telegram.js'

const desktopOrigins = new Set([
  'tauri://localhost',
  'http://tauri.localhost',
  'https://tauri.localhost',
  'http://localhost:1420',
  'http://127.0.0.1:1420',
])

function corsHeaders(origin: string | null) {
  const allowOrigin = origin && desktopOrigins.has(origin) ? origin : '*'
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-DistroMigrator-Client',
    'Cache-Control': 'no-store',
  }
}

function json(data: unknown, status = 200, origin: string | null = null) {
  return Response.json(data, { status, headers: corsHeaders(origin) })
}

function errorResponse(error: unknown, origin: string | null = null) {
  if (error instanceof CommunityError) return json({ error: error.message }, error.status === 409 ? 429 : error.status, origin)
  return json({ error: 'Community service is temporarily unavailable' }, 503, origin)
}

export default {
  async fetch(request: Request): Promise<Response> {
    const origin = request.headers.get('origin')
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(origin) })
    if (request.method === 'GET') {
      try {
        const url = new URL(request.url)
        const limit = Number(url.searchParams.get('limit')) || 20
        const offset = Number(url.searchParams.get('offset')) || 0
        const cat = url.searchParams.get('category') || undefined
        const page = await listPostsPage({ limit, offset, category: cat })
        return json(page, 200, origin)
      } catch (error) { return errorResponse(error, origin) }
    }
    if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405, origin)
    const isDesktop = Boolean(origin && desktopOrigins.has(origin))
    if (origin && origin !== new URL(request.url).origin && !isDesktop) return json({ error: 'Invalid origin' }, 403, origin)
    const source = isDesktop ? 'desktop' as const : 'web' as const
    try {
      const body = await request.json() as Record<string, unknown>
      if (body.website) return json({ error: 'Invalid request' }, 400, origin)
      const action = body.action
      if (action === 'post') {
        await rateLimit(request, 'post', 10)
        const post = await createPost({ title: body.title, body: body.body, author: body.author, category: body.category, source })
        let notified = false
        try {
          await notifyManager(`📝 New community post\n${post.title}\nBy ${post.author}\nID: ${post.$id}\n\n${post.body.slice(0, 900)}`, [
            [{ text: 'Hide post', callback_data: `hide:${post.$id}` }],
          ])
          notified = true
        } catch { /* The post remains available if Telegram is unavailable. */ }
        return json({ post, notified }, 201, origin)
      }
      if (action === 'reply') {
        await rateLimit(request, 'reply', 1)
        const reply = await createReply({ postId: String(body.postId || ''), body: body.body, author: body.author, source })
        return json({ reply }, 201, origin)
      }
      if (action === 'report') {
        await rateLimit(request, 'report', 15)
        const { report, post } = await createReport({ postId: String(body.postId || ''), reason: body.reason, reporter: body.reporter, source })
        let notified = false
        try {
          await notifyManager(`🚨 Community report\nPost: ${post.title}\nID: ${post.$id}\nReport: ${report.$id}\nReason: ${String(body.reason).slice(0, 500)}`, [
            [{ text: 'Hide post', callback_data: `hide:${post.$id}` }, { text: 'Resolve', callback_data: `resolve:${report.$id}` }],
          ])
          notified = true
        } catch { /* Keep the report for moderation. */ }
        return json({ reportId: report.$id, notified }, 201, origin)
      }
      return json({ error: 'Unknown action' }, 400, origin)
    } catch (error) {
      return errorResponse(error, origin)
    }
  },
}
