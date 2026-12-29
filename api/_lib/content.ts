import { CommunityError, request } from './community.js'

export type ContentKind = 'page' | 'guide' | 'download' | 'app'
export type ContentRow = {
  $id: string
  kind: ContentKind
  slug: string
  status: 'draft' | 'published'
  payload: string
}

export type AppControlConfig = {
  title: string
  maintenanceMode: boolean
  maintenanceMessage: string
  minSupportedVersion: string
  recommendedVersion: string
  forceUpdate: boolean
  autoUpdateEnabled: boolean
  updateChannel: 'stable' | 'development'
  announcementTitle: string
  announcementBody: string
  announcementTone: 'info' | 'success' | 'warn'
  communityEnabled: boolean
  reportsEnabled: boolean
  downloadsEnabled: boolean
  updatedAt: string
}

export const defaultAppControl: AppControlConfig = {
  title: 'DistroMigrator Desktop Control',
  maintenanceMode: false,
  maintenanceMessage: 'DistroMigrator services are undergoing scheduled maintenance. Local backup and restore continue to work.',
  minSupportedVersion: '0.1.0',
  recommendedVersion: '0.3.0',
  forceUpdate: false,
  autoUpdateEnabled: true,
  updateChannel: 'stable',
  announcementTitle: '',
  announcementBody: '',
  announcementTone: 'info',
  communityEnabled: true,
  reportsEnabled: true,
  downloadsEnabled: true,
  updatedAt: '',
}

const validSlug = /^[a-z0-9][a-z0-9-]{0,79}$/
const sha256 = /^[a-f0-9]{64}$/
const semver = /^\d+\.\d+\.\d+$/
const siteDownload = /^\/downloads\/files\/[A-Za-z0-9._-]+$/
const extensions: Record<string, string> = { exe: '.exe', msi: '.msi', deb: '.deb', rpm: '.rpm', appimage: '.AppImage', dmg: '.dmg' }
const text = (value: unknown, max: number) => typeof value === 'string'
  ? value.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, '').trim().slice(0, max) : ''

export function normalizeAppControl(raw: Record<string, unknown> | null | undefined): AppControlConfig {
  const item = raw && typeof raw === 'object' ? raw : {}
  const minVer = text(item.minSupportedVersion, 24)
  const recVer = text(item.recommendedVersion, 24)
  const tone = item.announcementTone === 'success' || item.announcementTone === 'warn' ? item.announcementTone : 'info'
  const channel = item.updateChannel === 'development' ? 'development' : 'stable'
  return {
    title: text(item.title, 160) || defaultAppControl.title,
    maintenanceMode: item.maintenanceMode === true,
    maintenanceMessage: text(item.maintenanceMessage, 500) || defaultAppControl.maintenanceMessage,
    minSupportedVersion: semver.test(minVer) ? minVer : defaultAppControl.minSupportedVersion,
    recommendedVersion: semver.test(recVer) ? recVer : defaultAppControl.recommendedVersion,
    forceUpdate: item.forceUpdate === true,
    autoUpdateEnabled: item.autoUpdateEnabled !== false,
    updateChannel: channel,
    announcementTitle: text(item.announcementTitle, 160),
    announcementBody: text(item.announcementBody, 500),
    announcementTone: tone,
    communityEnabled: item.communityEnabled !== false,
    reportsEnabled: item.reportsEnabled !== false,
    downloadsEnabled: item.downloadsEnabled !== false,
    updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : '',
  }
}

