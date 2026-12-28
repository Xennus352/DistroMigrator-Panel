import { CommunityError, createPost, createReply, createReport, listPosts, rateLimit } from './_lib/community.js'
import { notifyManager } from './_lib/telegram.js'

function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
}

function errorResponse(error: unknown) {
  if (error instanceof CommunityError) return json({ error: error.message }, error.status === 409 ? 429 : error.status)
  return json({ error: 'Community service is temporarily unavailable' }, 503)
}

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'GET') {
      try { return json({ posts: await listPosts() }) } catch (error) { return errorResponse(error) }
    }
    if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
    const origin = request.headers.get('origin')
    if (origin && origin !== new URL(request.url).origin) return json({ error: 'Invalid origin' }, 403)
    try {
      const body = await request.json() as Record<string, unknown>
      if (body.website) return json({ error: 'Invalid request' }, 400)
      const action = body.action
      if (action === 'post') {
        await rateLimit(request, 'post', 10)
        const post = await createPost({ title: body.title, body: body.body, author: body.author, category: body.category, source: 'web' })
        let notified = false
        try {
          await notifyManager(`📝 New community post\n${post.title}\nBy ${post.author}\nID: ${post.$id}\n\n${post.body.slice(0, 900)}`, [
            [{ text: 'Hide post', callback_data: `hide:${post.$id}` }],
          ])
          notified = true
        } catch { /* The post remains available if Telegram is unavailable. */ }
        return json({ post, notified }, 201)
      }
      if (action === 'reply') {
        await rateLimit(request, 'reply', 1)
        const reply = await createReply({ postId: String(body.postId || ''), body: body.body, author: body.author, source: 'web' })
        return json({ reply }, 201)
      }
      if (action === 'report') {
        await rateLimit(request, 'report', 15)
        const { report, post } = await createReport({ postId: String(body.postId || ''), reason: body.reason, reporter: body.reporter, source: 'web' })
        let notified = false
        try {
          await notifyManager(`🚨 Community report\nPost: ${post.title}\nID: ${post.$id}\nReport: ${report.$id}\nReason: ${String(body.reason).slice(0, 500)}`, [
            [{ text: 'Hide post', callback_data: `hide:${post.$id}` }, { text: 'Resolve', callback_data: `resolve:${report.$id}` }],
          ])
          notified = true
        } catch { /* Keep the report for moderation. */ }
        return json({ reportId: report.$id, notified }, 201)
      }
      return json({ error: 'Unknown action' }, 400)
    } catch (error) {
      return errorResponse(error)
    }
  },
}
