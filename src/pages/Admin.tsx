import { useEffect, useState, type FormEvent } from 'react'

import { Button } from '../components/Button'
import { Card, Container, PageHeader, Tag } from '../components/UI'
import { adminEmail, adminRequest, finishAdminLogin, getAdminAccount, sendAdminCode, signOutAdmin } from '../lib/adminAuth'
import type { ManagedContent } from '../lib/siteContent'
import { useDocumentTitle } from '../lib/useDocumentTitle'

type Item = { $id: string; title?: string; body?: string; author?: string; status?: string; postId?: string; reason?: string; reporter?: string }
type Dashboard = { community: { posts: Item[]; replies: Item[]; reports: Item[] }; content: ManagedContent[] }
const empty: Dashboard = { community: { posts: [], replies: [], reports: [] }, content: [] }
const pageSlugs = ['home', 'docs', 'downloads', 'forum', 'faq', 'compatibility', 'changelog', 'walkthrough', 'desktop']
const fieldClass = 'w-full rounded-xl border border-ink/25 bg-card p-3 text-ink'

export function Admin() {
  useDocumentTitle('Panel management')
  const [account, setAccount] = useState<{ name: string } | null>(null)
  const [checking, setChecking] = useState(true)
  const [tokenId, setTokenId] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [dashboard, setDashboard] = useState<Dashboard>(empty)
  const [tab, setTab] = useState<'community' | 'content'>('community')
  const [kind, setKind] = useState<'page' | 'guide' | 'download'>('page')
  const [slug, setSlug] = useState('home')
  const [status, setStatus] = useState<'draft' | 'published'>('draft')
  const [title, setTitle] = useState('')
  const [intro, setIntro] = useState('')
  const [body, setBody] = useState('')
  const [platform, setPlatform] = useState('linux')
  const [format, setFormat] = useState('deb')
  const [filename, setFilename] = useState('')
  const [url, setUrl] = useState('')
  const [sha256, setSha256] = useState('')
  const [sizeBytes, setSizeBytes] = useState('')

  async function load() {
    const data = await adminRequest('GET') as Dashboard
    setDashboard(data)
  }

  useEffect(() => {
    void getAdminAccount().then(async (value) => {
      setAccount(value)
      try { await load() }
      catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not load management data') }
    }).catch(() => undefined).finally(() => setChecking(false))
  }, [])

  async function run(action: () => Promise<void>, message: string) {
    setBusy(true); setError(''); setNotice('')
    try { await action(); setNotice(message) }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Request failed') }
    finally { setBusy(false) }
  }

  function edit(item: ManagedContent) {
    setTab('content'); setKind(item.kind); setSlug(item.slug); setStatus(item.status)
    setTitle(String(item.data.title || '')); setIntro(String(item.data.intro || '')); setBody(String(item.data.body || ''))
    setPlatform(String(item.data.platform || 'linux')); setFormat(String(item.data.format || 'deb'))
    setFilename(String(item.data.filename || '')); setUrl(String(item.data.url || ''))
    setSha256(String(item.data.sha256 || '')); setSizeBytes(String(item.data.sizeBytes || ''))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function resetContent() {
    setSlug(kind === 'page' ? 'home' : ''); setStatus('draft'); setTitle(''); setIntro(''); setBody('')
    setFilename(''); setUrl(''); setSha256(''); setSizeBytes('')
  }

  async function save(event: FormEvent) {
    event.preventDefault()
    const data = kind === 'page' ? { title, intro } : kind === 'guide' ? { title, body } : { title, platform, format, filename, url, sha256, sizeBytes: Number(sizeBytes) }
    await run(async () => {
      await adminRequest('POST', { action: 'saveContent', kind, slug, status, data })
      await load()
    }, 'Content saved.')
  }

  async function change(action: string, id: string, next: string) {
    await run(async () => { await adminRequest('POST', { action, id, status: next }); await load() }, 'Change saved.')
  }

  if (checking) return <Container><p className="py-12 text-graphite">Checking administrator session…</p></Container>
  if (!account) return (
    <Container className="max-w-[600px]">
      <PageHeader title="Panel management" intro="Sign in with the administrator email to manage community and site content." />
      <Card className="p-6">
        <p className="text-sm text-graphite">Administrator: {adminEmail}</p>
        {!tokenId ? (
          <Button className="mt-5" disabled={busy} onClick={() => { void run(async () => { setTokenId(await sendAdminCode()) }, 'A one-time code was sent to the administrator email.') }}>Send sign in code</Button>
        ) : (
          <form className="mt-5 grid gap-4" onSubmit={(event) => { event.preventDefault(); void run(async () => { const value = await finishAdminLogin(tokenId, code); setAccount(value); await load() }, 'Signed in.') }}>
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
    <Container className="max-w-[1120px]">
      <div className="flex flex-wrap items-start justify-between gap-3"><PageHeader title="Panel management" intro={`Signed in as ${account.name}. Review community activity and publish site content.`} /><button type="button" className="mt-8 text-sm font-semibold text-accent hover:underline" onClick={() => { void run(async () => { await signOutAdmin(); setAccount(null); setDashboard(empty) }, 'Signed out.') }}>Sign out</button></div>
      <div className="mb-6 flex gap-2" role="tablist" aria-label="Management sections">
        {(['community', 'content'] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={tab === item} onClick={() => setTab(item)} className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${tab === item ? 'bg-ink text-on-ink' : 'border border-ink/20 bg-card'}`}>{item}</button>)}
      </div>
      {error && <p className="mb-4 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
      {notice && <p className="mb-4 rounded-xl border border-green-300 bg-green-50 p-3 text-sm text-green-800" role="status">{notice}</p>}
      {tab === 'community' ? (
        <div className="grid gap-8">
          <section><h2 className="font-display text-xl font-bold">Posts ({dashboard.community.posts.length})</h2><div className="mt-3 grid gap-3">{dashboard.community.posts.map((item) => <Card key={item.$id} className="p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><Tag tone="paper">{item.status}</Tag><h3 className="mt-2 font-bold">{item.title}</h3><p className="text-xs text-graphite">{item.author} · {item.$id}</p></div><Button size="sm" disabled={busy} onClick={() => { void change('postVisibility', item.$id, item.status === 'visible' ? 'hidden' : 'visible') }}>{item.status === 'visible' ? 'Hide' : 'Show'}</Button></div><p className="mt-3 whitespace-pre-wrap text-sm">{item.body}</p></Card>)}</div></section>
          <section><h2 className="font-display text-xl font-bold">Replies ({dashboard.community.replies.length})</h2><div className="mt-3 grid gap-3">{dashboard.community.replies.map((item) => <Card key={item.$id} className="flex flex-wrap items-start justify-between gap-3 p-4"><div><Tag tone="paper">{item.status}</Tag><p className="mt-2 text-xs text-graphite">{item.author} · Post {item.postId} · Reply {item.$id}</p><p className="mt-2 whitespace-pre-wrap text-sm">{item.body}</p></div><Button size="sm" disabled={busy} onClick={() => { void change('replyVisibility', item.$id, item.status === 'visible' ? 'hidden' : 'visible') }}>{item.status === 'visible' ? 'Hide' : 'Show'}</Button></Card>)}</div></section>
          <section><h2 className="font-display text-xl font-bold">Reports ({dashboard.community.reports.length})</h2><div className="mt-3 grid gap-3">{dashboard.community.reports.map((item) => <Card key={item.$id} className="flex flex-wrap items-start justify-between gap-3 p-4"><div><Tag tone="paper">{item.status || 'open'}</Tag><p className="mt-2 text-xs text-graphite">{item.reporter} · Post {item.postId} · Report {item.$id}</p><p className="mt-2 whitespace-pre-wrap text-sm">{item.reason}</p></div><Button size="sm" disabled={busy} onClick={() => { void change('reportStatus', item.$id, item.status === 'resolved' ? 'open' : 'resolved') }}>{item.status === 'resolved' ? 'Reopen' : 'Resolve'}</Button></Card>)}</div></section>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <Card className="p-5"><div className="flex items-center justify-between gap-3"><h2 className="font-display text-xl font-bold">Edit site content</h2><button type="button" className="text-sm font-semibold text-accent hover:underline" onClick={resetContent}>New</button></div>
            <form className="mt-4 grid gap-3" onSubmit={(event) => { void save(event) }}>
              <label className="grid gap-1 text-sm font-semibold">Type<select className={fieldClass} value={kind} onChange={(event) => { const next = event.target.value as typeof kind; setKind(next); setSlug(next === 'page' ? 'home' : ''); setTitle(''); setBody('') }}><option value="page">Page heading and intro</option><option value="guide">Guide</option><option value="download">Download</option></select></label>
              <label className="grid gap-1 text-sm font-semibold">{kind === 'page' ? 'Page' : 'Slug'}{kind === 'page' ? <select className={fieldClass} value={slug} onChange={(event) => setSlug(event.target.value)}>{pageSlugs.map((value) => <option key={value} value={value}>{value}</option>)}</select> : <input className={fieldClass} required pattern="[a-z0-9][a-z0-9-]*" maxLength={80} value={slug} onChange={(event) => setSlug(event.target.value)} />}</label>
              <label className="grid gap-1 text-sm font-semibold">Title<input className={fieldClass} required maxLength={160} value={title} onChange={(event) => setTitle(event.target.value)} /></label>
              {kind === 'page' && <label className="grid gap-1 text-sm font-semibold">Intro<textarea className={fieldClass} maxLength={500} value={intro} onChange={(event) => setIntro(event.target.value)} /></label>}
              {kind === 'guide' && <label className="grid gap-1 text-sm font-semibold">Guide text<textarea className={`${fieldClass} min-h-64`} required minLength={20} maxLength={20000} value={body} onChange={(event) => setBody(event.target.value)} /></label>}
              {kind === 'download' && <><div className="grid grid-cols-2 gap-3"><label className="grid gap-1 text-sm font-semibold">Platform<select className={fieldClass} value={platform} onChange={(event) => setPlatform(event.target.value)}><option value="linux">Linux</option><option value="windows">Windows</option></select></label><label className="grid gap-1 text-sm font-semibold">Format<select className={fieldClass} value={format} onChange={(event) => setFormat(event.target.value)}>{['exe','msi','deb','rpm','appimage'].map((value) => <option key={value} value={value}>{value}</option>)}</select></label></div><label className="grid gap-1 text-sm font-semibold">Exact filename<input className={fieldClass} required value={filename} onChange={(event) => setFilename(event.target.value)} /></label><label className="grid gap-1 text-sm font-semibold">GitHub release or bundled file URL<input className={fieldClass} required type="text" value={url} onChange={(event) => setUrl(event.target.value)} /></label><label className="grid gap-1 text-sm font-semibold">SHA-256<input className={fieldClass} required minLength={64} maxLength={64} value={sha256} onChange={(event) => setSha256(event.target.value)} /></label><label className="grid gap-1 text-sm font-semibold">Size in bytes<input className={fieldClass} required type="number" min={1} value={sizeBytes} onChange={(event) => setSizeBytes(event.target.value)} /></label></>}
              <label className="grid gap-1 text-sm font-semibold">Publication<select className={fieldClass} value={status} onChange={(event) => setStatus(event.target.value as typeof status)}><option value="draft">Draft</option><option value="published">Published</option></select></label>
              <Button type="submit" disabled={busy}>Save content</Button>
            </form>
          </Card>
          <section><h2 className="font-display text-xl font-bold">Saved content ({dashboard.content.length})</h2><p className="mt-1 text-sm text-graphite">Published items appear on the public site. Drafts stay private.</p><div className="mt-3 grid gap-3">{dashboard.content.map((item) => <Card key={item.$id} className="flex flex-wrap items-center justify-between gap-3 p-4"><div><Tag tone="paper">{item.kind} · {item.status}</Tag><p className="mt-2 font-semibold">{String(item.data.title || item.slug)}</p><p className="text-xs text-graphite">{item.slug}</p></div><div className="flex gap-3"><button type="button" className="text-sm font-semibold text-accent hover:underline" onClick={() => edit(item)}>Edit</button><button type="button" className="text-sm font-semibold text-red-700 hover:underline" disabled={busy} onClick={() => { if (window.confirm(`Remove ${item.slug}?`)) void run(async () => { await adminRequest('POST', { action: 'removeContent', id: item.$id }); await load() }, 'Content removed.') }}>Remove</button></div></Card>)}</div></section>
        </div>
      )}
    </Container>
  )
}
