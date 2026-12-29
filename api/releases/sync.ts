import { AdminError, requireAdmin } from '../_lib/admin.js'
import { CommunityError } from '../_lib/community.js'
import { extractAppControl, listContent, saveContent } from '../_lib/content.js'
import { latestRelease } from './latest.js'

type Env = Record<string, string | undefined>
const env = (globalThis as unknown as { process: { env: Env } }).process.env

const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

    const expectedSecret = env.RELEASE_SYNC_SECRET?.trim()
    const providedSecret = request.headers.get('x-release-sync-secret')?.trim()
    let authorized = Boolean(expectedSecret && providedSecret && providedSecret === expectedSecret)

    if (!authorized) {
      try {
        await requireAdmin(request)
        authorized = true
      } catch (error) {
        if (expectedSecret) {
          const status = error instanceof AdminError ? error.status : 401
          return json({ error: 'Unauthorized release sync request' }, status)
        }
      }
    }

    try {
      const release = await latestRelease()
      if (!release) return json({ error: 'No published GitHub release with verified checksums found' }, 404)

      const platforms = Array.from(new Set(release.artifacts.map((artifact) => artifact.platform)))
      await saveContent({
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

      return json({ ok: true, release, platforms, syncedAt: new Date().toISOString() })
    } catch (error) {
      if (error instanceof CommunityError) return json({ error: error.message }, error.status)
      return json({ error: 'Release sync is temporarily unavailable' }, 503)
    }
  },
}
