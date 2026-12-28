import { CommunityError, request } from './community.js'

export type ContentKind = 'page' | 'guide' | 'download'
export type ContentRow = {
  $id: string
  kind: ContentKind
  slug: string
  status: 'draft' | 'published'
  payload: string
}

const validSlug = /^[a-z0-9][a-z0-9-]{0,79}$/
const sha256 = /^[a-f0-9]{64}$/
const siteDownload = /^\/downloads\/files\/[A-Za-z0-9._-]+$/
const extensions: Record<string, string> = { exe: '.exe', msi: '.msi', deb: '.deb', rpm: '.rpm', appimage: '.AppImage' }
const text = (value: unknown, max: number) => typeof value === 'string'
  ? value.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, '').trim().slice(0, max) : ''

export function validateContent(input: Record<string, unknown>) {
  const kind = input.kind
  const slug = text(input.slug, 80)
  const status = input.status
  const data = input.data
  if ((kind !== 'page' && kind !== 'guide' && kind !== 'download') || !validSlug.test(slug) || (status !== 'draft' && status !== 'published') || !data || typeof data !== 'object' || Array.isArray(data)) {
    throw new CommunityError(400, 'Invalid content type, slug, status or data')
  }
  const item = data as Record<string, unknown>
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
  const filename = text(item.filename, 180)
  const url = text(item.url, 2048)
  const hash = text(item.sha256, 64).toLowerCase()
  const sizeBytes = item.sizeBytes
  const expectedPlatform = format === 'exe' || format === 'msi' ? 'windows' : 'linux'
  let validUrl = false
  try {
    const parsed = new URL(url, 'https://panel.invalid')
    validUrl = (siteDownload.test(url) || (parsed.protocol === 'https:' && parsed.hostname === 'github.com' && parsed.pathname.startsWith('/Xennus352/DistroMigrator/releases/download/')))
      && decodeURIComponent(parsed.pathname.split('/').pop() || '') === filename
  } catch { /* Invalid URL. */ }
  if (platform !== expectedPlatform || !Object.hasOwn(extensions, String(format)) || !filename.endsWith(extensions[String(format)]) || !validUrl || !sha256.test(hash) || typeof sizeBytes !== 'number' || !Number.isSafeInteger(sizeBytes) || sizeBytes <= 0) {
    throw new CommunityError(400, 'Download needs a matching format, trusted URL, SHA-256 and positive size')
  }
  return { kind, slug, status, payload: JSON.stringify({ title, platform, format, filename, url, sha256: hash, sizeBytes }) }
}

export async function listContent(publishedOnly = false) {
  const queries = publishedOnly ? [JSON.stringify({ method: 'equal', attribute: 'status', values: ['published'] })] : []
  queries.push(JSON.stringify({ method: 'limit', values: [200] }))
  const result = await request<{ rows: ContentRow[] }>('site_content', 'GET', undefined, undefined, queries)
  return result.rows.flatMap((row) => {
    if (publishedOnly && row.status !== 'published') return []
    if (row.kind !== 'page' && row.kind !== 'guide' && row.kind !== 'download') return []
    try {
      const data: unknown = JSON.parse(row.payload)
      if (!data || typeof data !== 'object' || Array.isArray(data)) return []
      return [{ $id: row.$id, kind: row.kind, slug: row.slug, status: row.status, data: data as Record<string, unknown> }]
    } catch { return [] }
  })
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
