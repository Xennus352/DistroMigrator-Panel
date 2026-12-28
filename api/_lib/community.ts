export type Category = 'general' | 'linux' | 'windows' | 'help' | 'experience'
export type CommunityPost = {
  $id: string
  $createdAt: string
  title: string
  body: string
  author: string
  category: Category
  status: 'visible' | 'hidden'
  source: 'web' | 'telegram'
}
export type CommunityReply = {
  $id: string
  $createdAt: string
  postId: string
  body: string
  author: string
  status: 'visible' | 'hidden'
  source: 'web' | 'telegram'
}

type Env = Record<string, string | undefined>
const env = (globalThis as unknown as { process: { env: Env } }).process.env
const tableIds = { posts: 'posts', replies: 'replies', reports: 'reports', limits: 'rate_limits' } as const
type Table = keyof typeof tableIds | 'site_content'

export function communityConfig() {
  const endpoint = env.APPWRITE_ENDPOINT || 'https://sgp.cloud.appwrite.io/v1'
  const project = env.APPWRITE_PROJECT_ID?.trim()
  const database = env.APPWRITE_DATABASE_ID || 'distromigrator-community'
  const key = env.APPWRITE_API_KEY?.trim()
  if (!project || !key) throw new Error('Appwrite backend is not configured')
  return { endpoint: endpoint.replace(/\/$/, ''), project, database, key, rateSalt: env.COMMUNITY_RATE_SALT }
}

function query(method: string, attribute?: string, values?: unknown[]) {
  return JSON.stringify({ method, attribute, values })
}

export async function request<T>(table: Table, method: string, id?: string, data?: unknown, queries: string[] = []): Promise<T> {
  const cfg = communityConfig()
  const path = `/tablesdb/${encodeURIComponent(cfg.database)}/tables/${table === 'site_content' ? table : tableIds[table]}/rows${id ? `/${encodeURIComponent(id)}` : ''}`
  const url = new URL(cfg.endpoint + path)
  for (const item of queries) url.searchParams.append('queries[]', item)
  const response = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'X-Appwrite-Project': cfg.project,
      'X-Appwrite-Key': cfg.key,
    },
    body: data === undefined ? undefined : JSON.stringify(data),
  })
  if (!response.ok) {
    if (response.status === 404) throw new CommunityError(404, 'Record not found')
    if (response.status === 409) throw new CommunityError(409, 'Please wait before trying again')
    throw new Error(`Community storage error ${response.status}`)
  }
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

export class CommunityError extends Error {
  constructor(public status: number, message: string) { super(message) }
}

export function clean(value: unknown, max: number): string {
  return typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max) : ''
}

export function category(value: unknown): Category {
  return value === 'linux' || value === 'windows' || value === 'help' || value === 'experience' ? value : 'general'
}

async function claimRateLimit(identity: string, action: string, minutes: number) {
  const cfg = communityConfig()
  if (!cfg.rateSalt?.trim()) throw new Error('Community rate limit is not configured')
  const slot = Math.floor(Date.now() / (minutes * 60_000))
  const bytes = new TextEncoder().encode(`${cfg.rateSalt}:${action}:${identity}:${slot}`)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  const id = `r${Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, '0')).join('').slice(0, 31)}`
  await request('limits', 'POST', undefined, { rowId: id, data: { action } })
}

export async function rateLimit(incoming: Request, action: string, minutes: number) {
  const ip = incoming.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim()
    || incoming.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || 'unknown'
  await claimRateLimit(`web:${ip}`, action, minutes)
}

export async function rateLimitTelegram(userId: number, action: string, minutes: number) {
  await claimRateLimit(`telegram:${userId}`, action, minutes)
}

export async function listPosts(): Promise<Array<CommunityPost & { replies: CommunityReply[] }>> {
  const result = await request<{ rows: CommunityPost[] }>('posts', 'GET', undefined, undefined, [
    query('equal', 'status', ['visible']), query('orderDesc', '$createdAt'), query('limit', undefined, [50]),
  ])
  if (!result.rows.length) return []
  const replies = await request<{ rows: CommunityReply[] }>('replies', 'GET', undefined, undefined, [
    query('equal', 'postId', result.rows.map((row) => row.$id)),
    query('equal', 'status', ['visible']), query('orderAsc', '$createdAt'), query('limit', undefined, [500]),
  ])
  return result.rows.map((post) => ({ ...post, replies: replies.rows.filter((reply) => reply.postId === post.$id) }))
}

