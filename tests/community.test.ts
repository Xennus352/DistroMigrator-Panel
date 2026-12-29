import { afterEach, beforeEach, expect, test } from 'bun:test'
import community from '../api/community'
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

test('public reads work without the posting rate salt while writes fail closed', async () => {
  delete process.env.COMMUNITY_RATE_SALT
  let writes = 0
  globalThis.fetch = async (_input, init) => {
    if (init?.method === 'POST') writes++
    return Response.json({ rows: [] })
  }
  const read = await community.fetch(new Request('https://panel.example/api/community'))
  expect(read.status).toBe(200)
  expect(await read.json()).toMatchObject({ posts: [], total: 0, hasMore: false, nextOffset: 0 })
  const write = await community.fetch(new Request('https://panel.example/api/community', {
    method: 'POST', headers: { origin: 'https://panel.example', 'content-type': 'application/json' },
    body: JSON.stringify({ action: 'post', title: 'Hello world', body: 'A migration experience' }),
  }))
  expect(write.status).toBe(503)
  expect(writes).toBe(0)
})

test('rejects cross-origin community writes before storage access', async () => {
  globalThis.fetch = async () => { throw new Error('Storage should not be called') }
  const request = new Request('https://panel.example/api/community', {
    method: 'POST',
    headers: { origin: 'https://elsewhere.example', 'content-type': 'application/json' },
    body: JSON.stringify({ action: 'post', title: 'Hello', body: 'A migration story' }),
  })
  expect((await community.fetch(request)).status).toBe(403)
})

test('rejects Telegram updates without the webhook secret', async () => {
  globalThis.fetch = async () => { throw new Error('Storage should not be called') }
  const request = new Request('https://panel.example/api/telegram/webhook', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ update_id: 1 }),
  })
  expect((await webhook.fetch(request)).status).toBe(401)
})

test('normal users receive public bot replies even when Appwrite is unavailable', async () => {
  const sent: Array<{ chat_id: number; text: string }> = []
  delete process.env.APPWRITE_API_KEY
  process.env.PUBLIC_SITE_URL = 'https://panel.example'
  globalThis.fetch = async (input, init) => {
    expect(String(input)).toContain('api.telegram.org')
    sent.push(JSON.parse(String(init?.body)))
    return Response.json({ ok: true })
  }
  for (const [index, command] of ['/start', '/help', '/docs', '/feedback', '/download', '/downloads', '/forum', '/community', '/docs@distro_migrator_manager_bot'].entries()) {
    const response = await webhook.fetch(new Request('https://panel.example/api/telegram/webhook', {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-telegram-bot-api-secret-token': 'test-secret' },
      body: JSON.stringify({ update_id: 500 + index, message: { from: { id: 98765 }, chat: { id: 98765 }, text: command } }),
    }))
    expect(response.status).toBe(200)
  }
  expect(sent).toHaveLength(9)
  expect(sent.every((message) => message.chat_id === 98765)).toBe(true)
  expect(sent[0].text).not.toContain('Manager commands')
  expect(sent[2].text).toBe('https://panel.example/docs')
  expect(sent[3].text).toContain('feedback')
  expect(sent[4].text).toBe('https://panel.example/downloads')
  expect(sent[6].text).toBe('https://panel.example/forum')
})

test('saves a public post and notifies the manager without exposing the API key', async () => {
  const calls: Array<{ url: string; headers: Headers; body: Record<string, unknown> }> = []
  globalThis.fetch = async (input, init) => {
    const url = String(input)
    const headers = new Headers(init?.headers)
    const body = JSON.parse(String(init?.body || '{}')) as Record<string, unknown>
    calls.push({ url, headers, body })
    if (url.includes('/rate_limits/rows')) return Response.json({ $id: body.rowId })
    if (url.includes('/posts/rows')) return Response.json({ $id: body.rowId, $createdAt: '2026-12-28T00:00:00Z', ...body.data as object })
    if (url.includes('api.telegram.org')) return Response.json({ ok: true })
    throw new Error(`Unexpected request: ${url}`)
  }
  const request = new Request('https://panel.example/api/community', {
    method: 'POST',
    headers: { origin: 'https://panel.example', 'content-type': 'application/json', 'x-forwarded-for': '192.0.2.1' },
    body: JSON.stringify({ action: 'post', title: 'Moved to Linux', body: 'The move went smoothly after exporting my app list.', author: 'Visitor', category: 'experience' }),
  })
  const response = await community.fetch(request)
  expect(response.status).toBe(201)
  const result = await response.json() as { notified: boolean; post: { title: string } }
  expect(result.notified).toBe(true)
  expect(result.post.title).toBe('Moved to Linux')
  expect(calls[1].headers.get('X-Appwrite-Key')).toBe('test-key')
  expect(calls[2].body.chat_id).toBe('12345')
  expect(JSON.stringify(result)).not.toContain('test-key')
})
