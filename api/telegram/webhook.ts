import {
  CommunityError,
  claimTelegramUpdate,
  communityCounts,
  createPost,
  createReply,
  createReport,
  displayAuthor,
  getPost,
  latestReports,
  listPostsPage,
  moderationData,
  rateLimitTelegram,
  releaseTelegramUpdate,
  setPostVisibility,
  setReplyVisibility,
  setReportStatus,
  type Category,
  type CommunityPost,
  type CommunityReply,
} from '../_lib/community.js'
import { listContent, removeContent, saveContent } from '../_lib/content.js'
import { botRequest, managerChatId, notifyManager, webhookSecret } from '../_lib/telegram.js'

type Lang = 'en' | 'my'
type InlineButton = { text: string; callback_data?: string; url?: string }
type Keyboard = InlineButton[][]

type TelegramUpdate = {
  update_id?: number
  message?: {
    chat?: { id?: number }
    from?: { id?: number; first_name?: string; username?: string; language_code?: string }
    text?: string
  }
  callback_query?: {
    id: string
    from?: { id?: number; first_name?: string; username?: string; language_code?: string }
    data?: string
    message?: { chat?: { id?: number }; message_id?: number }
  }
}

const env = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env
const site = () => env.PUBLIC_SITE_URL?.replace(/\/$/, '') || 'https://distro-migrator.vercel.app'
const publicInfoCommands = new Set(['/start', '/help', '/menu', '/download', '/downloads', '/docs', '/forum', '/community', '/feedback'])
const statelessUiPrefixes = ['ui:home:', 'ui:downloads:', 'ui:docs:', 'ui:share:', 'ui:feedback:', 'ui:reply:', 'ui:report:']

function messageCommand(message: NonNullable<TelegramUpdate['message']>) {
  return (message.text?.trim().split(/\s+/, 1)[0] || '').toLowerCase().split('@')[0]
}

function detectLang(from?: { language_code?: string }, text?: string): Lang {
  if (text && /[\u1000-\u109F]/.test(text)) return 'my'
  if (from?.language_code?.toLowerCase().startsWith('my')) return 'my'
  return 'en'
}

function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function categoryBadge(cat: Category, lang: Lang): string {
  const map: Record<Category, { en: string; my: string }> = {
    linux: { en: '🐧 Linux', my: '🐧 Linux' },
    windows: { en: '🪟 Windows', my: '🪟 Windows' },
    experience: { en: '🌟 Story', my: '🌟 အတွေ့အကြုံ' },
    help: { en: '🆘 Help', my: '🆘 အကူအညီ' },
    general: { en: '💬 General', my: '💬 အထွေထွေ' },
  }
  return map[cat]?.[lang] || map.general[lang]
}

function shortDate(iso?: string): string {
  if (!iso) return ''
  const d = new Date(iso)
  return Number.isNaN(d.valueOf()) ? '' : d.toISOString().slice(0, 10)
}

function langToggleButton(lang: Lang, targetScreen: string): InlineButton {
  const next: Lang = lang === 'en' ? 'my' : 'en'
  return {
    text: next === 'my' ? '🇲🇲 မြန်မာဘာသာသို့ ပြောင်းရန်' : '🇬🇧 Switch to English',
    callback_data: `ui:${targetScreen}:${next}`,
  }
}

async function sendRich(chatId: number, html: string, keyboard?: Keyboard) {
  await botRequest('sendMessage', {
    chat_id: chatId,
    text: html.slice(0, 3900),
    parse_mode: 'HTML',
    disable_web_page_preview: true,
    ...(keyboard ? { reply_markup: { inline_keyboard: keyboard } } : {}),
  })
}

async function editOrSendRich(chatId: number, messageId: number | undefined, html: string, keyboard?: Keyboard) {
  if (messageId) {
    try {
      await botRequest('editMessageText', {
        chat_id: chatId,
        message_id: messageId,
        text: html.slice(0, 3900),
        parse_mode: 'HTML',
        disable_web_page_preview: true,
        ...(keyboard ? { reply_markup: { inline_keyboard: keyboard } } : {}),
      })
      return
    } catch { /* Fall back to sending a fresh message if unchanged or too old. */ }
  }
  await sendRich(chatId, html, keyboard)
}

async function sendPlain(chatId: number, text: string) {
  await botRequest('sendMessage', { chat_id: chatId, text: text.slice(0, 3900) })
}

