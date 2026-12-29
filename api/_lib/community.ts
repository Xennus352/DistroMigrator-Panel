export type Category = 'general' | 'linux' | 'windows' | 'help' | 'experience'
export type SourceKind = 'web' | 'telegram' | 'desktop' | 'admin'
export type ReportStatus = 'open' | 'resolved' | 'hidden'
export type CommunityPost = {
  $id: string
  $createdAt: string
  title: string
  body: string
  author: string
  category: Category
  status: 'visible' | 'hidden'
  source: SourceKind
}
export type CommunityReply = {
  $id: string
  $createdAt: string
  postId: string
  body: string
  author: string
  status: 'visible' | 'hidden'
  source: SourceKind
}
export type CommunityReport = {
  $id: string
  $createdAt: string
  postId: string
  reason: string
  reporter: string
  source?: SourceKind
  status?: ReportStatus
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

const CUTE_ADJECTIVES = ['Minty', 'Cozy', 'Pixel', 'Cloud', 'Starry', 'Frosty', 'Velvet', 'Breezy', 'Honey', 'Sunny', 'Mochi', 'Lucky']
const CUTE_ANIMALS = [
  '🐧 Penguin',
  '🦊 Fox',
  '🐼 Panda',
  '🦦 Otter',
  '🐱 Cat',
  '🐰 Bunny',
  '🦉 Owl',
  '🐬 Dolphin',
  '🐻 Bear',
  '🐨 Koala',
  '🐥 Chick',
  '🦋 Moth',
]

export function cuteNickname(seed?: string): string {
  const s = seed || crypto.randomUUID()
  let h = 0
  for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) >>> 0
  const adj = CUTE_ADJECTIVES[h % CUTE_ADJECTIVES.length]
  const animal = CUTE_ANIMALS[(h >>> 4) % CUTE_ANIMALS.length]
  const [emoji, name] = animal.split(' ')
  return `${emoji} ${adj} ${name}`
}

