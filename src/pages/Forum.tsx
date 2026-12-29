import { Flag, MessageSquare, MessageSquarePlus, Send } from 'lucide-react'
import { useCallback, useEffect, useState, type FormEvent } from 'react'

import { Button } from '../components/Button'
import { InfiniteSentinel } from '../components/InfiniteSentinel'
import { ForumSkeleton } from '../components/LoadingState'
import { Card, Container, PageHeader, Tag } from '../components/UI'
import { useLang } from '../lib/i18n'
import { useRealtimeSync } from '../lib/realtime'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { pageCopy, useSiteContent } from '../lib/siteContent'

type Category = 'all' | 'general' | 'linux' | 'windows' | 'help' | 'experience'
type Reply = { $id: string; $createdAt: string; author: string; body: string }
type Post = { $id: string; $createdAt: string; title: string; body: string; author: string; category: Exclude<Category, 'all'>; replies: Reply[] }

const categories: Category[] = ['all', 'experience', 'help', 'linux', 'windows', 'general']

function formatDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.valueOf()) ? '' : date.toLocaleDateString()
}

export function Forum() {
  const { t } = useLang()
  const copy = pageCopy(useSiteContent(), 'forum')
  useDocumentTitle(t('Community', 'အသိုင်းအဝိုင်း'))
  const [posts, setPosts] = useState<Post[]>([])
  const [totalPosts, setTotalPosts] = useState<number>(0)
  const [hasMore, setHasMore] = useState(false)
  const [nextOffset, setNextOffset] = useState(0)
  const [loadingMore, setLoadingMore] = useState(false)
  const [category, setCategory] = useState<Category>('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [composerOpen, setComposerOpen] = useState(false)
  const [author, setAuthor] = useState('')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [postCategory, setPostCategory] = useState<Exclude<Category, 'all'>>('experience')
  const [website, setWebsite] = useState('')
  const [replyId, setReplyId] = useState<string | null>(null)
  const [replyText, setReplyText] = useState('')
  const [reportId, setReportId] = useState<string | null>(null)
  const [reportReason, setReportReason] = useState('')

  const load = useCallback(async (offset = 0, append = false, activeCategory: Category = category) => {
    if (append) setLoadingMore(true)
    try {
      const params = new URLSearchParams({ limit: '15', offset: String(offset) })
      if (activeCategory !== 'all') params.set('category', activeCategory)
      const response = await fetch(`/api/community?${params.toString()}`, { cache: 'no-store' })
      if (!response.ok) throw new Error('Community is temporarily unavailable')
      const data = await response.json() as { posts?: Post[]; total?: number; hasMore?: boolean; nextOffset?: number }
      const incoming = Array.isArray(data.posts) ? data.posts : []
      setPosts((prev) => {
        if (!append) return incoming
        const seen = new Set(prev.map((p) => p.$id))
        return [...prev, ...incoming.filter((p) => !seen.has(p.$id))]
      })
      setTotalPosts(typeof data.total === 'number' ? data.total : incoming.length)
      setHasMore(Boolean(data.hasMore))
      setNextOffset(typeof data.nextOffset === 'number' ? data.nextOffset : offset + incoming.length)
      setError('')
    } catch {
      setError(t('Community is temporarily unavailable. Please try again later.', 'အသိုင်းအဝိုင်းကို ယာယီ အသုံးမပြုနိုင်ပါ။ နောက်မှ ပြန်ကြိုးစားပါ။'))
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }, [category, t])

  useEffect(() => {
    setLoading(true)
    void load(0, false, category)
  }, [category, load])

  const { connected: liveConnected } = useRealtimeSync(useCallback(() => {
    void load(0, false, category)
  }, [category, load]))

  async function submit(payload: Record<string, unknown>) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const response = await fetch('/api/community', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...payload, author: author.trim() || 'Guest', website }),
      })
      const data = await response.json() as { error?: string; notified?: boolean }
      if (!response.ok) throw new Error(data.error || 'Could not save your message')
      setNotice(payload.action === 'report'
        ? t('Report saved for moderator review.', 'တိုင်ကြားချက်ကို moderator အတွက် သိမ်းထားပါသည်။')
        : t('Your message is published.', 'သင့်စာကို ထုတ်ဝေပြီးပါပြီ။'))
      await load()
      return true
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Request failed')
      return false
    } finally {
      setBusy(false)
    }
  }

  async function createPost(event: FormEvent) {
    event.preventDefault()
    if (await submit({ action: 'post', title, body, category: postCategory })) {
      setTitle(''); setBody(''); setComposerOpen(false)
    }
  }

  const visible = category === 'all' ? posts : posts.filter((post) => post.category === category)

  return (
    <Container className="max-w-[980px]">
      <PageHeader title={copy.title || t('Community', 'အသိုင်းအဝိုင်း')} intro={copy.intro || t('Share a migration experience, ask for help, and report problems directly here.', 'ပြောင်းရွှေ့မှု အတွေ့အကြုံများ မျှဝေပါ၊ အကူအညီ တောင်းပါ၊ ပြဿနာများကို ဒီမှာ တိုင်ကြားပါ။')} />
      <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-ink/15 bg-card px-3 py-1.5 text-xs font-medium text-graphite">
        <span className="relative flex size-2 shrink-0" aria-hidden="true">
          <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${liveConnected ? 'bg-emerald-400' : 'bg-amber-400'}`} />
          <span className={`relative inline-flex size-2 rounded-full ${liveConnected ? 'bg-emerald-500' : 'bg-amber-400'}`} />
        </span>
        <span>{liveConnected ? t('Live sync active with DistroMigrator Panel', 'DistroMigrator Panel နှင့် တိုက်ရိုက် ချိတ်ဆက်ထားသည်') : t('Connecting to live feed…', 'တိုက်ရိုက် ချိတ်ဆက်နေသည်…')}</span>
      </div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter posts">
          {categories.map((item) => (
            <button key={item} type="button" onClick={() => setCategory(item)} aria-pressed={category === item}
              className={`rounded-full border px-3 py-1.5 text-sm font-semibold capitalize ${category === item ? 'border-ink bg-ink text-on-ink' : 'border-ink/20 bg-card text-ink hover:border-ink'}`}>
              {item}
            </button>
          ))}
        </div>
        <Button onClick={() => setComposerOpen((open) => !open)} disabled={busy}>
          <MessageSquarePlus className="size-4" aria-hidden="true" /> {t('Share an experience', 'အတွေ့အကြုံ မျှဝေရန်')}
        </Button>
      </div>

      {composerOpen && (
        <Card className="mb-6 p-5">
          <h2 className="font-display text-xl font-bold">{t('New post', 'ပို့စ်အသစ်')}</h2>
          <form onSubmit={(event) => { void createPost(event) }} className="mt-4 grid gap-3">
            <label className="grid gap-1 text-sm font-semibold">{t('Your name or nickname', 'သင့်အမည်')}<input className="rounded-xl border border-ink/25 bg-card p-3" maxLength={60} value={author} onChange={(event) => setAuthor(event.target.value)} placeholder="Guest" /></label>
            <label className="grid gap-1 text-sm font-semibold">{t('Title', 'ခေါင်းစဉ်')}<input className="rounded-xl border border-ink/25 bg-card p-3" minLength={4} maxLength={120} required value={title} onChange={(event) => setTitle(event.target.value)} /></label>
            <label className="grid gap-1 text-sm font-semibold">{t('Category', 'အမျိုးအစား')}<select className="rounded-xl border border-ink/25 bg-card p-3" value={postCategory} onChange={(event) => setPostCategory(event.target.value as Exclude<Category, 'all'>)}>{categories.filter((item) => item !== 'all').map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
            <label className="grid gap-1 text-sm font-semibold">{t('Your experience or question', 'အတွေ့အကြုံ သို့မဟုတ် မေးခွန်း')}<textarea className="min-h-32 rounded-xl border border-ink/25 bg-card p-3" minLength={10} maxLength={3000} required value={body} onChange={(event) => setBody(event.target.value)} /></label>
            <label className="sr-only" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} /></label>
            <p className="text-xs text-graphite">{t('Do not include passwords, backup files or private configuration in a post.', 'စကားဝှက်၊ backup ဖိုင် သို့မဟုတ် ကိုယ်ရေး configuration များကို ပို့စ်တွင် မထည့်ပါနှင့်။')}</p>
            <Button type="submit" disabled={busy}><Send className="size-4" aria-hidden="true" /> {busy ? t('Publishing…', 'တင်နေပါသည်…') : t('Publish post', 'ပို့စ်တင်ရန်')}</Button>
          </form>
        </Card>
      )}

      {error && <p className="mb-4 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
      {notice && <p className="mb-4 rounded-xl border border-green-300 bg-green-50 p-3 text-sm text-green-800" role="status">{notice}</p>}
      {loading ? <ForumSkeleton label={t('Loading community stories…', 'အသိုင်းအဝိုင်း ပို့စ်များကို ဖွင့်နေပါသည်…')} /> : visible.length === 0 ? (
        <Card className="p-8 text-center"><MessageSquare className="mx-auto size-8 text-accent" aria-hidden="true" /><p className="mt-3 text-graphite">{t('No posts in this category yet.', 'ဤအမျိုးအစားတွင် ပို့စ် မရှိသေးပါ။')}</p></Card>
      ) : (
        <div className="grid gap-4">
          {visible.map((post) => (
            <Card key={post.$id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-2"><div><Tag tone="paper">{post.category}</Tag><h2 className="mt-2 font-display text-xl font-bold">{post.title}</h2></div><span className="text-xs text-graphite">{formatDate(post.$createdAt)}</span></div>
              <p className="mt-2 text-sm text-graphite">{post.author} · ID: <code>{post.$id}</code></p>
              <p className="mt-4 whitespace-pre-wrap text-ink-2">{post.body}</p>
              {post.replies.length > 0 && <div className="mt-5 grid gap-2 border-t border-ink/10 pt-4">{post.replies.map((reply) => <div key={reply.$id} className="rounded-xl bg-paper-2 p-3"><p className="text-xs font-semibold text-graphite">{reply.author} · {formatDate(reply.$createdAt)}</p><p className="mt-1 whitespace-pre-wrap text-sm">{reply.body}</p></div>)}</div>}
              <div className="mt-5 flex flex-wrap gap-3 border-t border-ink/10 pt-4 text-sm font-semibold text-accent">
                <button type="button" onClick={() => { setReplyId(replyId === post.$id ? null : post.$id); setReportId(null) }} className="hover:underline">{t('Reply', 'ပြန်ကြားရန်')}</button>
                <button type="button" onClick={() => { setReportId(reportId === post.$id ? null : post.$id); setReplyId(null) }} className="inline-flex items-center gap-1 hover:underline"><Flag className="size-3.5" aria-hidden="true" />{t('Report', 'တိုင်ကြားရန်')}</button>
              </div>
              {replyId === post.$id && <form className="mt-3 grid gap-2" onSubmit={(event) => { event.preventDefault(); void submit({ action: 'reply', postId: post.$id, body: replyText }).then((ok) => { if (ok) { setReplyText(''); setReplyId(null) } }) }}><textarea className="min-h-20 rounded-xl border border-ink/25 bg-card p-3" minLength={2} maxLength={1500} required value={replyText} onChange={(event) => setReplyText(event.target.value)} /><Button type="submit" disabled={busy}>{t('Send reply', 'ပြန်စာပို့ရန်')}</Button></form>}
              {reportId === post.$id && <form className="mt-3 grid gap-2" onSubmit={(event) => { event.preventDefault(); void submit({ action: 'report', postId: post.$id, reason: reportReason }).then((ok) => { if (ok) { setReportReason(''); setReportId(null) } }) }}><textarea className="min-h-20 rounded-xl border border-ink/25 bg-card p-3" minLength={5} maxLength={500} required placeholder={t('Describe the problem', 'ပြဿနာကို ရေးပါ')} value={reportReason} onChange={(event) => setReportReason(event.target.value)} /><Button type="submit" disabled={busy}>{t('Send report', 'တိုင်ကြားချက် ပို့ရန်')}</Button></form>}
            </Card>
          ))}
          <InfiniteSentinel
            hasMore={hasMore}
            loading={loadingMore}
            onLoadMore={() => { void load(nextOffset, true, category) }}
            loadedCount={visible.length}
            totalCount={totalPosts}
            label={t('posts', 'ပို့စ်များ')}
          />
        </div>
      )}
    </Container>
  )
}