export function validateContent(input: Record<string, unknown>) {
  const kind = input.kind
  const slug = text(input.slug, 80)
  const status = input.status
  const data = input.data
  if ((kind !== 'page' && kind !== 'guide' && kind !== 'download' && kind !== 'app') || !validSlug.test(slug) || (status !== 'draft' && status !== 'published') || !data || typeof data !== 'object' || Array.isArray(data)) {
    throw new CommunityError(400, 'Invalid content type, slug, status or data')
  }
  const item = data as Record<string, unknown>
  if (kind === 'app') {
    if (!['desktop-control', 'release-sync', 'download-stats'].includes(slug)) throw new CommunityError(400, 'Unknown app control slug')
    if (slug === 'desktop-control') {
      const normalized = normalizeAppControl({ ...item, updatedAt: new Date().toISOString() })
      return { kind, slug, status, payload: JSON.stringify(normalized) }
    }
    if (slug === 'download-stats') {
      const toCount = (v: unknown) => typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0
      return {
        kind,
        slug,
        status,
        payload: JSON.stringify({
          title: 'Download Statistics',
          panelClicks: toCount(item.panelClicks),
          windows: toCount(item.windows),
          linux: toCount(item.linux),
          macos: toCount(item.macos),
          updatedAt: new Date().toISOString(),
        }),
      }
    }
    const version = text(item.version, 24)
    if (!semver.test(version)) throw new CommunityError(400, 'Release sync requires a valid semantic version')
    return {
      kind,
      slug,
      status,
      payload: JSON.stringify({
        title: text(item.title, 160) || `Release v${version}`,
        version,
        channel: item.channel === 'development' ? 'development' : 'stable',
        publishedAt: text(item.publishedAt, 40) || new Date().toISOString().slice(0, 10),
        syncedAt: new Date().toISOString(),
        artifactCount: typeof item.artifactCount === 'number' && Number.isFinite(item.artifactCount) ? Math.max(0, Math.floor(item.artifactCount)) : 0,
        platforms: Array.isArray(item.platforms) ? item.platforms.map((entry) => text(entry, 24)).filter(Boolean).slice(0, 8) : [],
        notes: Array.isArray(item.notes) ? item.notes.map((entry) => text(entry, 300)).filter(Boolean).slice(0, 12) : [],
      }),
    }
  }
  const title = text(item.title, 160)
  if (!title) throw new CommunityError(400, 'Add a title')
  if (kind === 'page') {
    if (!['home', 'docs', 'downloads', 'forum', 'faq', 'compatibility', 'changelog', 'walkthrough', 'desktop'].includes(slug)) throw new CommunityError(400, 'Unknown page')
    return { kind, slug, status, payload: JSON.stringify({ title, intro: text(item.intro, 500) }) }
  }
  if (kind === 'guide') {
    const body = text(item.body, 20000)
    if (body.length < 20) throw new CommunityError(400, 'Guide needs at least 20 characters')
    return { kind, slug, status, payload: JSON.stringify({ title, body }) }
  }
  const platform = item.platform
  const format = item.format
  const architecture = item.architecture === 'arm64' || item.architecture === 'universal' ? item.architecture : 'x64'
  const filename = text(item.filename, 180)
  const url = text(item.url, 2048)
  const hash = text(item.sha256, 64).toLowerCase()
  const sizeBytes = item.sizeBytes
  const expectedPlatform = format === 'exe' || format === 'msi'
    ? 'windows'
    : format === 'dmg'
      ? 'macos'
      : 'linux'
  let validUrl = false
  try {
    const parsed = new URL(url, 'https://panel.invalid')
    validUrl = (siteDownload.test(url) || (parsed.protocol === 'https:' && parsed.hostname === 'github.com' && parsed.pathname.startsWith('/Xennus352/DistroMigrator/releases/download/')))
      && decodeURIComponent(parsed.pathname.split('/').pop() || '') === filename
  } catch { /* Invalid URL. */ }
  if (platform !== expectedPlatform || !Object.hasOwn(extensions, String(format)) || !filename.endsWith(extensions[String(format)]) || !validUrl || !sha256.test(hash) || typeof sizeBytes !== 'number' || !Number.isSafeInteger(sizeBytes) || sizeBytes <= 0) {
    throw new CommunityError(400, 'Download needs a matching format, trusted URL, SHA-256 and positive size')
  }
  return { kind, slug, status, payload: JSON.stringify({ title, platform, architecture, format, filename, url, sha256: hash, sizeBytes }) }
}

export async function listContent(publishedOnly = false) {
  const queries = publishedOnly ? [JSON.stringify({ method: 'equal', attribute: 'status', values: ['published'] })] : []
  queries.push(JSON.stringify({ method: 'limit', values: [200] }))
  const result = await request<{ rows: ContentRow[] }>('site_content', 'GET', undefined, undefined, queries)
  return result.rows.flatMap((row) => {
    if (publishedOnly && row.status !== 'published') return []
    if (row.kind !== 'page' && row.kind !== 'guide' && row.kind !== 'download' && row.kind !== 'app') return []
    try {
      const data: unknown = JSON.parse(row.payload)
      if (!data || typeof data !== 'object' || Array.isArray(data)) return []
      return [{ $id: row.$id, kind: row.kind, slug: row.slug, status: row.status, data: data as Record<string, unknown> }]
    } catch { return [] }
  })
}

export function extractAppControl(items: Array<{ kind: ContentKind; slug: string; data: Record<string, unknown> }>): AppControlConfig {
  const row = items.find((item) => item.kind === 'app' && item.slug === 'desktop-control')
  return normalizeAppControl(row?.data)
}

export async function saveContent(input: Record<string, unknown>) {
  const data = validateContent(input)
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${data.kind}:${data.slug}`))
  const id = `c${Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, '0')).join('').slice(0, 30)}`
  try {
    return await request('site_content', 'POST', undefined, { rowId: id, data })
  } catch (error) {
    if (!(error instanceof CommunityError) || error.status !== 409) throw error
    return request('site_content', 'PATCH', id, { data })
  }
}

export async function removeContent(id: string) {
  if (!/^c[a-f0-9]{30}$/.test(id)) throw new CommunityError(400, 'Invalid content ID')
  return request('site_content', 'DELETE', id)
}