function buildHomeView(lang: Lang, isManager: boolean): { html: string; keyboard: Keyboard } {
  const html = lang === 'my'
    ? [
        '✨ <b>DistroMigrator Assistant</b>',
        '<i>Windows · Linux · macOS ပြောင်းရွှေ့မှု စတူဒီယို</i>',
        '━━━━━━━━━━━━━━━━━━',
        'မင်္ဂလာပါ! အောက်ပါ ခလုတ်များကို နှိပ်ပြီး အသိုင်းအဝိုင်း ပို့စ်များ ဖတ်ရှုခြင်း၊ အတွေ့အကြုံ မျှဝေခြင်းနှင့် နောက်ဆုံးထွက် App ဒေါင်းလုဒ်လုပ်ခြင်းတို့ကို လွယ်ကူစွာ ပြုလုပ်နိုင်ပါသည်။',
        '',
        '• <b>အသိုင်းအဝိုင်း ပို့စ်များ</b> — အသုံးပြုသူများ၏ ပြောင်းရွှေ့မှု အတွေ့အကြုံများ',
        '• <b>App ဒေါင်းလုဒ်</b> — Windows, Linux &amp; macOS (Signed Auto-Update)',
        '• <b>လမ်းညွှန်များ</b> — Backup နှင့် Restore အဆင့်ဆင့် လမ်းညွှန်',
        ...(isManager ? ['', '🛡 <i>Manager Mode ဖွင့်ထားသည် (/posts, /reports, /stats, /content)</i>'] : []),
      ].join('\n')
    : [
        '✨ <b>DistroMigrator Assistant</b>',
        '<i>Portable Setup &amp; OS Migration Studio · Windows · Linux · macOS</i>',
        '━━━━━━━━━━━━━━━━━━',
        'Welcome! Tap any button below to browse live community stories, share your migration experience, or grab the latest signed desktop installers.',
        '',
        '• <b>Community Stories</b> — Read &amp; reply to real migration experiences',
        '• <b>Download App</b> — Windows, Linux &amp; macOS with signed auto-updates',
        '• <b>Migration Guides</b> — Step-by-step backup &amp; restore documentation',
        ...(isManager ? ['', '🛡 <i>Manager tools active (/posts, /reports, /stats, /content)</i>'] : []),
      ].join('\n')

  const keyboard: Keyboard = [
    [
      { text: lang === 'my' ? '✨ အသိုင်းအဝိုင်း ပို့စ်များ' : '✨ Community Stories', callback_data: `ui:feed:${lang}:0` },
      { text: lang === 'my' ? '✍️ အတွေ့အကြုံ မျှဝေရန်' : '✍️ Share Story', callback_data: `ui:share:${lang}` },
    ],
    [
      { text: lang === 'my' ? '📦 App ဒေါင်းလုဒ်' : '📦 Download App', callback_data: `ui:downloads:${lang}` },
      { text: lang === 'my' ? '📚 လမ်းညွှန်များ' : '📚 Guides', callback_data: `ui:docs:${lang}` },
    ],
    [
      { text: lang === 'my' ? '🌐 Web Forum ဖွင့်ရန်' : '🌐 Open Live Forum', url: `${site()}/forum` },
      { text: lang === 'my' ? '💬 အကူအညီ / အကြံပြုရန်' : '💬 Help & Feedback', callback_data: `ui:feedback:${lang}` },
    ],
    [langToggleButton(lang, 'home')],
  ]
  return { html, keyboard }
}

function buildDownloadsView(lang: Lang): { html: string; keyboard: Keyboard } {
  const html = lang === 'my'
    ? [
        '📦 <b>DistroMigrator ဒေါင်းလုဒ်များ</b>',
        '━━━━━━━━━━━━━━━━━━',
        'ပလက်ဖောင်းအားလုံးအတွက် SHA-256 စစ်ဆေးပြီးသား installer များနှင့် <b>Signed Auto-Update</b> ပါဝင်ပါသည်။',
        '',
        '🪟 <b>Windows 10/11</b> — Setup EXE (Auto-Update) &amp; MSI',
        '🐧 <b>Linux x64</b> — AppImage (Auto-Update), DEB &amp; RPM',
        '🍎 <b>macOS</b> — Apple Silicon &amp; Intel DMG (Auto-Update)',
        '',
        '💡 <i>အောက်ပါ ခလုတ်မှတစ်ဆင့် 1-Command Installer နှင့် တိုက်ရိုက် ဒေါင်းလုဒ်များကို ရယူပါ။</i>',
      ].join('\n')
    : [
        '📦 <b>Download DistroMigrator</b>',
        '━━━━━━━━━━━━━━━━━━',
        'Verified installers with SHA-256 checksums and built-in <b>Signed Auto-Updates</b>.',
        '',
        '🪟 <b>Windows 10/11</b> — Setup EXE (1-click auto-update) &amp; MSI',
        '🐧 <b>Linux x64</b> — AppImage (1-click auto-update), DEB &amp; RPM',
        '🍎 <b>macOS</b> — Apple Silicon &amp; Intel DMG (1-click auto-update)',
        '',
        '💡 <i>Open Downloads for 1-command terminal installers and direct packages.</i>',
      ].join('\n')

  const keyboard: Keyboard = [
    [{ text: lang === 'my' ? '⬇️ ဒေါင်းလုဒ် စာမျက်နှာ ဖွင့်ရန်' : '⬇️ Open Downloads Page', url: `${site()}/downloads` }],
    [
      { text: lang === 'my' ? '📚 Install လမ်းညွှန်' : '📚 Install Guides', callback_data: `ui:docs:${lang}` },
      { text: lang === 'my' ? '🏠 ပင်မစာမျက်နှာ' : '🏠 Home', callback_data: `ui:home:${lang}` },
    ],
    [langToggleButton(lang, 'downloads')],
  ]
  return { html, keyboard }
}

