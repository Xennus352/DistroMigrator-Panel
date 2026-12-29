import {
  CheckCircle2,
  Eye,
  EyeOff,
  Flag,
  MessageSquare,
  Pencil,
  Plus,
  RefreshCw,
  Reply,
  Rocket,
  Search,
  Send,
  Sliders,
  Trash2,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'

import { AdminContentPreview } from '../components/AdminContentPreview'
import { Button } from '../components/Button'
import { InfiniteSentinel } from '../components/InfiniteSentinel'
import { AdminSkeleton } from '../components/LoadingState'
import { Card, Container, PageHeader, Tag } from '../components/UI'
import { adminEmail, adminRequest, finishAdminLogin, getAdminAccount, sendAdminCode, signOutAdmin } from '../lib/adminAuth'
import { useRealtimeSync } from '../lib/realtime'
import { formatBytes, type Release } from '../lib/releases'
import type { ManagedContent } from '../lib/siteContent'
import { useDocumentTitle } from '../lib/useDocumentTitle'

type PostItem = {
  $id: string
  $createdAt?: string
  title: string
  body: string
  author: string
  category: 'general' | 'linux' | 'windows' | 'help' | 'experience'
  status: 'visible' | 'hidden'
  source?: string
}

type ReplyItem = {
  $id: string
  $createdAt?: string
  postId: string
  body: string
  author: string
  status: 'visible' | 'hidden'
  source?: string
}

type ReportItem = {
  $id: string
  $createdAt?: string
  postId: string
  reason: string
  reporter: string
  status?: 'open' | 'resolved' | 'hidden'
  source?: string
}

type AppControl = {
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

type Dashboard = {
  community: {
    posts: PostItem[]
    replies: ReplyItem[]
    reports: ReportItem[]
    totals?: { posts: number; replies: number; reports: number }
    hasMore?: { posts: boolean; replies: boolean; reports: boolean }
  }
  content: ManagedContent[]
  appControl?: AppControl
  latestRelease?: Release | null
  downloadStats?: {
    totalDownloads: number
    githubDownloads: number
    panelDownloads: number
    byPlatform: { windows: number; linux: number; macos: number }
  }
  serverTime?: string
}

const defaultControl: AppControl = {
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

const empty: Dashboard = {
  community: { posts: [], replies: [], reports: [] },
  content: [],
  appControl: defaultControl,
  latestRelease: null,
}

const pageSlugs = ['home', 'docs', 'downloads', 'forum', 'faq', 'compatibility', 'changelog', 'walkthrough', 'desktop']
const categories = ['general', 'linux', 'windows', 'help', 'experience'] as const
const fieldClass = 'w-full rounded-xl border border-ink/25 bg-card p-3 text-sm text-ink'
const smallFieldClass = 'w-full rounded-xl border border-ink/20 bg-paper p-2.5 text-sm text-ink'

function formatTime(value?: string) {
  if (!value) return ''
  const d = new Date(value)
  return Number.isNaN(d.valueOf()) ? '' : d.toLocaleString()
}

export function Admin() {
  useDocumentTitle('Panel management')
  const [account, setAccount] = useState<{ name: string } | null>(null)
  const [checking, setChecking] = useState(true)
  const [tokenId, setTokenId] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [loadingFeed, setLoadingFeed] = useState<{ posts: boolean; replies: boolean; reports: boolean }>({ posts: false, replies: false, reports: false })
  const [dashboard, setDashboard] = useState<Dashboard>(empty)
  const [tab, setTab] = useState<'apps' | 'community' | 'content'>('apps')

  // App control form state
  const [control, setControl] = useState<AppControl>(defaultControl)

  // Community filters & CRUD state
  const [communityView, setCommunityView] = useState<'all' | 'posts' | 'replies' | 'reports'>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'visible' | 'hidden' | 'open' | 'resolved'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [newPostOpen, setNewPostOpen] = useState(false)
  const [newPostTitle, setNewPostTitle] = useState('')
  const [newPostBody, setNewPostBody] = useState('')
  const [newPostAuthor, setNewPostAuthor] = useState('DistroMigrator Admin')
  const [newPostCategory, setNewPostCategory] = useState<PostItem['category']>('general')

  // Inline edit & reply states for Community
  const [editingPostId, setEditingPostId] = useState<string | null>(null)
  const [editPostDraft, setEditPostDraft] = useState({ title: '', body: '', author: '', category: 'general' as PostItem['category'], status: 'visible' as 'visible' | 'hidden' })
  const [replyingPostId, setReplyingPostId] = useState<string | null>(null)
  const [replyPostBody, setReplyPostBody] = useState('')

  const [editingReplyId, setEditingReplyId] = useState<string | null>(null)
  const [editReplyDraft, setEditReplyDraft] = useState({ body: '', author: '', status: 'visible' as 'visible' | 'hidden' })

  const [editingReportId, setEditingReportId] = useState<string | null>(null)
  const [editReportDraft, setEditReportDraft] = useState({ reason: '', reporter: '', status: 'open' as 'open' | 'resolved' | 'hidden' })
  const [replyingReportId, setReplyingReportId] = useState<string | null>(null)
  const [replyReportBody, setReplyReportBody] = useState('')
  const [replyReportResolve, setReplyReportResolve] = useState(true)

  // Content editor state
  const [kind, setKind] = useState<'page' | 'guide' | 'download'>('page')
  const [slug, setSlug] = useState('desktop')
  const [status, setStatus] = useState<'draft' | 'published'>('published')
  const [title, setTitle] = useState('')
  const [intro, setIntro] = useState('')
  const [body, setBody] = useState('')
  const [platform, setPlatform] = useState('linux')
  const [architecture, setArchitecture] = useState('x64')
  const [format, setFormat] = useState('deb')
  const [filename, setFilename] = useState('')
  const [url, setUrl] = useState('')
  const [sha256, setSha256] = useState('')
  const [sizeBytes, setSizeBytes] = useState('')

  const load = useCallback(async (syncControlForm = false) => {
    const data = await adminRequest('GET') as Dashboard
    setDashboard(data)
    if (syncControlForm && data.appControl) {
      setControl({ ...defaultControl, ...data.appControl })
    }
  }, [])

  const loadMoreFeed = useCallback(async (feed: 'posts' | 'replies' | 'reports') => {
    if (loadingFeed[feed]) return
    const currentRows = dashboard.community[feed]
    setLoadingFeed((prev) => ({ ...prev, [feed]: true }))
    try {
      const page = await adminRequest('GET', undefined, `?feed=${feed}&offset=${currentRows.length}&limit=25`) as {
        rows?: Array<{ $id: string }>
        total?: number
        hasMore?: boolean
      }
      const incoming = Array.isArray(page.rows) ? page.rows : []
      setDashboard((prev) => {
        const existing = prev.community[feed]
        const seen = new Set(existing.map((row) => row.$id))
        const merged = [...existing, ...incoming.filter((row) => !seen.has(row.$id))]
        return {
          ...prev,
          community: {
            ...prev.community,
            [feed]: merged,
            totals: {
              posts: prev.community.totals?.posts ?? prev.community.posts.length,
              replies: prev.community.totals?.replies ?? prev.community.replies.length,
              reports: prev.community.totals?.reports ?? prev.community.reports.length,
              [feed]: typeof page.total === 'number' ? page.total : merged.length,
            },
            hasMore: {
              posts: prev.community.hasMore?.posts ?? false,
              replies: prev.community.hasMore?.replies ?? false,
              reports: prev.community.hasMore?.reports ?? false,
              [feed]: Boolean(page.hasMore),
            },
          },
        }
      })
    } catch { /* Keep existing loaded rows. */ }
    finally {
      setLoadingFeed((prev) => ({ ...prev, [feed]: false }))
    }
  }, [dashboard.community, loadingFeed])

  useEffect(() => {
    void getAdminAccount().then(async (value) => {
      setAccount(value)
      try { await load(true) }
      catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not load management data') }
    }).catch(() => undefined).finally(() => setChecking(false))
  }, [load])

  const { connected: liveConnected, lastSync } = useRealtimeSync(useCallback(() => {
    if (account) void load(false).catch(() => undefined)
  }, [account, load]))

  async function run(action: () => Promise<void>, message: string) {
    setBusy(true); setError(''); setNotice('')
    try { await action(); setNotice(message) }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Request failed') }
    finally { setBusy(false) }
  }

  function editContent(item: ManagedContent) {
    if (item.kind === 'app') {
      setTab('apps')
      return
    }
    setTab('content')
    setKind(item.kind)
    setSlug(item.slug)
    setStatus(item.status)
    setTitle(String(item.data.title || ''))
    setIntro(String(item.data.intro || ''))
    setBody(String(item.data.body || ''))
    setPlatform(String(item.data.platform || 'linux'))
    setArchitecture(String(item.data.architecture || 'x64'))
    setFormat(String(item.data.format || 'deb'))
    setFilename(String(item.data.filename || ''))
    setUrl(String(item.data.url || ''))
    setSha256(String(item.data.sha256 || ''))
    setSizeBytes(String(item.data.sizeBytes || ''))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function resetContent() {
    setSlug(kind === 'page' ? 'home' : '')
    setStatus('draft')
    setTitle('')
    setIntro('')
    setBody('')
    setFilename('')
    setUrl('')
    setSha256('')
    setSizeBytes('')
  }

  async function saveContentForm(event: FormEvent) {
    event.preventDefault()
    const data = kind === 'page'
      ? { title, intro }
      : kind === 'guide'
        ? { title, body }
        : { title, platform, architecture, format, filename, url, sha256, sizeBytes: Number(sizeBytes) }
    await run(async () => {
      await adminRequest('POST', { action: 'saveContent', kind, slug, status, data })
      await load()
    }, 'Content saved and synced in real time.')
  }

  async function toggleContentStatus(item: ManagedContent) {
    if (item.kind === 'app') return
    const nextStatus = item.status === 'published' ? 'draft' : 'published'
    await run(async () => {
      await adminRequest('POST', {
        action: 'saveContent',
        kind: item.kind,
        slug: item.slug,
        status: nextStatus,
        data: item.data,
      })
      await load()
    }, `Marked "${item.slug}" as ${nextStatus}.`)
  }

  async function saveControlForm(event: FormEvent) {
    event.preventDefault()
    await run(async () => {
      await adminRequest('POST', { action: 'saveAppControl', data: control })
      await load(true)
    }, 'Desktop app settings saved and broadcast live to connected apps.')
  }

  async function syncLatestGitHubRelease() {
    await run(async () => {
      await adminRequest('POST', { action: 'syncRelease' })
      await load(true)
    }, 'Synced latest GitHub production release to DistroMigratorPanel.')
  }

  const postTitleById = useMemo(() => {
    const map = new Map<string, string>()
    for (const post of dashboard.community.posts) map.set(post.$id, post.title)
    return map
  }, [dashboard.community.posts])

  const query = searchQuery.trim().toLowerCase()
  const filteredPosts = useMemo(() => dashboard.community.posts.filter((item) => {
    if (statusFilter === 'visible' && item.status !== 'visible') return false
    if (statusFilter === 'hidden' && item.status !== 'hidden') return false
    if (!query) return true
    return `${item.title} ${item.body} ${item.author} ${item.category} ${item.$id}`.toLowerCase().includes(query)
  }), [dashboard.community.posts, statusFilter, query])

  const filteredReplies = useMemo(() => dashboard.community.replies.filter((item) => {
    if (statusFilter === 'visible' && item.status !== 'visible') return false
    if (statusFilter === 'hidden' && item.status !== 'hidden') return false
    if (!query) return true
    return `${item.body} ${item.author} ${item.postId} ${item.$id}`.toLowerCase().includes(query)
  }), [dashboard.community.replies, statusFilter, query])

  const filteredReports = useMemo(() => dashboard.community.reports.filter((item) => {
    const st = item.status || 'open'
    if (statusFilter === 'open' && st !== 'open') return false
    if (statusFilter === 'resolved' && st !== 'resolved') return false
    if (statusFilter === 'hidden' && st !== 'hidden') return false
    if (statusFilter === 'visible' && st === 'hidden') return false
    if (!query) return true
    return `${item.reason} ${item.reporter} ${item.postId} ${item.$id}`.toLowerCase().includes(query)
  }), [dashboard.community.reports, statusFilter, query])

  const editableContent = useMemo(() => dashboard.content.filter((item) => item.kind !== 'app'), [dashboard.content])
  const managedDownloadCount = useMemo(() => dashboard.content.filter((item) => item.kind === 'download' && item.status === 'published').length, [dashboard.content])

  if (checking) return <Container className="max-w-[1120px]"><AdminSkeleton label="Verifying administrator session…" /></Container>
  if (!account) return (
    <Container className="max-w-[600px]">
      <PageHeader title="Panel management" intro="Sign in with the administrator email to control DistroMigrator apps, community moderation, and live site content." />
      <Card className="p-6">
        <p className="text-sm text-graphite">Administrator: {adminEmail}</p>
        {!tokenId ? (
          <Button className="mt-5" disabled={busy} onClick={() => { void run(async () => { setTokenId(await sendAdminCode()) }, 'A one-time code was sent to the administrator email.') }}>Send sign in code</Button>
        ) : (
          <form className="mt-5 grid gap-4" onSubmit={(event) => { event.preventDefault(); void run(async () => { const value = await finishAdminLogin(tokenId, code); setAccount(value); await load(true) }, 'Signed in.') }}>
            <label className="grid gap-1 text-sm font-semibold">Six digit email code<input className={fieldClass} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" required value={code} onChange={(event) => setCode(event.target.value)} /></label>
            <div className="flex flex-wrap gap-3"><Button type="submit" disabled={busy}>Sign in</Button><button type="button" className="text-sm font-semibold text-accent hover:underline" onClick={() => setTokenId('')}>Request a new code</button></div>
          </form>
        )}
        {error && <p className="mt-4 text-sm text-red-700" role="alert">{error}</p>}
        {notice && <p className="mt-4 text-sm text-green-700" role="status">{notice}</p>}
      </Card>
    </Container>
  )

  return (
    <Container className="max-w-[1240px]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader
          title="Panel management"
          intro={`Signed in as ${account.name}. Control desktop apps, moderate community posts/replies/reports, and preview live user content in real time.`}
        />
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-card px-3 py-1.5 text-xs font-semibold">
            <span className={`size-2 rounded-full ${liveConnected ? 'bg-emerald-500' : 'bg-amber-400'}`} />
            {liveConnected ? 'Realtime connected' : 'Syncing…'}
            {lastSync && <span className="font-mono text-[0.68rem] text-graphite">· {new Date(lastSync).toLocaleTimeString()}</span>}
          </span>
          <button
            type="button"
            disabled={busy}
            onClick={() => { void run(async () => { await load(true) }, 'Refreshed live data.') }}
            className="inline-flex items-center gap-1.5 rounded-full border border-ink/20 bg-card px-3 py-1.5 text-xs font-semibold hover:border-ink"
          >
            <RefreshCw className="size-3.5" aria-hidden="true" /> Refresh
          </button>
          <button
            type="button"
            className="text-sm font-semibold text-accent hover:underline"
            onClick={() => { void run(async () => { await signOutAdmin(); setAccount(null); setDashboard(empty) }, 'Signed out.') }}
          >
            Sign out
          </button>
        </div>
      </div>

      {/* Primary tabs */}
      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Management sections">
        {([
          { id: 'apps', label: 'Apps & Releases', icon: Rocket },
          { id: 'community', label: `Community (${dashboard.community.posts.length + dashboard.community.replies.length + dashboard.community.reports.length})`, icon: MessageSquare },
          { id: 'content', label: `Content & Live Preview (${editableContent.length})`, icon: Sliders },
        ] as const).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${tab === id ? 'bg-ink text-on-ink' : 'border border-ink/20 bg-card hover:border-ink/50'}`}
          >
            <Icon className="size-4" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {error && <p className="mb-4 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
      {notice && <p className="mb-4 rounded-xl border border-green-300 bg-green-50 p-3 text-sm text-green-800" role="status">{notice}</p>}

      {/* TAB 1: APPS & RELEASES */}
      {tab === 'apps' && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)]">
          <Card className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-bold">Desktop App Remote Control</h2>
                <p className="mt-1 text-sm text-graphite">Changes push immediately to all connected DistroMigrator desktop apps via realtime sync.</p>
              </div>
              <Tag tone="ok">Live Bridge</Tag>
            </div>

            <form className="mt-5 grid gap-4" onSubmit={(event) => { void saveControlForm(event) }}>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1 text-sm font-semibold">
                  Minimum supported version
                  <input className={fieldClass} pattern="\d+\.\d+\.\d+" required value={control.minSupportedVersion} onChange={(e) => setControl({ ...control, minSupportedVersion: e.target.value })} />
                </label>
                <label className="grid gap-1 text-sm font-semibold">
                  Recommended latest version
                  <input className={fieldClass} pattern="\d+\.\d+\.\d+" required value={control.recommendedVersion} onChange={(e) => setControl({ ...control, recommendedVersion: e.target.value })} />
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1 text-sm font-semibold">
                  Update channel
                  <select className={fieldClass} value={control.updateChannel} onChange={(e) => setControl({ ...control, updateChannel: e.target.value as AppControl['updateChannel'] })}>
                    <option value="stable">Stable</option>
                    <option value="development">Development</option>
                  </select>
                </label>
                <label className="grid gap-1 text-sm font-semibold">
                  Announcement tone
                  <select className={fieldClass} value={control.announcementTone} onChange={(e) => setControl({ ...control, announcementTone: e.target.value as AppControl['announcementTone'] })}>
                    <option value="info">Info (Blue)</option>
                    <option value="success">Success (Green)</option>
                    <option value="warn">Warning (Amber)</option>
                  </select>
                </label>
              </div>

              <label className="grid gap-1 text-sm font-semibold">
                Live in-app announcement title (optional)
                <input className={fieldClass} maxLength={160} placeholder="e.g. v0.3.0 is out with macOS & live sync!" value={control.announcementTitle} onChange={(e) => setControl({ ...control, announcementTitle: e.target.value })} />
              </label>

              <label className="grid gap-1 text-sm font-semibold">
                Live in-app announcement message
                <textarea className={fieldClass} rows={2} maxLength={500} placeholder="Displayed at the top of DistroMigrator desktop app in real time." value={control.announcementBody} onChange={(e) => setControl({ ...control, announcementBody: e.target.value })} />
              </label>

              <div className="grid gap-2.5 rounded-xl border border-ink/12 bg-paper p-4 sm:grid-cols-2">
                {[
                  { key: 'autoUpdateEnabled', label: 'Enable signed auto-updates' },
                  { key: 'forceUpdate', label: 'Prompt force update below min version' },
                  { key: 'maintenanceMode', label: 'Maintenance mode banner' },
                  { key: 'communityEnabled', label: 'Community enabled in app' },
                  { key: 'reportsEnabled', label: 'In-app issue reporting enabled' },
                  { key: 'downloadsEnabled', label: 'Public downloads enabled' },
                ].map(({ key, label }) => (
                  <label key={key} className="flex cursor-pointer items-center gap-2.5 text-sm font-medium">
                    <input
                      type="checkbox"
                      className="size-4 accent-ink"
                      checked={Boolean(control[key as keyof AppControl])}
                      onChange={(e) => setControl({ ...control, [key]: e.target.checked })}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>

              {control.maintenanceMode && (
                <label className="grid gap-1 text-sm font-semibold">
                  Maintenance banner message
                  <textarea className={fieldClass} rows={2} maxLength={500} value={control.maintenanceMessage} onChange={(e) => setControl({ ...control, maintenanceMessage: e.target.value })} />
                </label>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <Button type="submit" disabled={busy}>Save & broadcast to apps</Button>
                {control.updatedAt && <span className="text-xs text-graphite">Last updated: {formatTime(control.updatedAt)}</span>}
              </div>
            </form>
          </Card>

          {/* Production release sync card */}
          <div className="flex flex-col gap-6">
            <Card className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold">Production Release Sync</h2>
                  <p className="mt-1 text-sm text-graphite">
                    Automatically updated when GitHub Actions finishes a multi-platform release, or sync manually anytime.
                  </p>
                </div>
                <Button size="sm" disabled={busy} onClick={() => { void syncLatestGitHubRelease() }}>
                  <RefreshCw className="size-3.5" aria-hidden="true" /> Sync GitHub release
                </Button>
              </div>

              {dashboard.latestRelease ? (
                <div className="mt-5 grid gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-2xl font-bold">v{dashboard.latestRelease.version}</span>
                    <Tag tone="ok">{dashboard.latestRelease.channel}</Tag>
                    {dashboard.latestRelease.publishedAt && <span className="font-mono text-xs text-graphite">{dashboard.latestRelease.publishedAt}</span>}
                  </div>
                  <div className="grid gap-2">
                    {dashboard.latestRelease.artifacts.map((artifact) => (
                      <div key={artifact.id} className="flex items-center justify-between gap-2 rounded-xl border border-ink/12 bg-paper px-3 py-2 text-xs">
                        <div className="min-w-0">
                          <p className="font-semibold capitalize">{artifact.platform} · {artifact.format.toUpperCase()} ({artifact.architecture})</p>
                          <p className="truncate font-mono text-[0.7rem] text-graphite">{artifact.filename}</p>
                        </div>
                        <span className="shrink-0 font-mono text-graphite">{formatBytes(artifact.sizeBytes)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="mt-4 rounded-xl border border-dashed border-ink/20 p-4 text-sm text-graphite">
                  No published GitHub release with checksums detected yet. Push a tag or run the release workflow to populate all platforms.
                </p>
              )}
            </Card>

            <Card className="p-5">
              <h3 className="font-display text-base font-bold">Connected Ecosystem Overview</h3>
              <div className="mt-3 grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
                <div className="rounded-xl border border-accent/25 bg-accent-soft/40 p-3">
                  <p className="font-display text-2xl font-bold text-accent">{(dashboard.downloadStats?.totalDownloads ?? 0).toLocaleString()}</p>
                  <p className="text-xs font-semibold text-graphite">Total Downloads</p>
                </div>
                <div className="rounded-xl border border-ink/10 bg-paper p-3">
                  <p className="font-display text-2xl font-bold">{dashboard.community.totals?.posts ?? dashboard.community.posts.length}</p>
                  <p className="text-xs text-graphite">Posts</p>
                </div>
                <div className="rounded-xl border border-ink/10 bg-paper p-3">
                  <p className="font-display text-2xl font-bold">{dashboard.community.totals?.replies ?? dashboard.community.replies.length}</p>
                  <p className="text-xs text-graphite">Replies</p>
                </div>
                <div className="rounded-xl border border-ink/10 bg-paper p-3">
                  <p className="font-display text-2xl font-bold">{dashboard.community.reports.filter((r) => (r.status || 'open') === 'open').length}</p>
                  <p className="text-xs text-graphite">Open Reports</p>
                </div>
              </div>
              {dashboard.downloadStats && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ink/10 bg-paper px-3 py-2 text-xs text-graphite">
                  <span>Windows: <strong className="text-ink">{dashboard.downloadStats.byPlatform.windows.toLocaleString()}</strong></span>
                  <span>Linux: <strong className="text-ink">{dashboard.downloadStats.byPlatform.linux.toLocaleString()}</strong></span>
                  <span>macOS: <strong className="text-ink">{dashboard.downloadStats.byPlatform.macos.toLocaleString()}</strong></span>
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      {/* TAB 2: COMMUNITY FULL CRUD + HIDE/SHOW + REPORT REPLIES */}
      {tab === 'community' && (
        <div className="grid gap-6">
          {/* Toolbar */}
          <Card className="p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {(['all', 'posts', 'replies', 'reports'] as const).map((view) => (
                  <button
                    key={view}
                    type="button"
                    onClick={() => setCommunityView(view)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize ${communityView === view ? 'bg-ink text-on-ink' : 'border border-ink/20 bg-paper'}`}
                  >
                    {view}
                  </button>
                ))}
                <select
                  aria-label="Filter by status"
                  className="rounded-full border border-ink/20 bg-paper px-3 py-1.5 text-xs font-semibold"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                >
                  <option value="all">All statuses</option>
                  <option value="visible">Visible</option>
                  <option value="hidden">Hidden</option>
                  <option value="open">Open reports</option>
                  <option value="resolved">Resolved reports</option>
                </select>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-graphite" aria-hidden="true" />
                  <input
                    className="rounded-full border border-ink/20 bg-paper py-1.5 pl-8 pr-3 text-xs"
                    placeholder="Search posts, replies, reports…"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Button size="sm" onClick={() => setNewPostOpen((v) => !v)}>
                  <Plus className="size-3.5" aria-hidden="true" /> New official post
                </Button>
              </div>
            </div>

            {newPostOpen && (
              <form
                className="mt-4 grid gap-3 border-t border-ink/10 pt-4"
                onSubmit={(event) => {
                  event.preventDefault()
                  void run(async () => {
                    await adminRequest('POST', {
                      action: 'createPost',
                      title: newPostTitle,
                      body: newPostBody,
                      author: newPostAuthor,
                      category: newPostCategory,
                      status: 'visible',
                    })
                    setNewPostTitle('')
                    setNewPostBody('')
                    setNewPostOpen(false)
                    await load()
                  }, 'Official community post created.')
                }}
              >
                <div className="grid gap-3 sm:grid-cols-3">
                  <input className={smallFieldClass} required minLength={4} maxLength={120} placeholder="Post title" value={newPostTitle} onChange={(e) => setNewPostTitle(e.target.value)} />
                  <input className={smallFieldClass} maxLength={60} placeholder="Author name" value={newPostAuthor} onChange={(e) => setNewPostAuthor(e.target.value)} />
                  <select className={smallFieldClass} value={newPostCategory} onChange={(e) => setNewPostCategory(e.target.value as PostItem['category'])}>
                    {categories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
                <textarea className={smallFieldClass} rows={3} required minLength={10} maxLength={3000} placeholder="Write announcement or community post…" value={newPostBody} onChange={(e) => setNewPostBody(e.target.value)} />
                <div className="flex gap-2">
                  <Button type="submit" size="sm" disabled={busy}><Send className="size-3.5" aria-hidden="true" /> Publish post</Button>
                  <button type="button" className="text-xs font-semibold text-graphite hover:underline" onClick={() => setNewPostOpen(false)}>Cancel</button>
                </div>
              </form>
            )}
          </Card>

          {/* REPORTS SECTION */}
          {(communityView === 'all' || communityView === 'reports') && (
            <section>
              <div className="flex items-center gap-2">
                <Flag className="size-4 text-accent" aria-hidden="true" />
                <h2 className="font-display text-xl font-bold">Reports ({filteredReports.length})</h2>
              </div>
              <div className="mt-3 grid gap-3">
                {filteredReports.length === 0 ? (
                  <Card className="p-5 text-sm text-graphite">No reports match the current filter.</Card>
                ) : filteredReports.map((item) => {
                  const reportStatus = item.status || 'open'
                  const isEditing = editingReportId === item.$id
                  const isReplying = replyingReportId === item.$id
                  return (
                    <Card key={item.$id} className="p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Tag tone={reportStatus === 'resolved' ? 'ok' : reportStatus === 'hidden' ? 'paper' : 'warn'}>
                              {reportStatus}
                            </Tag>
                            {item.source && <Tag tone="paper">{item.source}</Tag>}
                            <span className="text-xs text-graphite">
                              By <strong>{item.reporter}</strong> · Post: <strong>{postTitleById.get(item.postId) || item.postId}</strong>
                            </span>
                            {item.$createdAt && <span className="text-xs text-graphite">· {formatTime(item.$createdAt)}</span>}
                          </div>
                          {!isEditing ? (
                            <p className="mt-2 whitespace-pre-wrap text-sm">{item.reason}</p>
                          ) : (
                            <form
                              className="mt-3 grid gap-2"
                              onSubmit={(e) => {
                                e.preventDefault()
                                void run(async () => {
                                  await adminRequest('POST', { action: 'updateReport', id: item.$id, ...editReportDraft })
                                  setEditingReportId(null)
                                  await load()
                                }, 'Report updated.')
                              }}
                            >
                              <div className="grid gap-2 sm:grid-cols-2">
                                <input className={smallFieldClass} value={editReportDraft.reporter} onChange={(e) => setEditReportDraft({ ...editReportDraft, reporter: e.target.value })} placeholder="Reporter" />
                                <select className={smallFieldClass} value={editReportDraft.status} onChange={(e) => setEditReportDraft({ ...editReportDraft, status: e.target.value as 'open' | 'resolved' | 'hidden' })}>
                                  <option value="open">Open</option>
                                  <option value="resolved">Resolved</option>
                                  <option value="hidden">Hidden</option>
                                </select>
                              </div>
                              <textarea className={smallFieldClass} rows={2} required minLength={5} value={editReportDraft.reason} onChange={(e) => setEditReportDraft({ ...editReportDraft, reason: e.target.value })} />
                              <div className="flex gap-2">
                                <Button type="submit" size="sm" disabled={busy}>Save report</Button>
                                <button type="button" className="text-xs font-semibold text-graphite hover:underline" onClick={() => setEditingReportId(null)}>Cancel</button>
                              </div>
                            </form>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <Button
                            size="sm"
                            disabled={busy}
                            onClick={() => {
                              setReplyingReportId(isReplying ? null : item.$id)
                              setReplyReportBody('')
                            }}
                          >
                            <Reply className="size-3.5" aria-hidden="true" /> Reply
                          </Button>
                          <Button
                            size="sm"
                            disabled={busy}
                            onClick={() => {
                              void run(async () => {
                                await adminRequest('POST', { action: 'reportStatus', id: item.$id, status: reportStatus === 'hidden' ? 'open' : 'hidden' })
                                await load()
                              }, reportStatus === 'hidden' ? 'Report shown.' : 'Report hidden.')
                            }}
                          >
                            {reportStatus === 'hidden' ? <><Eye className="size-3.5" aria-hidden="true" /> Show</> : <><EyeOff className="size-3.5" aria-hidden="true" /> Hide</>}
                          </Button>
                          <Button
                            size="sm"
                            disabled={busy}
                            onClick={() => {
                              void run(async () => {
                                await adminRequest('POST', { action: 'reportStatus', id: item.$id, status: reportStatus === 'resolved' ? 'open' : 'resolved' })
                                await load()
                              }, reportStatus === 'resolved' ? 'Report reopened.' : 'Report resolved.')
                            }}
                          >
                            <CheckCircle2 className="size-3.5" aria-hidden="true" /> {reportStatus === 'resolved' ? 'Reopen' : 'Resolve'}
                          </Button>
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 rounded-full border border-ink/20 px-2.5 py-1.5 text-xs font-semibold hover:border-ink"
                            onClick={() => {
                              setEditingReportId(isEditing ? null : item.$id)
                              setEditReportDraft({ reason: item.reason, reporter: item.reporter, status: reportStatus })
                            }}
                          >
                            <Pencil className="size-3" aria-hidden="true" /> Edit
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            className="inline-flex items-center gap-1 rounded-full border border-red-300 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                            onClick={() => {
                              if (window.confirm('Permanently delete this report?')) {
                                void run(async () => {
                                  await adminRequest('POST', { action: 'deleteReport', id: item.$id })
                                  await load()
                                }, 'Report deleted.')
                              }
                            }}
                          >
                            <Trash2 className="size-3" aria-hidden="true" /> Delete
                          </button>
                        </div>
                      </div>

                      {isReplying && (
                        <form
                          className="mt-3 grid gap-2 rounded-xl border border-ink/12 bg-paper p-3"
                          onSubmit={(e) => {
                            e.preventDefault()
                            void run(async () => {
                              await adminRequest('POST', {
                                action: 'replyToReport',
                                id: item.$id,
                                body: replyReportBody,
                                author: `${account.name} (Admin)`,
                                resolve: replyReportResolve,
                              })
                              setReplyingReportId(null)
                              setReplyReportBody('')
                              await load()
                            }, replyReportResolve ? 'Replied to reported post and resolved report.' : 'Replied to reported post.')
                          }}
                        >
                          <p className="text-xs font-semibold text-graphite">Official admin reply (posted on linked thread)</p>
                          <textarea className={smallFieldClass} rows={2} required minLength={2} maxLength={1500} placeholder="Write an official moderator response…" value={replyReportBody} onChange={(e) => setReplyReportBody(e.target.value)} />
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <label className="flex items-center gap-2 text-xs font-medium">
                              <input type="checkbox" checked={replyReportResolve} onChange={(e) => setReplyReportResolve(e.target.checked)} />
                              Mark report as resolved after replying
                            </label>
                            <div className="flex gap-2">
                              <Button type="submit" size="sm" disabled={busy}><Send className="size-3.5" aria-hidden="true" /> Send reply</Button>
                              <button type="button" className="text-xs font-semibold text-graphite hover:underline" onClick={() => setReplyingReportId(null)}>Cancel</button>
                            </div>
                          </div>
                        </form>
                      )}
                    </Card>
                  )
                })}
                <InfiniteSentinel
                  hasMore={Boolean(dashboard.community.hasMore?.reports)}
                  loading={loadingFeed.reports}
                  onLoadMore={() => { void loadMoreFeed('reports') }}
                  loadedCount={dashboard.community.reports.length}
                  totalCount={dashboard.community.totals?.reports}
                  label="reports"
                />
              </div>
            </section>
          )}

          {/* POSTS SECTION */}
          {(communityView === 'all' || communityView === 'posts') && (
            <section>
              <h2 className="font-display text-xl font-bold">Posts ({filteredPosts.length})</h2>
              <div className="mt-3 grid gap-3">
                {filteredPosts.length === 0 ? (
                  <Card className="p-5 text-sm text-graphite">No posts match the current filter.</Card>
                ) : filteredPosts.map((item) => {
                  const isEditing = editingPostId === item.$id
                  const isReplying = replyingPostId === item.$id
                  return (
                    <Card key={item.$id} className="p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Tag tone={item.status === 'visible' ? 'ok' : 'paper'}>{item.status}</Tag>
                            <Tag tone="paper">{item.category}</Tag>
                            {item.source && <Tag tone="paper">{item.source}</Tag>}
                            <span className="text-xs text-graphite">{item.author} · {formatTime(item.$createdAt)}</span>
                          </div>
                          {!isEditing ? (
                            <>
                              <h3 className="mt-2 font-bold">{item.title}</h3>
                              <p className="mt-1.5 whitespace-pre-wrap text-sm text-ink-2">{item.body}</p>
                            </>
                          ) : (
                            <form
                              className="mt-3 grid gap-2"
                              onSubmit={(e) => {
                                e.preventDefault()
                                void run(async () => {
                                  await adminRequest('POST', { action: 'updatePost', id: item.$id, ...editPostDraft })
                                  setEditingPostId(null)
                                  await load()
                                }, 'Post updated.')
                              }}
                            >
                              <div className="grid gap-2 sm:grid-cols-3">
                                <input className={smallFieldClass} required minLength={4} value={editPostDraft.title} onChange={(e) => setEditPostDraft({ ...editPostDraft, title: e.target.value })} />
                                <input className={smallFieldClass} value={editPostDraft.author} onChange={(e) => setEditPostDraft({ ...editPostDraft, author: e.target.value })} />
                                <select className={smallFieldClass} value={editPostDraft.category} onChange={(e) => setEditPostDraft({ ...editPostDraft, category: e.target.value as PostItem['category'] })}>
                                  {categories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                                </select>
                              </div>
                              <textarea className={smallFieldClass} rows={3} required minLength={10} value={editPostDraft.body} onChange={(e) => setEditPostDraft({ ...editPostDraft, body: e.target.value })} />
                              <div className="flex gap-2">
                                <Button type="submit" size="sm" disabled={busy}>Save post</Button>
                                <button type="button" className="text-xs font-semibold text-graphite hover:underline" onClick={() => setEditingPostId(null)}>Cancel</button>
                              </div>
                            </form>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Button size="sm" disabled={busy} onClick={() => { setReplyingPostId(isReplying ? null : item.$id); setReplyPostBody('') }}>
                            <Reply className="size-3.5" aria-hidden="true" /> Reply
                          </Button>
                          <Button
                            size="sm"
                            disabled={busy}
                            onClick={() => {
                              void run(async () => {
                                await adminRequest('POST', { action: 'postVisibility', id: item.$id, status: item.status === 'visible' ? 'hidden' : 'visible' })
                                await load()
                              }, item.status === 'visible' ? 'Post hidden.' : 'Post shown.')
                            }}
                          >
                            {item.status === 'visible' ? <><EyeOff className="size-3.5" aria-hidden="true" /> Hide</> : <><Eye className="size-3.5" aria-hidden="true" /> Show</>}
                          </Button>
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 rounded-full border border-ink/20 px-2.5 py-1.5 text-xs font-semibold hover:border-ink"
                            onClick={() => {
                              setEditingPostId(isEditing ? null : item.$id)
                              setEditPostDraft({ title: item.title, body: item.body, author: item.author, category: item.category, status: item.status })
                            }}
                          >
                            <Pencil className="size-3" aria-hidden="true" /> Edit
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            className="inline-flex items-center gap-1 rounded-full border border-red-300 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                            onClick={() => {
                              if (window.confirm(`Permanently delete post "${item.title}"?`)) {
                                void run(async () => {
                                  await adminRequest('POST', { action: 'deletePost', id: item.$id })
                                  await load()
                                }, 'Post deleted.')
                              }
                            }}
                          >
                            <Trash2 className="size-3" aria-hidden="true" /> Delete
                          </button>
                        </div>
                      </div>

                      {isReplying && (
                        <form
                          className="mt-3 grid gap-2 rounded-xl border border-ink/12 bg-paper p-3"
                          onSubmit={(e) => {
                            e.preventDefault()
                            void run(async () => {
                              await adminRequest('POST', {
                                action: 'createReply',
                                postId: item.$id,
                                body: replyPostBody,
                                author: `${account.name} (Admin)`,
                                status: 'visible',
                              })
                              setReplyingPostId(null)
                              setReplyPostBody('')
                              await load()
                            }, 'Admin reply published.')
                          }}
                        >
                          <textarea className={smallFieldClass} rows={2} required minLength={2} maxLength={1500} placeholder="Write an official admin reply…" value={replyPostBody} onChange={(e) => setReplyPostBody(e.target.value)} />
                          <div className="flex gap-2">
                            <Button type="submit" size="sm" disabled={busy}><Send className="size-3.5" aria-hidden="true" /> Post reply</Button>
                            <button type="button" className="text-xs font-semibold text-graphite hover:underline" onClick={() => setReplyingPostId(null)}>Cancel</button>
                          </div>
                        </form>
                      )}
                    </Card>
                  )
                })}
                <InfiniteSentinel
                  hasMore={Boolean(dashboard.community.hasMore?.posts)}
                  loading={loadingFeed.posts}
                  onLoadMore={() => { void loadMoreFeed('posts') }}
                  loadedCount={dashboard.community.posts.length}
                  totalCount={dashboard.community.totals?.posts}
                  label="posts"
                />
              </div>
            </section>
          )}

          {/* REPLIES SECTION */}
          {(communityView === 'all' || communityView === 'replies') && (
            <section>
              <h2 className="font-display text-xl font-bold">Replies ({filteredReplies.length})</h2>
              <div className="mt-3 grid gap-3">
                {filteredReplies.length === 0 ? (
                  <Card className="p-5 text-sm text-graphite">No replies match the current filter.</Card>
                ) : filteredReplies.map((item) => {
                  const isEditing = editingReplyId === item.$id
                  return (
                    <Card key={item.$id} className="p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Tag tone={item.status === 'visible' ? 'ok' : 'paper'}>{item.status}</Tag>
                            {item.source && <Tag tone="paper">{item.source}</Tag>}
                            <span className="text-xs text-graphite">
                              <strong>{item.author}</strong> · On: {postTitleById.get(item.postId) || item.postId} · {formatTime(item.$createdAt)}
                            </span>
                          </div>
                          {!isEditing ? (
                            <p className="mt-2 whitespace-pre-wrap text-sm">{item.body}</p>
                          ) : (
                            <form
                              className="mt-3 grid gap-2"
                              onSubmit={(e) => {
                                e.preventDefault()
                                void run(async () => {
                                  await adminRequest('POST', { action: 'updateReply', id: item.$id, ...editReplyDraft })
                                  setEditingReplyId(null)
                                  await load()
                                }, 'Reply updated.')
                              }}
                            >
                              <input className={smallFieldClass} value={editReplyDraft.author} onChange={(e) => setEditReplyDraft({ ...editReplyDraft, author: e.target.value })} />
                              <textarea className={smallFieldClass} rows={2} required minLength={2} value={editReplyDraft.body} onChange={(e) => setEditReplyDraft({ ...editReplyDraft, body: e.target.value })} />
                              <div className="flex gap-2">
                                <Button type="submit" size="sm" disabled={busy}>Save reply</Button>
                                <button type="button" className="text-xs font-semibold text-graphite hover:underline" onClick={() => setEditingReplyId(null)}>Cancel</button>
                              </div>
                            </form>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Button
                            size="sm"
                            disabled={busy}
                            onClick={() => {
                              void run(async () => {
                                await adminRequest('POST', { action: 'replyVisibility', id: item.$id, status: item.status === 'visible' ? 'hidden' : 'visible' })
                                await load()
                              }, item.status === 'visible' ? 'Reply hidden.' : 'Reply shown.')
                            }}
                          >
                            {item.status === 'visible' ? <><EyeOff className="size-3.5" aria-hidden="true" /> Hide</> : <><Eye className="size-3.5" aria-hidden="true" /> Show</>}
                          </Button>
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 rounded-full border border-ink/20 px-2.5 py-1.5 text-xs font-semibold hover:border-ink"
                            onClick={() => {
                              setEditingReplyId(isEditing ? null : item.$id)
                              setEditReplyDraft({ body: item.body, author: item.author, status: item.status })
                            }}
                          >
                            <Pencil className="size-3" aria-hidden="true" /> Edit
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            className="inline-flex items-center gap-1 rounded-full border border-red-300 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                            onClick={() => {
                              if (window.confirm('Permanently delete this reply?')) {
                                void run(async () => {
                                  await adminRequest('POST', { action: 'deleteReply', id: item.$id })
                                  await load()
                                }, 'Reply deleted.')
                              }
                            }}
                          >
                            <Trash2 className="size-3" aria-hidden="true" /> Delete
                          </button>
                        </div>
                      </div>
                    </Card>
                  )
                })}
                <InfiniteSentinel
                  hasMore={Boolean(dashboard.community.hasMore?.replies)}
                  loading={loadingFeed.replies}
                  onLoadMore={() => { void loadMoreFeed('replies') }}
                  loadedCount={dashboard.community.replies.length}
                  totalCount={dashboard.community.totals?.replies}
                  label="replies"
                />
              </div>
            </section>
          )}
        </div>
      )}

      {/* TAB 3: REALISTIC CONTENT STUDIO + LIVE USER VIEW PREVIEW */}
      {tab === 'content' && (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.15fr)]">
          <div className="flex flex-col gap-6">
            <Card className="p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-xl font-bold">Content editor</h2>
                <button type="button" className="text-sm font-semibold text-accent hover:underline" onClick={resetContent}>New item</button>
              </div>
              <form className="mt-4 grid gap-3" onSubmit={(event) => { void saveContentForm(event) }}>
                <label className="grid gap-1 text-sm font-semibold">
                  Type
                  <select
                    className={fieldClass}
                    value={kind}
                    onChange={(event) => {
                      const next = event.target.value as typeof kind
                      setKind(next)
                      setSlug(next === 'page' ? 'desktop' : '')
                      setTitle('')
                      setBody('')
                    }}
                  >
                    <option value="page">Page heading & intro (including Desktop App)</option>
                    <option value="guide">Documentation Guide</option>
                    <option value="download">Managed Download Package</option>
                  </select>
                </label>

                <label className="grid gap-1 text-sm font-semibold">
                  {kind === 'page' ? 'Target surface' : 'Slug'}
                  {kind === 'page' ? (
                    <select className={fieldClass} value={slug} onChange={(event) => setSlug(event.target.value)}>
                      {pageSlugs.map((value) => (
                        <option key={value} value={value}>
                          {value === 'desktop' ? 'desktop (DistroMigrator Desktop App)' : `/${value === 'home' ? '' : value} (${value})`}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input className={fieldClass} required pattern="[a-z0-9][a-z0-9-]*" maxLength={80} placeholder="e.g. arch-linux-setup" value={slug} onChange={(event) => setSlug(event.target.value)} />
                  )}
                </label>

                <label className="grid gap-1 text-sm font-semibold">
                  Title
                  <input className={fieldClass} required maxLength={160} value={title} onChange={(event) => setTitle(event.target.value)} />
                </label>

                {kind === 'page' && (
                  <label className="grid gap-1 text-sm font-semibold">
                    Intro / body message
                    <textarea className={fieldClass} rows={3} maxLength={500} value={intro} onChange={(event) => setIntro(event.target.value)} />
                  </label>
                )}

                {kind === 'guide' && (
                  <label className="grid gap-1 text-sm font-semibold">
                    Guide content
                    <textarea className={`${fieldClass} min-h-56`} required minLength={20} maxLength={20000} value={body} onChange={(event) => setBody(event.target.value)} />
                  </label>
                )}

                {kind === 'download' && (
                  <>
                    <div className="grid grid-cols-3 gap-2">
                      <label className="grid gap-1 text-xs font-semibold">
                        Platform
                        <select className={fieldClass} value={platform} onChange={(event) => setPlatform(event.target.value)}>
                          <option value="linux">Linux</option>
                          <option value="windows">Windows</option>
                          <option value="macos">macOS</option>
                        </select>
                      </label>
                      <label className="grid gap-1 text-xs font-semibold">
                        Format
                        <select className={fieldClass} value={format} onChange={(event) => setFormat(event.target.value)}>
                          {['exe', 'msi', 'deb', 'rpm', 'appimage', 'dmg'].map((value) => <option key={value} value={value}>{value}</option>)}
                        </select>
                      </label>
                      <label className="grid gap-1 text-xs font-semibold">
                        Arch
                        <select className={fieldClass} value={architecture} onChange={(event) => setArchitecture(event.target.value)}>
                          <option value="x64">x64</option>
                          <option value="arm64">arm64</option>
                          <option value="universal">universal</option>
                        </select>
                      </label>
                    </div>
                    <label className="grid gap-1 text-sm font-semibold">Exact filename<input className={fieldClass} required value={filename} onChange={(event) => setFilename(event.target.value)} /></label>
                    <label className="grid gap-1 text-sm font-semibold">GitHub release or bundled file URL<input className={fieldClass} required type="text" value={url} onChange={(event) => setUrl(event.target.value)} /></label>
                    <label className="grid gap-1 text-sm font-semibold">SHA-256<input className={fieldClass} required minLength={64} maxLength={64} value={sha256} onChange={(event) => setSha256(event.target.value)} /></label>
                    <label className="grid gap-1 text-sm font-semibold">Size in bytes<input className={fieldClass} required type="number" min={1} value={sizeBytes} onChange={(event) => setSizeBytes(event.target.value)} /></label>
                  </>
                )}

                <label className="grid gap-1 text-sm font-semibold">
                  Visibility
                  <select className={fieldClass} value={status} onChange={(event) => setStatus(event.target.value as typeof status)}>
                    <option value="published">Published (Live to users)</option>
                    <option value="draft">Draft (Hidden)</option>
                  </select>
                </label>

                <Button type="submit" disabled={busy}>Save & publish live</Button>
              </form>
            </Card>

            <section>
              <h2 className="font-display text-lg font-bold">Saved content ({editableContent.length})</h2>
              <p className="mt-0.5 text-xs text-graphite">Click Edit to load into the live preview studio, or toggle Draft/Published instantly.</p>
              <div className="mt-3 grid gap-2.5">
                {editableContent.map((item) => (
                  <Card key={item.$id} className="flex flex-wrap items-center justify-between gap-3 p-3.5">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <Tag tone={item.status === 'published' ? 'ok' : 'paper'}>{item.kind} · {item.status}</Tag>
                      </div>
                      <p className="mt-1.5 truncate font-semibold">{String(item.data.title || item.slug)}</p>
                      <p className="font-mono text-xs text-graphite">{item.slug}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
                      <button type="button" className="text-graphite hover:text-ink hover:underline" disabled={busy} onClick={() => { void toggleContentStatus(item) }}>
                        {item.status === 'published' ? 'Hide (Draft)' : 'Show (Publish)'}
                      </button>
                      <button type="button" className="text-accent hover:underline" onClick={() => editContent(item)}>Edit</button>
                      <button
                        type="button"
                        className="text-red-700 hover:underline"
                        disabled={busy}
                        onClick={() => {
                          if (window.confirm(`Remove ${item.slug}?`)) {
                            void run(async () => {
                              await adminRequest('POST', { action: 'removeContent', id: item.$id })
                              await load()
                            }, 'Content removed.')
                          }
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          </div>

          {/* Right column: Sticky pixel-match Live User Preview */}
          <div className="xl:sticky xl:top-6 xl:self-start">
            <AdminContentPreview
              kind={kind}
              slug={slug}
              status={status}
              title={title}
              intro={intro}
              body={body}
              platform={platform}
              architecture={architecture}
              format={format}
              filename={filename}
              url={url}
              sha256={sha256}
              sizeBytes={sizeBytes}
              latestVersion={dashboard.latestRelease?.version || null}
              managedDownloadCount={managedDownloadCount}
              appControl={control}
            />
          </div>
        </div>
      )}
    </Container>
  )
}
