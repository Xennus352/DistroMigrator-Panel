import { extractAppControl, listContent } from './_lib/content.js'
import { latestRelease } from './releases/latest.js'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-DistroMigrator-Client',
  'Cache-Control': 'no-store',
}

async function computeRevision(payload: unknown): Promise<string> {
  const bytes = new TextEncoder().encode(JSON.stringify(payload))
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest)).slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function buildDesktopSnapshot() {
  const [releaseResult, contentResult] = await Promise.allSettled([latestRelease(), listContent(true)])
  const release = releaseResult.status === 'fulfilled' ? releaseResult.value : null
  const items = contentResult.status === 'fulfilled' ? contentResult.value : []
  const desktop = items.find((item) => item.kind === 'page' && item.slug === 'desktop')
  const syncedRelease = items.find((item) => item.kind === 'app' && item.slug === 'release-sync')
  const appControl = extractAppControl(items)
  const message = desktop && typeof desktop.data.title === 'string' ? {
    title: desktop.data.title,
    intro: typeof desktop.data.intro === 'string' ? desktop.data.intro : '',
  } : null

  const effectiveRelease = release
    ? {
        version: release.version,
        channel: release.channel,
        publishedAt: release.publishedAt,
        platforms: Array.from(new Set(release.artifacts.map((artifact) => artifact.platform))),
        artifactCount: release.artifacts.length,
        notes: release.notes,
      }
    : syncedRelease && typeof syncedRelease.data.version === 'string'
      ? {
          version: syncedRelease.data.version,
          channel: syncedRelease.data.channel === 'development' ? 'development' as const : 'stable' as const,
          publishedAt: typeof syncedRelease.data.publishedAt === 'string' ? syncedRelease.data.publishedAt : null,
          platforms: Array.isArray(syncedRelease.data.platforms) ? syncedRelease.data.platforms.map(String) : [],
          artifactCount: typeof syncedRelease.data.artifactCount === 'number' ? syncedRelease.data.artifactCount : 0,
          notes: Array.isArray(syncedRelease.data.notes) ? syncedRelease.data.notes.map(String) : [],
        }
      : null

  const core = {
    release: effectiveRelease,
    message,
    appControl,
    managedDownloadCount: items.filter((item) => item.kind === 'download').length,
    contentAvailable: contentResult.status === 'fulfilled',
  }
  const revision = await computeRevision(core)
  return { ...core, revision, serverTime: new Date().toISOString() }
}

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders })
    if (request.method !== 'GET') return Response.json({ error: 'Method not allowed' }, { status: 405, headers: corsHeaders })
    const snapshot = await buildDesktopSnapshot()
    return Response.json(snapshot, { headers: corsHeaders })
  },
}