function buildDocsView(lang: Lang): { html: string; keyboard: Keyboard } {
  const html = lang === 'my'
    ? [
        '📚 <b>DistroMigrator လမ်းညွှန်များ</b>',
        '━━━━━━━━━━━━━━━━━━',
        '1️⃣ <b>Scan</b> — သင့်လက်ရှိ OS ပေါ်ရှိ App များနှင့် Config များကို ဘေးကင်းစွာ စစ်ဆေးပါ',
        '2️⃣ <b>Export</b> — ဖတ်ရှုလွယ်ကူသော Markdown Backup ဖိုင်အဖြစ် သိမ်းဆည်းပါ',
        '3️⃣ <b>Restore</b> — OS အသစ်ပေါ်တွင် အလိုအလျောက် ပြန်လည် install လုပ်ပါ',
      ].join('\n')
    : [
        '📚 <b>Migration Guides &amp; Documentation</b>',
        '━━━━━━━━━━━━━━━━━━',
        '1️⃣ <b>Scan</b> — Read-only scan of your installed apps &amp; dotfiles',
        '2️⃣ <b>Export</b> — Save a portable, human-readable Markdown backup',
        '3️⃣ <b>Restore</b> — Review exact commands and restore on your new OS',
      ].join('\n')

  const keyboard: Keyboard = [
    [
      { text: lang === 'my' ? '📖 Docs ဖတ်ရန်' : '📖 Open Docs', url: `${site()}/docs` },
      { text: lang === 'my' ? '🧭 Walkthrough' : '🧭 Walkthrough', url: `${site()}/walkthrough` },
    ],
    [
      { text: lang === 'my' ? '✅ Compatibility' : '✅ Compatibility', url: `${site()}/compatibility` },
      { text: lang === 'my' ? '🏠 ပင်မစာမျက်နှာ' : '🏠 Home', callback_data: `ui:home:${lang}` },
    ],
    [langToggleButton(lang, 'docs')],
  ]
  return { html, keyboard }
}

function buildShareView(lang: Lang): { html: string; keyboard: Keyboard } {
  const html = lang === 'my'
    ? [
        '✍️ <b>သင့်အတွေ့အကြုံကို မျှဝေပါ</b>',
        '━━━━━━━━━━━━━━━━━━',
        'Telegram မှတစ်ဆင့် တိုက်ရိုက် ပို့စ်တင်လိုပါက အောက်ပါပုံစံအတိုင်း ပေးပို့နိုင်ပါသည် (သို့မဟုတ် Web Forum တွင် တိုက်ရိုက်တင်ပါ)။',
        '',
        '<code>/post ခေါင်းစဉ် | သင့်အတွေ့အကြုံ သို့မဟုတ် မေးခွန်း</code>',
        '',
        '📌 <i>ဥပမာ:</i>',
        '<code>/post Ubuntu မှ Arch သို့ ပြောင်းရွှေ့မှု | App 40 ကျော်ကို 10 မိနစ်အတွင်း ပြန်သွင်းနိုင်ခဲ့ပါတယ်!</code>',
      ].join('\n')
    : [
        '✍️ <b>Share Your Migration Story</b>',
        '━━━━━━━━━━━━━━━━━━',
        'Send a message in this format to publish live to the DistroMigrator Community right from Telegram (or compose on the Web Forum):',
        '',
        '<code>/post Title | Your experience or question</code>',
        '',
        '📌 <i>Example:</i>',
        '<code>/post Fedora to Arch migration | Restored 45 apps cleanly in under 10 minutes!</code>',
      ].join('\n')

  const keyboard: Keyboard = [
    [{ text: lang === 'my' ? '🌐 Web Forum တွင် ပို့စ်တင်ရန်' : '🌐 Compose on Web Forum', url: `${site()}/forum` }],
    [
      { text: lang === 'my' ? '✨ ပို့စ်များ ကြည့်ရန်' : '✨ Browse Stories', callback_data: `ui:feed:${lang}:0` },
      { text: lang === 'my' ? '🏠 ပင်မစာမျက်နှာ' : '🏠 Home', callback_data: `ui:home:${lang}` },
    ],
    [langToggleButton(lang, 'share')],
  ]
  return { html, keyboard }
}

