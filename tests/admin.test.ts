import { afterEach, beforeEach, expect, test } from 'bun:test'
import admin from '../api/admin'
import content from '../api/content'
import desktop from '../api/desktop'
import { validateContent } from '../api/_lib/content'
import webhook from '../api/telegram/webhook'

const originalFetch = globalThis.fetch
beforeEach(() => {
  process.env.APPWRITE_ENDPOINT = 'https://example.appwrite.test/v1'
  process.env.APPWRITE_PROJECT_ID = 'test-project'
  process.env.APPWRITE_API_KEY = 'test-key'
  process.env.COMMUNITY_RATE_SALT = 'test-salt'
  process.env.TELEGRAM_BOT_TOKEN = 'test-token'
  process.env.TELEGRAM_MANAGER_CHAT_ID = '12345'
  process.env.TELEGRAM_WEBHOOK_SECRET = 'test-secret'
})
afterEach(() => { globalThis.fetch = originalFetch })

const adminRequest = (method: 'GET' | 'POST', body?: Record<string, unknown>, auth = 'Bearer valid-jwt-token-for-testing') => new Request('https://panel.example/api/admin', {
  method,
  headers: { origin: 'https://panel.example', authorization: auth, 'content-type': 'application/json' },
  body: body ? JSON.stringify(body) : undefined,
})

test('management rejects missing credentials before touching Appwrite', async () => {
  globalThis.fetch = async () => { throw new Error('Appwrite must not be called') }
  expect((await admin.fetch(adminRequest('GET', undefined, ''))).status).toBe(401)
})

test('management rejects an authenticated non-admin before reading private rows', async () => {
  const calls: string[] = []
  globalThis.fetch = async (input) => {
    calls.push(String(input))
    return Response.json({ $id: 'other-user', email: 'visitor@example.com', labels: ['panelAdmin'], status: true })
  }
  expect((await admin.fetch(adminRequest('GET'))).status).toBe(403)
  expect(calls.length).toBe(1)
  expect(calls[0]).toEndWith('/account')
})

test('management accepts only the Appwrite account with the admin label', async () => {
  const calls: string[] = []
  globalThis.fetch = async (input) => {
    const url = String(input); calls.push(url)
    if (url.endsWith('/account')) return Response.json({ $id: 'captain_smk_dev', email: 'captain.smk.dev@gmail.com', labels: ['panelAdmin'], status: true })
    if (url.includes('/rows')) return Response.json({ rows: [] })
    throw new Error(`Unexpected request: ${url}`)
  }
  const response = await admin.fetch(adminRequest('GET'))
  expect(response.status).toBe(200)
  const result = await response.json() as { community: { posts: unknown[] }; content: unknown[] }
  expect(result.community.posts).toEqual([])
  expect(result.content).toEqual([])
  expect(calls.length).toBe(5)
})

test('content API returns only published entries', async () => {
  globalThis.fetch = async (input) => {
    const url = new URL(String(input))
    expect(url.searchParams.get('queries[]')).toContain('published')
    return Response.json({ rows: [
      { $id: 'c123', kind: 'page', slug: 'home', status: 'published', payload: '{"title":"Welcome","intro":"Hello"}' },
      { $id: 'c456', kind: 'guide', slug: 'private', status: 'draft', payload: '{"title":"Private","body":"Unpublished text"}' },
      { $id: 'c789', kind: 'page', slug: 'faq', status: 'published', payload: 'not json' },
    ] })
  }
  const response = await content.fetch(new Request('https://panel.example/api/content'))
  expect(response.status).toBe(200)
  const result = await response.json() as { items: Array<{ data: { title: string } }> }
  expect(result.items).toHaveLength(1)
  expect(result.items[0].data.title).toBe('Welcome')
})

