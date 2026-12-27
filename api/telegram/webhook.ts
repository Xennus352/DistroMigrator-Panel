import { CommunityError, claimTelegramUpdate, communityCounts, createPost, createReply, createReport, latestReports, listPosts, rateLimitTelegram, releaseTelegramUpdate, setPostVisibility } from '../_lib/community'
import { botRequest, managerChatId, notifyManager, webhookSecret } from '../_lib/telegram'

type TelegramUpdate = {
  update_id?: number
  message?: { chat?: { id?: number }; from?: { id?: number; first_name?: string; username?: string }; text?: string }
  callback_query?: { id: string; from?: { id?: number }; data?: string; message?: { chat?: { id?: number } } }
}

const env = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env
const site = () => env.PUBLIC_SITE_URL?.replace(/\/$/, '') || ''

async function send(chatId: number, text: string) {
  await botRequest('sendMessage', { chat_id: chatId, text: text.slice(0, 3900) })
}

const help = [
  'DistroMigrator community bot',
  '/latest — recent experiences',
  '/post Title | Your experience — share a story',
  '/reply POST_ID | Your reply — reply to a story',
  '/report POST_ID | Reason — report a post',
  '/downloads — get the app',
  '/docs — installation and migration guides',
  '/community — open the website community',
].join('\n')

async function onMessage(message: NonNullable<TelegramUpdate['message']>) {
  const chatId = message.chat?.id
  if (!chatId || !message.text) return
  const text = message.text.trim()
  const [rawCommand] = text.split(/\s+/, 1)
  const command = rawCommand.toLowerCase().split('@')[0]
  const args = text.slice(rawCommand.length).trim()
  const author = (message.from?.username ? `@${message.from.username}` : message.from?.first_name || 'Telegram user').slice(0, 60)
  const isManager = String(message.from?.id) === managerChatId() && String(chatId) === managerChatId()

  if (command === '/start' || command === '/help') return send(chatId, help)
  if (command === '/downloads') return send(chatId, site() ? `${site()}/downloads` : 'Downloads will be available on the DistroMigrator Panel.')
  if (command === '/docs') return send(chatId, site() ? `${site()}/docs` : 'Guides will be available on the DistroMigrator Panel.')
  if (command === '/community') return send(chatId, site() ? `${site()}/forum` : 'The community will be available on the DistroMigrator Panel.')
  if (command === '/latest') {
    const posts = (await listPosts()).slice(0, 5)
    return send(chatId, posts.length ? posts.map((post) => `${post.$id} — ${post.title}`).join('\n') : 'No posts yet.')
  }
  if (command === '/post') {
    const divider = args.indexOf('|')
    if (divider < 0) return send(chatId, 'Use /post Title | Your experience')
    if (!message.from?.id) return
    await rateLimitTelegram(message.from.id, 'post', 10)
    const post = await createPost({ title: args.slice(0, divider), body: args.slice(divider + 1), author, category: 'experience', source: 'telegram' })
    try { await send(chatId, `Posted! ID: ${post.$id}`) } catch { /* The post is saved. */ }
    try { await notifyManager(`📝 New community post via Telegram\n${post.title}\nBy ${post.author}\nID: ${post.$id}\n\n${post.body.slice(0, 900)}`, [[{ text: 'Hide post', callback_data: `hide:${post.$id}` }]]) } catch { /* The post is saved. */ }
    return
  }
  if (command === '/reply' || command === '/report') {
    const divider = args.indexOf('|')
    if (divider < 0) return send(chatId, `Use ${command} POST_ID | ${command === '/reply' ? 'Your reply' : 'Reason'}`)
    if (!message.from?.id) return
    await rateLimitTelegram(message.from.id, command.slice(1), command === '/reply' ? 1 : 15)
    const postId = args.slice(0, divider).trim()
    const body = args.slice(divider + 1).trim()
    if (command === '/reply') {
      await createReply({ postId, body, author, source: 'telegram' })
      try { await send(chatId, 'Reply posted.') } catch { /* The reply is saved. */ }
      return
    }
    const { post } = await createReport({ postId, reason: body, reporter: author, source: 'telegram' })
    try { await send(chatId, 'Report saved for review.') } catch { /* The report is saved. */ }
    try { await notifyManager(`🚨 Community report via Telegram\nPost: ${post.title}\nID: ${post.$id}\nReason: ${body.slice(0, 500)}`, [[{ text: 'Hide post', callback_data: `hide:${post.$id}` }]]) } catch { /* The report is saved. */ }
    return
  }
  if (isManager && (command === '/hide' || command === '/show')) {
    const post = await setPostVisibility(args, command === '/hide' ? 'hidden' : 'visible')
    return send(chatId, `${post.title}: ${post.status}`)
  }
  if (isManager && command === '/stats') {
    const counts = await communityCounts()
    return send(chatId, `Community posts: ${counts.posts}\nReports: ${counts.reports}`)
  }
  if (isManager && command === '/reports') {
    const reports = await latestReports()
    return send(chatId, reports.length ? reports.map((report) => `${report.postId}: ${report.reason}`).join('\n\n') : 'No reports yet.')
  }
  if (command.startsWith('/')) return send(chatId, help)
}

export default {
  async fetch(request: Request): Promise<Response> {
    const secret = webhookSecret()
    if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 })
    if (!secret || request.headers.get('x-telegram-bot-api-secret-token') !== secret) return new Response('Unauthorized', { status: 401 })
    let claimedUpdate: number | undefined
    try {
      const update = await request.json() as TelegramUpdate
      if (typeof update.update_id !== 'number') return new Response('Bad request', { status: 400 })
      if (!await claimTelegramUpdate(update.update_id)) return Response.json({ ok: true })
      claimedUpdate = update.update_id
      if (update.callback_query) {
        const callback = update.callback_query
        const isManager = String(callback.from?.id) === managerChatId() && String(callback.message?.chat?.id) === managerChatId()
        if (isManager && callback.data?.startsWith('hide:')) {
          const post = await setPostVisibility(callback.data.slice(5), 'hidden')
          await notifyManager(`Hidden post: ${post.title}`)
        }
        await botRequest('answerCallbackQuery', { callback_query_id: callback.id, text: isManager ? 'Done' : 'Not allowed' })
      } else if (update.message) {
        try {
          await onMessage(update.message)
        } catch (error) {
          if (!(error instanceof CommunityError) || (error.status !== 400 && error.status !== 404 && error.status !== 409)) throw error
          if (update.message.chat?.id) {
            try { await send(update.message.chat.id, error.message) } catch { /* The update is handled. */ }
          }
        }
      }
      return Response.json({ ok: true })
    } catch {
      if (claimedUpdate !== undefined) {
        try { await releaseTelegramUpdate(claimedUpdate) } catch { /* A later duplicate update is harmless. */ }
      }
      return new Response('Retry later', { status: 503 })
    }
  },
}