function buildFeedbackView(lang: Lang): { html: string; keyboard: Keyboard } {
  const html = lang === 'my'
    ? [
        '💬 <b>အကူအညီနှင့် အကြံပြုချက်</b>',
        '━━━━━━━━━━━━━━━━━━',
        'ပြဿနာတစ်စုံတစ်ရာ တွေ့ရှိပါက သို့မဟုတ် အကြံပြုလိုပါက Web Forum သို့မဟုတ် အောက်ပါပုံစံဖြင့် တိုက်ရိုက် ပေးပို့နိုင်ပါသည်။',
        '',
        '<code>/post အကြံပြုချက် ခေါင်းစဉ် | အသေးစိတ်</code>',
      ].join('\n')
    : [
        '💬 <b>Help &amp; Feedback</b>',
        '━━━━━━━━━━━━━━━━━━',
        'Need help with a migration or want to suggest a feature? Open the live Community Forum or send it directly here:',
        '',
        '<code>/post Feedback title | Tell us what happened or what you need</code>',
      ].join('\n')

  const keyboard: Keyboard = [
    [{ text: lang === 'my' ? '🌐 Community Forum ဖွင့်ရန်' : '🌐 Open Community Forum', url: `${site()}/forum` }],
    [
      { text: lang === 'my' ? '✨ ပို့စ်များ ကြည့်ရန်' : '✨ Browse Stories', callback_data: `ui:feed:${lang}:0` },
      { text: lang === 'my' ? '🏠 ပင်မစာမျက်နှာ' : '🏠 Home', callback_data: `ui:home:${lang}` },
    ],
    [langToggleButton(lang, 'feedback')],
  ]
  return { html, keyboard }
}

async function buildFeedView(lang: Lang, offset: number): Promise<{ html: string; keyboard: Keyboard }> {
  const pageSize = 3
  const page = await listPostsPage({ limit: pageSize, offset })
  if (!page.posts.length) {
    const html = lang === 'my'
      ? '✨ <b>အသိုင်းအဝိုင်း ပို့စ်များ</b>\n━━━━━━━━━━━━━━━━━━\nပို့စ်များ မရှိသေးပါ။ ပထမဆုံး အတွေ့အကြုံကို မျှဝေလိုက်ပါ!'
      : '✨ <b>Community Stories</b>\n━━━━━━━━━━━━━━━━━━\nNo stories yet. Be the first to share your migration experience!'
    return {
      html,
      keyboard: [
        [{ text: lang === 'my' ? '✍️ ပထမဆုံး ပို့စ်တင်ရန်' : '✍️ Share First Story', callback_data: `ui:share:${lang}` }],
        [{ text: lang === 'my' ? '🏠 ပင်မစာမျက်နှာ' : '🏠 Home', callback_data: `ui:home:${lang}` }],
      ],
    }
  }

  const pageNum = Math.floor(offset / pageSize) + 1
  const totalPages = Math.max(1, Math.ceil(page.total / pageSize))
  const header = lang === 'my'
    ? `✨ <b>အသိုင်းအဝိုင်း ပို့စ်များ</b>  <i>(စာမျက်နှာ ${pageNum}/${totalPages} · စုစုပေါင်း ${page.total})</i>`
    : `✨ <b>Community Stories</b>  <i>(Page ${pageNum}/${totalPages} · ${page.total} total)</i>`

  const cards = page.posts.map((post, idx) => {
    const nick = esc(displayAuthor(post.author, post.$id))
    const title = esc(post.title)
    const snippet = esc(post.body.length > 130 ? `${post.body.slice(0, 127)}…` : post.body)
    const badge = categoryBadge(post.category, lang)
    const date = shortDate(post.$createdAt)
    const repliesLabel = lang === 'my' ? `💬 ${post.replies.length}` : `💬 ${post.replies.length}`
    return [
      `<b>${idx + 1}. ${title}</b>`,
      `${badge} · ${nick}${date ? ` · <i>${date}</i>` : ''} · ${repliesLabel}`,
      `<blockquote>${snippet}</blockquote>`,
    ].join('\n')
  })

  const html = [header, '━━━━━━━━━━━━━━━━━━', cards.join('\n\n')].join('\n')

  const readRow: InlineButton[] = page.posts.map((post, idx) => ({
    text: lang === 'my' ? `📖 ဖတ်ရန် #${idx + 1}` : `📖 Read #${idx + 1}`,
    callback_data: `ui:post:${lang}:${post.$id}`,
  }))

  const navRow: InlineButton[] = []
  if (offset > 0) {
    navRow.push({
      text: lang === 'my' ? '⬅️ အရှေ့သို့' : '⬅️ Prev',
      callback_data: `ui:feed:${lang}:${Math.max(0, offset - pageSize)}`,
    })
  }
  if (page.hasMore) {
    navRow.push({
      text: lang === 'my' ? 'နောက်ထပ် ➡️' : 'Next ➡️',
      callback_data: `ui:feed:${lang}:${page.nextOffset}`,
    })
  }

  const keyboard: Keyboard = [
    readRow,
    ...(navRow.length ? [navRow] : []),
    [
      { text: lang === 'my' ? '✍️ ပို့စ်တင်ရန်' : '✍️ Share Story', callback_data: `ui:share:${lang}` },
      { text: lang === 'my' ? '🌐 Web Forum' : '🌐 Web Forum', url: `${site()}/forum` },
      { text: lang === 'my' ? '🏠 ပင်မ' : '🏠 Home', callback_data: `ui:home:${lang}` },
    ],
    [{ text: lang === 'my' ? '🇬🇧 English' : '🇲🇲 မြန်မာဘာသာ', callback_data: `ui:feed:${lang === 'my' ? 'en' : 'my'}:${offset}` }],
  ]

  return { html, keyboard }
}