export function displayAuthor(author: string, seed?: string): string {
  const cleaned = clean(author, 60)
  if (!cleaned || cleaned.toLowerCase() === 'guest' || cleaned.toLowerCase() === 'anonymous') {
    return cuteNickname(seed)
  }
  return cleaned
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

export async function listPostsPage(options: { limit?: number; offset?: number; category?: string } = {}): Promise<{
  posts: Array<CommunityPost & { replies: CommunityReply[] }>
  total: number
  hasMore: boolean
  nextOffset: number
}> {
  const limit = Math.min(50, Math.max(1, Math.floor(options.limit ?? 20)))
  const offset = Math.max(0, Math.floor(options.offset ?? 0))
  const queries = [query('equal', 'status', ['visible'])]
  if (options.category && options.category !== 'all') {
    queries.push(query('equal', 'category', [category(options.category)]))
  }
  queries.push(query('orderDesc', '$createdAt'), query('limit', undefined, [limit]))
  if (offset > 0) queries.push(query('offset', undefined, [offset]))

  const result = await request<{ rows: CommunityPost[]; total?: number }>('posts', 'GET', undefined, undefined, queries)
  const total = typeof result.total === 'number' ? result.total : offset + result.rows.length
  if (!result.rows.length) return { posts: [], total, hasMore: false, nextOffset: offset }

  const replies = await request<{ rows: CommunityReply[] }>('replies', 'GET', undefined, undefined, [
    query('equal', 'postId', result.rows.map((row) => row.$id)),
    query('equal', 'status', ['visible']), query('orderAsc', '$createdAt'), query('limit', undefined, [500]),
  ])
  const posts = result.rows.map((post) => ({
    ...post,
    author: displayAuthor(post.author, post.$id),
    replies: replies.rows
      .filter((reply) => reply.postId === post.$id)
      .map((reply) => ({ ...reply, author: displayAuthor(reply.author, reply.$id) })),
  }))
  const nextOffset = offset + result.rows.length
  return { posts, total, hasMore: nextOffset < total && result.rows.length === limit, nextOffset }
}

export async function listPosts(): Promise<Array<CommunityPost & { replies: CommunityReply[] }>> {
  const page = await listPostsPage({ limit: 50, offset: 0 })
  return page.posts
}

export async function getPost(id: string) {
  return request<CommunityPost>('posts', 'GET', id)
}

export async function createPost(input: { title: unknown; body: unknown; author: unknown; category: unknown; source: SourceKind; status?: 'visible' | 'hidden' }) {
  const title = clean(input.title, 120)
  const body = clean(input.body, 3000)
  const rowId = crypto.randomUUID().replace(/-/g, '')
  const author = input.source === 'admin'
    ? (clean(input.author, 60) || 'DistroMigrator Admin')
    : displayAuthor(clean(input.author, 60), rowId)
  if (title.length < 4 || body.length < 10) throw new CommunityError(400, 'Add a title and at least 10 characters of experience')
  const status = input.status === 'hidden' ? 'hidden' : 'visible'
  return request<CommunityPost>('posts', 'POST', undefined, {
    rowId,
    data: { title, body, author, category: category(input.category), status, source: input.source },
  })
}

export async function updatePost(id: string, input: { title?: unknown; body?: unknown; author?: unknown; category?: unknown; status?: unknown }) {
  const patch: Record<string, unknown> = {}
  if (input.title !== undefined) {
    const title = clean(input.title, 120)
    if (title.length < 4) throw new CommunityError(400, 'Title must be at least 4 characters')
    patch.title = title
  }
  if (input.body !== undefined) {
    const body = clean(input.body, 3000)
    if (body.length < 10) throw new CommunityError(400, 'Body must be at least 10 characters')
    patch.body = body
  }
  if (input.author !== undefined) {
    const author = clean(input.author, 60)
    if (author) patch.author = author
  }
  if (input.category !== undefined) patch.category = category(input.category)
  if (input.status === 'visible' || input.status === 'hidden') patch.status = input.status
  if (!Object.keys(patch).length) throw new CommunityError(400, 'No fields to update')
  return request<CommunityPost>('posts', 'PATCH', id, { data: patch })
}

export async function deletePost(id: string) {
  return request('posts', 'DELETE', id)
}

export async function createReply(input: { postId: string; body: unknown; author: unknown; source: SourceKind; status?: 'visible' | 'hidden'; allowHiddenPost?: boolean }) {
  const post = await getPost(input.postId)
  if (!input.allowHiddenPost && post.status !== 'visible') throw new CommunityError(404, 'Post not found')
  const body = clean(input.body, 1500)
  if (body.length < 2) throw new CommunityError(400, 'Reply is too short')
  const rowId = crypto.randomUUID().replace(/-/g, '')
  const author = input.source === 'admin'
    ? (clean(input.author, 60) || 'DistroMigrator Admin')
    : displayAuthor(clean(input.author, 60), rowId)
  const status = input.status === 'hidden' ? 'hidden' : 'visible'
  return request<CommunityReply>('replies', 'POST', undefined, {
    rowId,
    data: { postId: post.$id, body, author, status, source: input.source },
  })
}

export async function updateReply(id: string, input: { body?: unknown; author?: unknown; status?: unknown }) {
  const patch: Record<string, unknown> = {}
  if (input.body !== undefined) {
    const body = clean(input.body, 1500)
    if (body.length < 2) throw new CommunityError(400, 'Reply is too short')
    patch.body = body
  }
  if (input.author !== undefined) {
    const author = clean(input.author, 60)
    if (author) patch.author = author
  }
  if (input.status === 'visible' || input.status === 'hidden') patch.status = input.status
  if (!Object.keys(patch).length) throw new CommunityError(400, 'No fields to update')
  return request<CommunityReply>('replies', 'PATCH', id, { data: patch })
}

export async function deleteReply(id: string) {
  return request('replies', 'DELETE', id)
}

export async function createReport(input: { postId: string; reason: unknown; reporter: unknown; source: SourceKind; status?: ReportStatus; allowHiddenPost?: boolean }) {
  const post = await getPost(input.postId)
  if (!input.allowHiddenPost && post.status !== 'visible') throw new CommunityError(404, 'Post not found')
  const reason = clean(input.reason, 500)
  if (reason.length < 5) throw new CommunityError(400, 'Describe the problem in at least 5 characters')
  const status: ReportStatus = input.status === 'resolved' || input.status === 'hidden' ? input.status : 'open'
  const report = await request<CommunityReport>('reports', 'POST', undefined, {
    rowId: crypto.randomUUID().replace(/-/g, ''),
    data: { postId: post.$id, reason, reporter: clean(input.reporter, 60) || 'Anonymous', source: input.source, status },
  })
  return { report, post }
}

export async function getReport(id: string) {
  return request<CommunityReport>('reports', 'GET', id)
}

export async function updateReport(id: string, input: { reason?: unknown; reporter?: unknown; status?: unknown }) {
  const patch: Record<string, unknown> = {}
  if (input.reason !== undefined) {
    const reason = clean(input.reason, 500)
    if (reason.length < 5) throw new CommunityError(400, 'Reason must be at least 5 characters')
    patch.reason = reason
  }
  if (input.reporter !== undefined) {
    const reporter = clean(input.reporter, 60)
    if (reporter) patch.reporter = reporter
  }
  if (input.status === 'open' || input.status === 'resolved' || input.status === 'hidden') patch.status = input.status
  if (!Object.keys(patch).length) throw new CommunityError(400, 'No fields to update')
  return request<CommunityReport>('reports', 'PATCH', id, { data: patch })
}

export async function deleteReport(id: string) {
  return request('reports', 'DELETE', id)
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
  const result = await request<{ rows: CommunityReport[] }>('reports', 'GET', undefined, undefined, [
    query('orderDesc', '$createdAt'), query('limit', undefined, [50]),
  ])
  return result.rows.filter((report) => report.status !== 'resolved' && report.status !== 'hidden').slice(0, 10)
}

export async function moderationPage(
  feed: 'posts' | 'replies' | 'reports',
  options: { limit?: number; offset?: number } = {},
) {
  const limit = Math.min(100, Math.max(1, Math.floor(options.limit ?? 25)))
  const offset = Math.max(0, Math.floor(options.offset ?? 0))
  const queries = [query('orderDesc', '$createdAt'), query('limit', undefined, [limit])]
  if (offset > 0) queries.push(query('offset', undefined, [offset]))
  const result = await request<{ rows: unknown[]; total?: number }>(feed, 'GET', undefined, undefined, queries)
  const total = typeof result.total === 'number' ? result.total : offset + result.rows.length
  const nextOffset = offset + result.rows.length
  return {
    feed,
    rows: result.rows,
    total,
    hasMore: nextOffset < total && result.rows.length === limit,
    nextOffset,
  }
}

export async function moderationData(limit = 25) {
  const [posts, replies, reports] = await Promise.all([
    request<{ rows: CommunityPost[]; total?: number }>('posts', 'GET', undefined, undefined, [query('orderDesc', '$createdAt'), query('limit', undefined, [limit])]),
    request<{ rows: CommunityReply[]; total?: number }>('replies', 'GET', undefined, undefined, [query('orderDesc', '$createdAt'), query('limit', undefined, [limit])]),
    request<{ rows: CommunityReport[]; total?: number }>('reports', 'GET', undefined, undefined, [query('orderDesc', '$createdAt'), query('limit', undefined, [limit])]),
  ])
  const postsTotal = typeof posts.total === 'number' ? posts.total : posts.rows.length
  const repliesTotal = typeof replies.total === 'number' ? replies.total : replies.rows.length
  const reportsTotal = typeof reports.total === 'number' ? reports.total : reports.rows.length
  return {
    posts: posts.rows,
    replies: replies.rows,
    reports: reports.rows,
    totals: { posts: postsTotal, replies: repliesTotal, reports: reportsTotal },
    hasMore: {
      posts: posts.rows.length < postsTotal,
      replies: replies.rows.length < repliesTotal,
      reports: reports.rows.length < reportsTotal,
    },
  }
}

export async function setReplyVisibility(id: string, status: 'visible' | 'hidden') {
  return request<CommunityReply>('replies', 'PATCH', id, { data: { status } })
}

export async function setReportStatus(id: string, status: ReportStatus) {
  return request<CommunityReport>('reports', 'PATCH', id, { data: { status } })
}

export async function replyToReport(reportId: string, input: { body: unknown; author?: unknown; resolve?: boolean }) {
  const report = await getReport(reportId)
  const reply = await createReply({
    postId: report.postId,
    body: input.body,
    author: input.author || 'DistroMigrator Admin',
    source: 'admin',
    allowHiddenPost: true,
  })
  const updatedReport = input.resolve ? await setReportStatus(reportId, 'resolved') : report
  return { reply, report: updatedReport }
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
