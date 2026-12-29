import { CommunityError, claimTelegramUpdate, communityCounts, createPost, createReply, createReport, displayAuthor, latestReports, listPosts, moderationData, rateLimitTelegram, releaseTelegramUpdate, setPostVisibility, setReplyVisibility, setReportStatus } from '../_lib/community.js'
import { listContent, removeContent, saveContent } from '../_lib/content.js'
import { botRequest, managerChatId, notifyManager, webhookSecret } from '../_lib/telegram.js'

type TelegramUpdate = {
  update_id?: number
  message?: { chat?: { id?: number }; from?: { id?: number; first_name?: string; username?: string }; text?: string }
  callback_query?: { id: string; from?: { id?: number }; data?: string; message?: { chat?: { id?: number } } }
}

const env = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env
const site = () => env.PUBLIC_SITE_URL?.replace(/\/$/, '') || 'https://distro-migrator.vercel.app'
const publicInfoCommands = new Set(['/start', '/help', '/download', '/downloads', '/docs', '/forum', '/community', '/feedback'])

function messageCommand(message: NonNullable<TelegramUpdate['message']>) {
  return (message.text?.trim().split(/\s+/, 1)[0] || '').toLowerCase().split('@')[0]
}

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
  '/feedback — share feedback or ask for help',
].join('\n')
const managerHelp = [
  'Manager commands (private chat only)',
  '/posts — recent posts including hidden ones',
  '/hide ID, /show ID — moderate posts',
  '/replies — recent replies',
  '/hidereply ID, /showreply ID — moderate replies',
  '/reports — open reports',
  '/resolve ID, /reopen ID — review reports',
  '/stats — post and report counts',
  '/content — managed site content',
  '/setpage page | title | intro',
  '/setguide slug | title | guide text',
  '/setdownload slug | title | platform | format | filename | URL | SHA-256 | bytes',
  '/draft kind slug, /publish kind slug, /removecontent kind slug',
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

  if (command === '/start' || command === '/help') return send(chatId, isManager ? `${help}\n\n${managerHelp}` : help)
  if (command === '/downloads' || command === '/download') return send(chatId, `${site()}/downloads`)
  if (command === '/docs') return send(chatId, site() ? `${site()}/docs` : 'Guides will be available on the DistroMigrator Panel.')
  if (command === '/community' || command === '/forum') return send(chatId, `${site()}/forum`)
  if (command === '/feedback') return send(chatId, `Share feedback or ask for help at ${site()}/forum\nYou can also use /post Title | Your feedback to submit it here.`)
  if (command === '/latest' || command === '/last') {
    const posts = (await listPosts()).slice(0, 5)
    if (!posts.length) return send(chatId, 'No stories yet. Share the first one with /post Title | Your experience')
    const lines = posts.map((post, idx) => {
      const nick = displayAuthor(post.author, post.$id)
      const snippet = post.body.length > 90 ? `${post.body.slice(0, 87)}...` : post.body
      return `${idx + 1}. ${post.title}\n   by ${nick}\n   ${snippet}`
    })
    return send(chatId, `✨ Latest Community Stories\n\n${lines.join('\n\n')}\n\n🌐 ${site()}/forum`)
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
    const { post, report } = await createReport({ postId, reason: body, reporter: author, source: 'telegram' })
    try { await send(chatId, 'Report saved for review.') } catch { /* The report is saved. */ }
    try { await notifyManager(`🚨 Community report via Telegram\nPost: ${post.title}\nID: ${post.$id}\nReport: ${report.$id}\nReason: ${body.slice(0, 500)}`, [[{ text: 'Hide post', callback_data: `hide:${post.$id}` }, { text: 'Resolve', callback_data: `resolve:${report.$id}` }]]) } catch { /* The report is saved. */ }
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
    return send(chatId, reports.length ? reports.map((report) => `${report.$id} · Post ${report.postId}: ${report.reason}`).join('\n\n') : 'No open reports.')
  }
  if (isManager && command === '/posts') {
    const { posts } = await moderationData()
    return send(chatId, posts.length ? posts.slice(0, 15).map((post) => `${post.$id} · ${post.status} · ${post.title}`).join('\n') : 'No posts yet.')
  }
  if (isManager && command === '/replies') {
    const { replies } = await moderationData()
    return send(chatId, replies.length ? replies.slice(0, 15).map((reply) => `${reply.$id} · ${reply.status} · Post ${reply.postId}: ${reply.body.slice(0, 80)}`).join('\n') : 'No replies yet.')
  }
  if (isManager && (command === '/hidereply' || command === '/showreply')) {
    const reply = await setReplyVisibility(args, command === '/hidereply' ? 'hidden' : 'visible')
    return send(chatId, `Reply ${reply.$id}: ${reply.status}`)
  }
  if (isManager && (command === '/resolve' || command === '/reopen')) {
    await setReportStatus(args, command === '/resolve' ? 'resolved' : 'open')
    return send(chatId, `Report ${args}: ${command === '/resolve' ? 'resolved' : 'open'}`)
  }
  if (isManager && command === '/content') {
    const items = await listContent()
    return send(chatId, items.length ? items.map((item) => `${item.kind} ${item.slug} · ${item.status}`).join('\n') : 'No managed content yet.')
  }
  if (isManager && (command === '/setpage' || command === '/setguide' || command === '/setdownload')) {
    const parts = args.split('|').map((part) => part.trim())
    const kind = command === '/setpage' ? 'page' : command === '/setguide' ? 'guide' : 'download'
    const expected = kind === 'download' ? 8 : 3
    if (parts.length !== expected) return send(chatId, `Use ${managerHelp.split('\n').find((line) => line.startsWith(command)) || command}`)
    const [slug, title] = parts
    const data = kind === 'page' ? { title, intro: parts[2] } : kind === 'guide' ? { title, body: parts[2] } : { title, platform: parts[2], format: parts[3], filename: parts[4], url: parts[5], sha256: parts[6], sizeBytes: Number(parts[7]) }
    await saveContent({ kind, slug, status: 'published', data })
    return send(chatId, `${kind} ${slug} published.`)
  }
  if (isManager && (command === '/draft' || command === '/publish' || command === '/removecontent')) {
    const [kind, slug] = args.split(/\s+/, 2)
    const item = (await listContent()).find((content) => content.kind === kind && content.slug === slug)
    if (!item) return send(chatId, 'Content not found. Use /content to list entries.')
    if (command === '/removecontent') await removeContent(item.$id)
    else await saveContent({ kind, slug, status: command === '/publish' ? 'published' : 'draft', data: item.data })
    return send(chatId, `${kind} ${slug} ${command === '/removecontent' ? 'removed' : command === '/publish' ? 'published' : 'saved as draft'}.`)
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
      // Informational replies have no storage side effects and remain available
      // even while Appwrite is down. Telegram may safely retry these replies.
      if (!update.callback_query && update.message && publicInfoCommands.has(messageCommand(update.message))) {
        await onMessage(update.message)
        return Response.json({ ok: true })
      }
      if (!await claimTelegramUpdate(update.update_id)) return Response.json({ ok: true })
      claimedUpdate = update.update_id
      if (update.callback_query) {
        const callback = update.callback_query
        const isManager = String(callback.from?.id) === managerChatId() && String(callback.message?.chat?.id) === managerChatId()
        if (isManager && callback.data?.startsWith('hide:')) {
          const post = await setPostVisibility(callback.data.slice(5), 'hidden')
          await notifyManager(`Hidden post: ${post.title}`)
        } else if (isManager && callback.data?.startsWith('resolve:')) {
          await setReportStatus(callback.data.slice(8), 'resolved')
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