async function buildPostDetailView(lang: Lang, postId: string): Promise<{ html: string; keyboard: Keyboard }> {
  let post: CommunityPost
  try {
    post = await getPost(postId)
  } catch {
    return {
      html: lang === 'my' ? '❌ ပို့စ်ကို ရှာမတွေ့ပါ။' : '❌ This story could not be found.',
      keyboard: [[{ text: lang === 'my' ? '⬅️ ပို့စ်များသို့ ပြန်သွားရန်' : '⬅️ Back to Stories', callback_data: `ui:feed:${lang}:0` }]],
    }
  }
  if (post.status !== 'visible') {
    return {
      html: lang === 'my' ? '🔒 ဤပို့စ်ကို ဖျောက်ထားပါသည်။' : '🔒 This post is currently hidden.',
      keyboard: [[{ text: lang === 'my' ? '⬅️ ပို့စ်များသို့ ပြန်သွားရန်' : '⬅️ Back to Stories', callback_data: `ui:feed:${lang}:0` }]],
    }
  }

  const { posts } = await listPostsPage({ limit: 50, offset: 0 })
  const match = posts.find((p) => p.$id === post.$id)
  const replies: CommunityReply[] = match?.replies ?? []

  const nick = esc(displayAuthor(post.author, post.$id))
  const badge = categoryBadge(post.category, lang)
  const date = shortDate(post.$createdAt)

  const lines = [
    `${badge}  ${date ? `<i>${date}</i>` : ''}`,
    `<b>${esc(post.title)}</b>`,
    `👤 ${nick} · <code>${esc(post.$id)}</code>`,
    '━━━━━━━━━━━━━━━━━━',
    `<blockquote>${esc(post.body.slice(0, 1400))}</blockquote>`,
  ]

  if (replies.length > 0) {
    lines.push('', lang === 'my' ? `💬 <b>ပြန်ကြားချက်များ (${replies.length})</b>` : `💬 <b>Replies (${replies.length})</b>`)
    for (const reply of replies.slice(-5)) {
      lines.push(`• <b>${esc(displayAuthor(reply.author, reply.$id))}</b>: ${esc(reply.body.slice(0, 260))}`)
    }
  } else {
    lines.push('', lang === 'my' ? '<i>ပြန်ကြားချက် မရှိသေးပါ။ ပထမဆုံး ပြန်ကြားပေးပါ!</i>' : '<i>No replies yet. Be the first to reply!</i>')
  }

  const keyboard: Keyboard = [
    [
      { text: lang === 'my' ? '💬 ပြန်ကြားရန်' : '💬 Reply', callback_data: `ui:reply:${lang}:${post.$id}` },
      { text: lang === 'my' ? '🚨 တိုင်ကြားရန်' : '🚨 Report', callback_data: `ui:report:${lang}:${post.$id}` },
    ],
    [
      { text: lang === 'my' ? '⬅️ ပို့စ်များသို့' : '⬅️ Back to Stories', callback_data: `ui:feed:${lang}:0` },
      { text: lang === 'my' ? '🌐 Web တွင် ကြည့်ရန်' : '🌐 View on Web', url: `${site()}/forum` },
    ],
    [
      { text: lang === 'my' ? '🏠 ပင်မစာမျက်နှာ' : '🏠 Home', callback_data: `ui:home:${lang}` },
      { text: lang === 'my' ? '🇬🇧 English' : '🇲🇲 မြန်မာ', callback_data: `ui:post:${lang === 'my' ? 'en' : 'my'}:${post.$id}` },
    ],
  ]

  return { html: lines.join('\n'), keyboard }
}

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
  const lang = detectLang(message.from, text)

  if (command === '/start' || command === '/help' || command === '/menu') {
    const view = buildHomeView(lang, isManager)
    return sendRich(chatId, view.html, view.keyboard)
  }
  if (command === '/downloads' || command === '/download') {
    const view = buildDownloadsView(lang)
    return sendRich(chatId, view.html, view.keyboard)
  }
  if (command === '/docs') {
    const view = buildDocsView(lang)
    return sendRich(chatId, view.html, view.keyboard)
  }
  if (command === '/community' || command === '/forum') {
    const view = buildHomeView(lang, isManager)
    return sendRich(chatId, `${view.html}\n\n🌐 ${site()}/forum`, view.keyboard)
  }
  if (command === '/feedback') {
    const view = buildFeedbackView(lang)
    return sendRich(chatId, view.html, view.keyboard)
  }
  if (command === '/latest' || command === '/last') {
    const view = await buildFeedView(lang, 0)
    return sendRich(chatId, view.html, view.keyboard)
  }
  if (command === '/post') {
    const divider = args.indexOf('|')
    if (divider < 0) {
      const view = buildShareView(lang)
      return sendRich(chatId, view.html, view.keyboard)
    }
    if (!message.from?.id) return
    await rateLimitTelegram(message.from.id, 'post', 10)
    const post = await createPost({ title: args.slice(0, divider), body: args.slice(divider + 1), author, category: 'experience', source: 'telegram' })
    try {
      const okHtml = lang === 'my'
        ? `✅ <b>သင့်ပို့စ်ကို အောင်မြင်စွာ တင်ပြီးပါပြီ!</b>\n\n<b>${esc(post.title)}</b>\n🆔 <code>${esc(post.$id)}</code>`
        : `✅ <b>Published live to DistroMigrator Community!</b>\n\n<b>${esc(post.title)}</b>\n🆔 <code>${esc(post.$id)}</code>`
      await sendRich(chatId, okHtml, [
        [
          { text: lang === 'my' ? '📖 ပို့စ်ကို ကြည့်ရန်' : '📖 View Story', callback_data: `ui:post:${lang}:${post.$id}` },
          { text: lang === 'my' ? '✨ ပို့စ်အားလုံး' : '✨ All Stories', callback_data: `ui:feed:${lang}:0` },
        ],
      ])
    } catch { /* The post is saved. */ }
    try { await notifyManager(`📝 New community post via Telegram\n${post.title}\nBy ${post.author}\nID: ${post.$id}\n\n${post.body.slice(0, 900)}`, [[{ text: 'Hide post', callback_data: `hide:${post.$id}` }]]) } catch { /* The post is saved. */ }
    return
  }
  if (command === '/reply' || command === '/report') {
    const divider = args.indexOf('|')
    if (divider < 0) return sendPlain(chatId, `Use ${command} POST_ID | ${command === '/reply' ? 'Your reply' : 'Reason'}`)
    if (!message.from?.id) return
    await rateLimitTelegram(message.from.id, command.slice(1), command === '/reply' ? 1 : 15)
    const postId = args.slice(0, divider).trim()
    const body = args.slice(divider + 1).trim()
    if (command === '/reply') {
      await createReply({ postId, body, author, source: 'telegram' })
      try {
        const msg = lang === 'my' ? '✅ <b>သင့်ပြန်ကြားချက်ကို တင်ပြီးပါပြီ!</b>' : '✅ <b>Your reply is now live!</b>'
        await sendRich(chatId, msg, [[{ text: lang === 'my' ? '📖 ပို့စ်သို့ ပြန်သွားရန်' : '📖 Open Thread', callback_data: `ui:post:${lang}:${postId}` }]])
      } catch { /* The reply is saved. */ }
      return
    }
    const { post, report } = await createReport({ postId, reason: body, reporter: author, source: 'telegram' })
    try {
      const msg = lang === 'my' ? '🛡️ <b>တိုင်ကြားချက်ကို Moderator ထံ ပေးပို့ပြီးပါပြီ။</b>' : '🛡️ <b>Report saved for moderator review.</b>'
      await sendRich(chatId, msg, [[{ text: lang === 'my' ? '🏠 ပင်မစာမျက်နှာ' : '🏠 Home', callback_data: `ui:home:${lang}` }]])
    } catch { /* The report is saved. */ }
    try { await notifyManager(`🚨 Community report via Telegram\nPost: ${post.title}\nID: ${post.$id}\nReport: ${report.$id}\nReason: ${body.slice(0, 500)}`, [[{ text: 'Hide post', callback_data: `hide:${post.$id}` }, { text: 'Resolve', callback_data: `resolve:${report.$id}` }]]) } catch { /* The report is saved. */ }
    return
  }

  // Manager commands (private chat only)
  if (isManager && (command === '/hide' || command === '/show')) {
    const post = await setPostVisibility(args, command === '/hide' ? 'hidden' : 'visible')
    return sendPlain(chatId, `${post.title}: ${post.status}`)
  }
  if (isManager && command === '/stats') {
    const counts = await communityCounts()
    return sendPlain(chatId, `Community posts: ${counts.posts}\nReports: ${counts.reports}`)
  }
  if (isManager && command === '/reports') {
    const reports = await latestReports()
    return sendPlain(chatId, reports.length ? reports.map((report) => `${report.$id} · Post ${report.postId}: ${report.reason}`).join('\n\n') : 'No open reports.')
  }
  if (isManager && command === '/posts') {
    const { posts } = await moderationData()
    return sendPlain(chatId, posts.length ? posts.slice(0, 15).map((post) => `${post.$id} · ${post.status} · ${post.title}`).join('\n') : 'No posts yet.')
  }
  if (isManager && command === '/replies') {
    const { replies } = await moderationData()
    return sendPlain(chatId, replies.length ? replies.slice(0, 15).map((reply) => `${reply.$id} · ${reply.status} · Post ${reply.postId}: ${reply.body.slice(0, 80)}`).join('\n') : 'No replies yet.')
  }
  if (isManager && (command === '/hidereply' || command === '/showreply')) {
    const reply = await setReplyVisibility(args, command === '/hidereply' ? 'hidden' : 'visible')
    return sendPlain(chatId, `Reply ${reply.$id}: ${reply.status}`)
  }
  if (isManager && (command === '/resolve' || command === '/reopen')) {
    await setReportStatus(args, command === '/resolve' ? 'resolved' : 'open')
    return sendPlain(chatId, `Report ${args}: ${command === '/resolve' ? 'resolved' : 'open'}`)
  }
  if (isManager && command === '/content') {
    const items = await listContent()
    return sendPlain(chatId, items.length ? items.map((item) => `${item.kind} ${item.slug} · ${item.status}`).join('\n') : 'No managed content yet.')
  }
  if (isManager && (command === '/setpage' || command === '/setguide' || command === '/setdownload')) {
    const parts = args.split('|').map((part) => part.trim())
    const kind = command === '/setpage' ? 'page' : command === '/setguide' ? 'guide' : 'download'
    const expected = kind === 'download' ? 8 : 3
    if (parts.length !== expected) return sendPlain(chatId, `Use ${managerHelp.split('\n').find((line) => line.startsWith(command)) || command}`)
    const [slug, title] = parts
    const data = kind === 'page' ? { title, intro: parts[2] } : kind === 'guide' ? { title, body: parts[2] } : { title, platform: parts[2], format: parts[3], filename: parts[4], url: parts[5], sha256: parts[6], sizeBytes: Number(parts[7]) }
    await saveContent({ kind, slug, status: 'published', data })
    return sendPlain(chatId, `${kind} ${slug} published.`)
  }
  if (isManager && (command === '/draft' || command === '/publish' || command === '/removecontent')) {
    const [kind, slug] = args.split(/\s+/, 2)
    const item = (await listContent()).find((content) => content.kind === kind && content.slug === slug)
    if (!item) return sendPlain(chatId, 'Content not found. Use /content to list entries.')
    if (command === '/removecontent') await removeContent(item.$id)
    else await saveContent({ kind, slug, status: command === '/publish' ? 'published' : 'draft', data: item.data })
    return sendPlain(chatId, `${kind} ${slug} ${command === '/removecontent' ? 'removed' : command === '/publish' ? 'published' : 'saved as draft'}.`)
  }

  // Any unrecognized slash command or greeting opens the interactive button menu
  if (command.startsWith('/')) {
    const view = buildHomeView(lang, isManager)
    return sendRich(chatId, view.html, view.keyboard)
  }
}