export async function getPost(id: string) {
  return request<CommunityPost>('posts', 'GET', id)
}

export async function createPost(input: { title: unknown; body: unknown; author: unknown; category: unknown; source: 'web' | 'telegram' }) {
  const title = clean(input.title, 120)
  const body = clean(input.body, 3000)
  const author = clean(input.author, 60) || 'Guest'
  if (title.length < 4 || body.length < 10) throw new CommunityError(400, 'Add a title and at least 10 characters of experience')
  return request<CommunityPost>('posts', 'POST', undefined, {
    rowId: crypto.randomUUID().replace(/-/g, ''),
    data: { title, body, author, category: category(input.category), status: 'visible', source: input.source },
  })
}

export async function createReply(input: { postId: string; body: unknown; author: unknown; source: 'web' | 'telegram' }) {
  const post = await getPost(input.postId)
  if (post.status !== 'visible') throw new CommunityError(404, 'Post not found')
  const body = clean(input.body, 1500)
  if (body.length < 2) throw new CommunityError(400, 'Reply is too short')
  return request<CommunityReply>('replies', 'POST', undefined, {
    rowId: crypto.randomUUID().replace(/-/g, ''),
    data: { postId: post.$id, body, author: clean(input.author, 60) || 'Guest', status: 'visible', source: input.source },
  })
}

export async function createReport(input: { postId: string; reason: unknown; reporter: unknown; source: 'web' | 'telegram' }) {
  const post = await getPost(input.postId)
  if (post.status !== 'visible') throw new CommunityError(404, 'Post not found')
  const reason = clean(input.reason, 500)
  if (reason.length < 5) throw new CommunityError(400, 'Describe the problem in at least 5 characters')
  const report = await request<{ $id: string }>('reports', 'POST', undefined, {
    rowId: crypto.randomUUID().replace(/-/g, ''),
    data: { postId: post.$id, reason, reporter: clean(input.reporter, 60) || 'Anonymous', source: input.source },
  })
  return { report, post }
}

export async function setPostVisibility(id: string, status: 'visible' | 'hidden') {
  return request<CommunityPost>('posts', 'PATCH', id, { data: { status } })
}

export async function communityCounts() {
  const [posts, reports] = await Promise.all([
    request<{ total: number }>('posts', 'GET', undefined, undefined, [query('limit', undefined, [1])]),
    request<{ total: number }>('reports', 'GET', undefined, undefined, [query('limit', undefined, [1])]),
  ])
  return { posts: posts.total, reports: reports.total }
}

export async function latestReports() {
  const result = await request<{ rows: Array<{ $id: string; $createdAt: string; postId: string; reason: string; status?: string }> }>('reports', 'GET', undefined, undefined, [
    query('orderDesc', '$createdAt'), query('limit', undefined, [50]),
  ])
  return result.rows.filter((report) => report.status !== 'resolved').slice(0, 10)
}

export async function moderationData() {
  const [posts, replies, reports] = await Promise.all([
    request<{ rows: CommunityPost[] }>('posts', 'GET', undefined, undefined, [query('orderDesc', '$createdAt'), query('limit', undefined, [100])]),
    request<{ rows: CommunityReply[] }>('replies', 'GET', undefined, undefined, [query('orderDesc', '$createdAt'), query('limit', undefined, [100])]),
    request<{ rows: Array<{ $id: string; $createdAt: string; postId: string; reason: string; reporter: string; status?: string }> }>('reports', 'GET', undefined, undefined, [query('orderDesc', '$createdAt'), query('limit', undefined, [100])]),
  ])
  return { posts: posts.rows, replies: replies.rows, reports: reports.rows }
}

export async function setReplyVisibility(id: string, status: 'visible' | 'hidden') {
  return request<CommunityReply>('replies', 'PATCH', id, { data: { status } })
}

export async function setReportStatus(id: string, status: 'open' | 'resolved') {
  return request('reports', 'PATCH', id, { data: { status } })
}

export async function claimTelegramUpdate(updateId: number) {
  try {
    await request('limits', 'POST', undefined, { rowId: `u${updateId}`, data: { action: 'telegram-update' } })
    return true
  } catch (error) {
    if (error instanceof CommunityError && error.status === 409) return false
    throw error
  }
}

export async function releaseTelegramUpdate(updateId: number) {
  await request('limits', 'DELETE', `u${updateId}`)
}