test('desktop bridge exposes published Appwrite copy without private rows', async () => {
  globalThis.fetch = async (input) => {
    const url = String(input)
    if (url.includes('/site_content/rows')) return Response.json({ rows: [
      { $id: 'published', kind: 'page', slug: 'desktop', status: 'published', payload: '{"title":"Release news","intro":"Read the latest notes."}' },
      { $id: 'draft', kind: 'page', slug: 'desktop', status: 'draft', payload: '{"title":"Private draft","intro":"Do not show."}' },
    ] })
    if (url.includes('api.github.com')) return Response.json({ tag_name: 'v1.2.3', assets: [] })
    throw new Error(`Unexpected request: ${url}`)
  }
  const response = await desktop.fetch(new Request('https://panel.example/api/desktop'))
  expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*')
  const data = await response.json() as { message: { title: string; intro: string }; contentAvailable: boolean }
  expect(data.message).toEqual({ title: 'Release news', intro: 'Read the latest notes.' })
  expect(data.contentAvailable).toBe(true)
})

test('desktop bridge keeps support information available when Appwrite is down', async () => {
  globalThis.fetch = async (input) => {
    if (String(input).includes('api.github.com')) return Response.json({ tag_name: 'v1.2.3', assets: [] })
    throw new Error('Storage unavailable')
  }
  const response = await desktop.fetch(new Request('https://panel.example/api/desktop'))
  expect(response.status).toBe(200)
  const data = await response.json() as { contentAvailable: boolean; message: unknown; managedDownloadCount: number }
  expect(data).toMatchObject({ contentAvailable: false, message: null, managedDownloadCount: 0 })
})

test('managed downloads reject mismatched or untrusted files', () => {
  const data = { title: 'Windows installer', platform: 'windows', format: 'exe', filename: 'setup.exe', url: 'https://github.com/Xennus352/DistroMigrator/releases/download/v1/setup.exe', sha256: 'a'.repeat(64), sizeBytes: 100 }
  expect(validateContent({ kind: 'download', slug: 'win-v1', status: 'published', data }).kind).toBe('download')
  expect(() => validateContent({ kind: 'download', slug: 'win-v1', status: 'published', data: { ...data, url: 'https://evil.example/setup.exe' } })).toThrow()
  expect(() => validateContent({ kind: 'download', slug: 'win-v1', status: 'published', data: { ...data, filename: 'setup.deb' } })).toThrow()
  expect(() => validateContent({ kind: 'download', slug: 'win-v1', status: 'published', data: { ...data, url: '/downloads/files/../setup.exe' } })).toThrow()
})

function telegramRequest(updateId: number, from: number, chat: number, text: string) {
  return new Request('https://panel.example/api/telegram/webhook', {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-telegram-bot-api-secret-token': 'test-secret' },
    body: JSON.stringify({ update_id: updateId, message: { chat: { id: chat }, from: { id: from, first_name: 'Tester' }, text } }),
  })
}

test('manager bot hides posts, replies and resolves reports', async () => {
  const patches: Array<{ url: string; status: string }> = []
  globalThis.fetch = async (input, init) => {
    const url = String(input)
    if (url.includes('/rate_limits/rows')) return Response.json({ $id: 'u1' })
    if (url.includes('/rows/') && init?.method === 'PATCH') {
      const status = (JSON.parse(String(init.body)) as { data: { status: string } }).data.status
      patches.push({ url, status })
      return Response.json({ $id: url.split('/').pop(), title: 'Test post', status })
    }
    if (url.includes('api.telegram.org')) return Response.json({ ok: true })
    throw new Error(`Unexpected request: ${url}`)
  }
  expect((await webhook.fetch(telegramRequest(1, 12345, 12345, '/hide post123'))).status).toBe(200)
  expect((await webhook.fetch(telegramRequest(2, 12345, 12345, '/hidereply reply123'))).status).toBe(200)
  expect((await webhook.fetch(telegramRequest(3, 12345, 12345, '/resolve report123'))).status).toBe(200)
  expect(patches.map(({ status }) => status)).toEqual(['hidden', 'hidden', 'resolved'])
})

test('bot refuses moderation commands outside the private manager chat', async () => {
  let patched = false
  globalThis.fetch = async (input, init) => {
    const url = String(input)
    if (init?.method === 'PATCH') patched = true
    if (url.includes('/rate_limits/rows')) return Response.json({ $id: 'u4' })
    if (url.includes('api.telegram.org')) return Response.json({ ok: true })
    throw new Error(`Unexpected request: ${url}`)
  }
  expect((await webhook.fetch(telegramRequest(4, 12345, 99999, '/hide post123'))).status).toBe(200)
  expect(patched).toBe(false)
})