async function handleUiCallback(callback: NonNullable<TelegramUpdate['callback_query']>, isManager: boolean) {
  const chatId = callback.message?.chat?.id
  const messageId = callback.message?.message_id
  const data = callback.data || ''
  if (!chatId) return

  const parts = data.split(':')
  const screen = parts[1]
  const lang: Lang = parts[2] === 'my' ? 'my' : 'en'

  if (screen === 'home') {
    const view = buildHomeView(lang, isManager)
    await editOrSendRich(chatId, messageId, view.html, view.keyboard)
  } else if (screen === 'downloads') {
    const view = buildDownloadsView(lang)
    await editOrSendRich(chatId, messageId, view.html, view.keyboard)
  } else if (screen === 'docs') {
    const view = buildDocsView(lang)
    await editOrSendRich(chatId, messageId, view.html, view.keyboard)
  } else if (screen === 'share') {
    const view = buildShareView(lang)
    await editOrSendRich(chatId, messageId, view.html, view.keyboard)
  } else if (screen === 'feedback') {
    const view = buildFeedbackView(lang)
    await editOrSendRich(chatId, messageId, view.html, view.keyboard)
  } else if (screen === 'feed') {
    const offset = Math.max(0, Number(parts[3]) || 0)
    const view = await buildFeedView(lang, offset)
    await editOrSendRich(chatId, messageId, view.html, view.keyboard)
  } else if (screen === 'post' && parts[3]) {
    const view = await buildPostDetailView(lang, parts[3])
    await editOrSendRich(chatId, messageId, view.html, view.keyboard)
  } else if (screen === 'reply' && parts[3]) {
    const postId = parts[3]
    const html = lang === 'my'
      ? `💬 <b>ပို့စ်သို့ ပြန်ကြားရန်</b>\n━━━━━━━━━━━━━━━━━━\nအောက်ပါ စာသားကို ကူးယူပြီး သင့်ပြန်ကြားချက် ရေးကာ ပေးပို့ပါ:\n\n<code>/reply ${esc(postId)} | သင့်ပြန်ကြားချက်</code>`
      : `💬 <b>Reply to Story</b>\n━━━━━━━━━━━━━━━━━━\nTap to copy and send your reply:\n\n<code>/reply ${esc(postId)} | Your reply here</code>`
    await editOrSendRich(chatId, messageId, html, [
      [{ text: lang === 'my' ? '⬅️ ပို့စ်သို့ ပြန်သွားရန်' : '⬅️ Back to Story', callback_data: `ui:post:${lang}:${postId}` }],
    ])
  } else if (screen === 'report' && parts[3]) {
    const postId = parts[3]
    const html = lang === 'my'
      ? `🚨 <b>ပို့စ်ကို တိုင်ကြားရန်</b>\n━━━━━━━━━━━━━━━━━━\nအောက်ပါ စာသားကို ကူးယူပြီး အကြောင်းအရင်း ရေးကာ ပေးပို့ပါ:\n\n<code>/report ${esc(postId)} | တိုင်ကြားရသည့် အကြောင်းအရင်း</code>`
      : `🚨 <b>Report Story</b>\n━━━━━━━━━━━━━━━━━━\nTap to copy and send your report:\n\n<code>/report ${esc(postId)} | Reason for reporting</code>`
    await editOrSendRich(chatId, messageId, html, [
      [{ text: lang === 'my' ? '⬅️ ပို့စ်သို့ ပြန်သွားရန်' : '⬅️ Back to Story', callback_data: `ui:post:${lang}:${postId}` }],
    ])
  }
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

      // Stateless informational commands and UI screens remain available even while Appwrite is down.
      if (!update.callback_query && update.message && publicInfoCommands.has(messageCommand(update.message))) {
        await onMessage(update.message)
        return Response.json({ ok: true })
      }
      if (update.callback_query?.data && statelessUiPrefixes.some((prefix) => update.callback_query!.data!.startsWith(prefix))) {
        const callback = update.callback_query
        const isManager = String(callback.from?.id) === managerChatId() && String(callback.message?.chat?.id) === managerChatId()
        await handleUiCallback(callback, isManager)
        await botRequest('answerCallbackQuery', { callback_query_id: callback.id })
        return Response.json({ ok: true })
      }

      if (!await claimTelegramUpdate(update.update_id)) return Response.json({ ok: true })
      claimedUpdate = update.update_id
      if (update.callback_query) {
        const callback = update.callback_query
        const isManager = String(callback.from?.id) === managerChatId() && String(callback.message?.chat?.id) === managerChatId()
        if (callback.data?.startsWith('ui:')) {
          await handleUiCallback(callback, isManager)
          await botRequest('answerCallbackQuery', { callback_query_id: callback.id })
        } else {
          if (isManager && callback.data?.startsWith('hide:')) {
            const post = await setPostVisibility(callback.data.slice(5), 'hidden')
            await notifyManager(`Hidden post: ${post.title}`)
          } else if (isManager && callback.data?.startsWith('resolve:')) {
            await setReportStatus(callback.data.slice(8), 'resolved')
          }
          await botRequest('answerCallbackQuery', { callback_query_id: callback.id, text: isManager ? 'Done' : 'Not allowed' })
        }
      } else if (update.message) {
        try {
          await onMessage(update.message)
        } catch (error) {
          if (!(error instanceof CommunityError) || (error.status !== 400 && error.status !== 404 && error.status !== 409)) throw error
          if (update.message.chat?.id) {
            try { await sendPlain(update.message.chat.id, error.message) } catch { /* The update is handled. */ }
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
