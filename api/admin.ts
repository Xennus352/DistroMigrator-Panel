import { AdminError, requireAdmin } from './_lib/admin.js'
import {
  CommunityError,
  createPost,
  createReply,
  createReport,
  deletePost,
  deleteReply,
  deleteReport,
  moderationData,
  moderationPage,
  replyToReport,
  setPostVisibility,
  setReplyVisibility,
  setReportStatus,
  updatePost,
  updateReply,
  updateReport,
} from './_lib/community.js'
import { extractAppControl, listContent, removeContent, saveContent } from './_lib/content.js'
import { downloadStats, latestRelease } from './releases/latest.js'

const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'GET' && request.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
    if (request.method === 'POST' && request.headers.get('origin') !== new URL(request.url).origin) return json({ error: 'Invalid origin' }, 403)
    try {
      const admin = await requireAdmin(request) as { $id?: string; name?: string; email?: string }
      if (request.method === 'GET') {
        const url = new URL(request.url)
        const feed = url.searchParams.get('feed')
        if (feed === 'posts' || feed === 'replies' || feed === 'reports') {
          const limit = Number(url.searchParams.get('limit')) || 25
          const offset = Number(url.searchParams.get('offset')) || 0
          return json(await moderationPage(feed, { limit, offset }))
        }
        const [community, content, releaseResult, statsResult] = await Promise.all([
          moderationData(25),
          listContent(),
          latestRelease().catch(() => null),
          downloadStats().catch(() => ({ totalDownloads: 0, githubDownloads: 0, panelDownloads: 0, byPlatform: { windows: 0, linux: 0, macos: 0 } })),
        ])
        const appControl = extractAppControl(content)
        return json({
          community,
          content,
          appControl,
          latestRelease: releaseResult,
          downloadStats: statsResult,
          serverTime: new Date().toISOString(),
        })
      }
      const body = await request.json() as Record<string, unknown>
      const id = typeof body.id === 'string' && /^[A-Za-z0-9_-]{1,36}$/.test(body.id) ? body.id : ''
      const postId = typeof body.postId === 'string' && /^[A-Za-z0-9_-]{1,36}$/.test(body.postId) ? body.postId : ''

      // Posts CRUD + visibility
      if (body.action === 'createPost') {
        return json({
          item: await createPost({
            title: body.title,
            body: body.body,
            author: body.author || admin.name || 'DistroMigrator Admin',
            category: body.category,
            status: body.status === 'hidden' ? 'hidden' : 'visible',
            source: 'admin',
          }),
        }, 201)
      }
      if (body.action === 'updatePost' && id) {
        return json({
          item: await updatePost(id, {
            title: body.title,
            body: body.body,
            author: body.author,
            category: body.category,
            status: body.status,
          }),
        })
      }
      if (body.action === 'deletePost' && id) {
        await deletePost(id)
        return json({ deleted: id })
      }
      if (body.action === 'postVisibility' && id && (body.status === 'visible' || body.status === 'hidden')) {
        return json({ item: await setPostVisibility(id, body.status) })
      }

      // Replies CRUD + visibility
      if (body.action === 'createReply' && postId) {
        return json({
          item: await createReply({
            postId,
            body: body.body,
            author: body.author || admin.name || 'DistroMigrator Admin',
            status: body.status === 'hidden' ? 'hidden' : 'visible',
            source: 'admin',
            allowHiddenPost: true,
          }),
        }, 201)
      }
      if (body.action === 'updateReply' && id) {
        return json({
          item: await updateReply(id, {
            body: body.body,
            author: body.author,
            status: body.status,
          }),
        })
      }
      if (body.action === 'deleteReply' && id) {
        await deleteReply(id)
        return json({ deleted: id })
      }
      if (body.action === 'replyVisibility' && id && (body.status === 'visible' || body.status === 'hidden')) {
        return json({ item: await setReplyVisibility(id, body.status) })
      }

      // Reports CRUD + hide/show + resolve/reopen + reply
      if (body.action === 'createReport' && postId) {
        const result = await createReport({
          postId,
          reason: body.reason,
          reporter: body.reporter || admin.name || 'DistroMigrator Admin',
          status: body.status === 'resolved' || body.status === 'hidden' ? body.status : 'open',
          source: 'admin',
          allowHiddenPost: true,
        })
        return json({ item: result.report }, 201)
      }
      if (body.action === 'updateReport' && id) {
        return json({
          item: await updateReport(id, {
            reason: body.reason,
            reporter: body.reporter,
            status: body.status,
          }),
        })
      }
      if (body.action === 'deleteReport' && id) {
        await deleteReport(id)
        return json({ deleted: id })
      }
      if (body.action === 'reportStatus' && id && (body.status === 'open' || body.status === 'resolved' || body.status === 'hidden')) {
        return json({ item: await setReportStatus(id, body.status) })
      }
      if (body.action === 'replyToReport' && id) {
        const result = await replyToReport(id, {
          body: body.body,
          author: body.author || admin.name || 'DistroMigrator Admin',
          resolve: body.resolve === true,
        })
        return json(result, 201)
      }

      // App control & Release sync
      if (body.action === 'saveAppControl') {
        const data = body.data && typeof body.data === 'object' ? body.data : body
        return json({
          item: await saveContent({
            kind: 'app',
            slug: 'desktop-control',
            status: 'published',
            data,
          }),
        })
      }
      if (body.action === 'syncRelease') {
        const release = await latestRelease()
        if (!release) return json({ error: 'No published GitHub release with checksums found yet' }, 404)
        const platforms = Array.from(new Set(release.artifacts.map((artifact) => artifact.platform)))
        const synced = await saveContent({
          kind: 'app',
          slug: 'release-sync',
          status: 'published',
          data: {
            title: `DistroMigrator v${release.version}`,
            version: release.version,
            channel: release.channel,
            publishedAt: release.publishedAt,
            artifactCount: release.artifacts.length,
            platforms,
            notes: release.notes,
          },
        })
        const currentContent = await listContent()
        const currentControl = extractAppControl(currentContent)
        await saveContent({
          kind: 'app',
          slug: 'desktop-control',
          status: 'published',
          data: {
            ...currentControl,
            recommendedVersion: release.version,
          },
        })
        return json({ release, synced })
      }

      // Site Content CRUD
      if (body.action === 'saveContent') return json({ item: await saveContent(body) })
      if (body.action === 'removeContent' && id) return json({ item: await removeContent(id) })
      return json({ error: 'Invalid action' }, 400)
    } catch (error) {
      if (error instanceof AdminError || error instanceof CommunityError) return json({ error: error.message }, error.status)
      return json({ error: 'Management service is temporarily unavailable' }, 503)
    }
  },
}
