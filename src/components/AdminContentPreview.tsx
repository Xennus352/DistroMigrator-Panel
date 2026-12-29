import { Apple, CheckCircle2, Download, ExternalLink, Globe, Laptop, Monitor, ShieldCheck, Smartphone, Sparkles, Sun, Moon, Terminal } from 'lucide-react'
import { useState } from 'react'

import { Card, PageHeader, Tag } from './UI'
import { formatBytes } from '../lib/releases'

export type PreviewAppControl = {
  maintenanceMode: boolean
  maintenanceMessage: string
  announcementTitle: string
  announcementBody: string
  announcementTone: 'info' | 'success' | 'warn'
  recommendedVersion: string
  autoUpdateEnabled: boolean
}

type AdminContentPreviewProps = {
  kind: 'page' | 'guide' | 'download'
  slug: string
  status: 'draft' | 'published'
  title: string
  intro: string
  body: string
  platform: string
  architecture: string
  format: string
  filename: string
  url: string
  sha256: string
  sizeBytes: string
  latestVersion: string | null
  managedDownloadCount: number
  appControl: PreviewAppControl
}

const FORMAT_LABELS: Record<string, string> = {
  exe: 'Setup EXE',
  msi: 'MSI',
  deb: 'DEB',
  rpm: 'RPM',
  appimage: 'AppImage',
  dmg: 'DMG',
}

function previewUrl(kind: 'page' | 'guide' | 'download', slug: string): string {
  if (kind === 'guide') return `https://distro-migrator.vercel.app/docs/${slug || 'untitled-guide'}`
  if (kind === 'download') return 'https://distro-migrator.vercel.app/downloads'
  if (slug === 'desktop') return 'DistroMigrator Desktop · App Versions'
  if (slug === 'home') return 'https://distro-migrator.vercel.app/'
  return `https://distro-migrator.vercel.app/${slug}`
}

function installHint(format: string, filename: string): string {
  const safeName = filename || `DistroMigrator.${format}`
  switch (format) {
    case 'deb': return `sudo apt install ./${safeName}`
    case 'rpm': return `sudo dnf install ./${safeName}`
    case 'appimage': return `chmod +x ${safeName} && ./${safeName}`
    case 'msi': return `msiexec /i "${safeName}"`
    case 'dmg': return `open "${safeName}"`
    default: return `.\\${safeName}`
  }
}

export function AdminContentPreview(props: AdminContentPreviewProps) {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop')
  const [previewTheme, setPreviewTheme] = useState<'light' | 'dark'>('light')

  const isDesktopApp = props.kind === 'page' && props.slug === 'desktop'
  const effectiveTitle = props.title.trim() || (
    isDesktopApp
      ? 'Releases and support'
      : props.kind === 'guide'
        ? 'Untitled migration guide'
        : props.kind === 'download'
          ? 'DistroMigrator package'
          : `${props.slug.charAt(0).toUpperCase()}${props.slug.slice(1)}`
  )
  const effectiveIntro = props.intro.trim() || (
    isDesktopApp
      ? 'Find release downloads, migration guides, and community support on the dashboard.'
      : 'Your live heading and introduction will appear here exactly as visitors see it.'
  )
  const parsedSize = Number(props.sizeBytes)
  const displaySize = Number.isFinite(parsedSize) && parsedSize > 0 ? formatBytes(parsedSize) : 'Size pending'
  const PlatformIcon = props.platform === 'windows' ? Monitor : props.platform === 'macos' ? Apple : Terminal

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="size-4 text-accent" aria-hidden="true" />
          <h3 className="font-display text-base font-bold">Live user preview</h3>
          <Tag tone={props.status === 'published' ? 'ok' : 'warn'}>
            {props.status === 'published' ? 'Live to users' : 'Draft preview'}
          </Tag>
        </div>
        <div className="flex items-center gap-1.5">
          {!isDesktopApp && (
            <div className="inline-flex rounded-full border border-ink/15 bg-card p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setViewport('desktop')}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold ${viewport === 'desktop' ? 'bg-ink text-on-ink' : 'text-graphite'}`}
              >
                <Laptop className="size-3" aria-hidden="true" /> Desktop
              </button>
              <button
                type="button"
                onClick={() => setViewport('mobile')}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold ${viewport === 'mobile' ? 'bg-ink text-on-ink' : 'text-graphite'}`}
              >
                <Smartphone className="size-3" aria-hidden="true" /> Mobile
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => setPreviewTheme((t) => t === 'light' ? 'dark' : 'light')}
            className="inline-flex items-center gap-1 rounded-full border border-ink/15 bg-card px-2.5 py-1 text-xs font-semibold text-ink hover:border-ink/40"
            title="Toggle preview theme"
          >
            {previewTheme === 'light' ? <Moon className="size-3" aria-hidden="true" /> : <Sun className="size-3" aria-hidden="true" />}
            {previewTheme === 'light' ? 'Dark' : 'Light'}
          </button>
        </div>
      </div>

      <div
        data-theme={previewTheme}
        className={`overflow-hidden rounded-2xl border border-ink/20 bg-paper text-ink shadow-sm transition-all ${!isDesktopApp && viewport === 'mobile' ? 'mx-auto w-full max-w-[390px]' : 'w-full'}`}
      >
        {/* Window / Browser chrome */}
        <div className="flex items-center gap-2 border-b border-ink/12 bg-card px-3.5 py-2.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-red-400/80" />
            <span className="size-2.5 rounded-full bg-amber-400/80" />
            <span className="size-2.5 rounded-full bg-emerald-400/80" />
          </div>
          <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-lg border border-ink/10 bg-paper px-2.5 py-1 text-[0.72rem] text-graphite">
            <Globe className="size-3 shrink-0 text-accent" aria-hidden="true" />
            <span className="truncate font-mono">{previewUrl(props.kind, props.slug)}</span>
          </div>
        </div>

        {/* Realistic viewport body */}
        {isDesktopApp ? (
          <div className="grid min-h-[420px] grid-cols-[150px_minmax(0,1fr)] bg-paper">
            {/* Desktop sidebar replica */}
            <aside className="flex flex-col justify-between border-r border-ink/10 bg-card p-3">
              <div>
                <div className="flex items-center gap-2 pb-3">
                  <span className="flex size-7 items-center justify-center rounded-lg bg-accent text-xs font-bold text-white">DM</span>
                  <div className="leading-tight">
                    <p className="text-xs font-bold">DistroMigrator</p>
                    <p className="font-mono text-[0.65rem] text-graphite">v{props.latestVersion || props.appControl.recommendedVersion || '0.3.0'}</p>
                  </div>
                </div>
                <div className="grid gap-1 text-[0.72rem]">
                  {['Overview', 'Create backup', 'Restore setup', 'App versions', 'Settings'].map((item) => (
                    <div
                      key={item}
                      className={`rounded-lg px-2.5 py-1.5 font-medium ${item === 'App versions' ? 'bg-ink text-on-ink font-semibold' : 'text-graphite'}`}
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-lg border border-ink/10 bg-paper p-2 text-[0.65rem] text-graphite">
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-600">
                  <span className="size-1.5 rounded-full bg-emerald-500" /> Panel live
                </span>
              </div>
            </aside>

            {/* Desktop AppVersionsView replica */}
            <div className="flex flex-col gap-3 p-4">
              {props.appControl.maintenanceMode && (
                <div className="rounded-xl border border-amber-400/50 bg-amber-500/10 p-3 text-xs">
                  <p className="font-bold text-amber-700">Maintenance notice</p>
                  <p className="mt-0.5 text-ink-2">{props.appControl.maintenanceMessage}</p>
                </div>
              )}
              {props.appControl.announcementTitle && (
                <div className="rounded-xl border border-accent/30 bg-accent-soft p-3 text-xs">
                  <p className="font-bold text-accent">{props.appControl.announcementTitle}</p>
                  {props.appControl.announcementBody && <p className="mt-0.5 text-ink-2">{props.appControl.announcementBody}</p>}
                </div>
              )}
              <div>
                <p className="font-mono text-[0.65rem] uppercase tracking-wider text-graphite">Version and packaging</p>
                <h4 className="font-display text-lg font-bold">App versions</h4>
              </div>

              {/* Signed Updater card preview */}
              <div className="rounded-xl border border-cyan-500/25 bg-card p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-[0.65rem] uppercase tracking-wider text-cyan-600">Application updates</p>
                    <p className="text-sm font-bold">
                      {props.appControl.autoUpdateEnabled ? 'Signed auto-updater active' : 'Manual updates only'}
                    </p>
                  </div>
                  <span className="rounded-full border border-ink/15 px-2.5 py-1 text-[0.7rem] font-semibold">Check for updates</span>
                </div>
              </div>

              {/* Exact DistroMigrator dashboard card (mint) */}
              <div className="rounded-xl border border-emerald-500/30 bg-card p-4 shadow-xs">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[0.65rem] uppercase tracking-wider text-emerald-600">DistroMigrator dashboard</p>
                    <h5 className="mt-1 font-display text-base font-bold text-ink">{effectiveTitle}</h5>
                    <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-graphite">{effectiveIntro}</p>
                    {props.latestVersion && (
                      <p className="mt-2 font-mono text-[0.68rem] text-graphite">
                        Latest published release: v{props.latestVersion} · stable. Use the signed updater above to install updates.
                      </p>
                    )}
                    {props.managedDownloadCount > 0 && (
                      <p className="mt-1 font-mono text-[0.68rem] text-graphite">
                        {props.managedDownloadCount} dashboard download{props.managedDownloadCount === 1 ? '' : 's'} available.
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {['Releases', 'Guides', 'Community'].map((label) => (
                      <span key={label} className="inline-flex items-center gap-1 rounded-lg border border-ink/15 bg-paper px-2.5 py-1 text-[0.7rem] font-semibold">
                        {label} <ExternalLink className="size-2.5" aria-hidden="true" />
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-paper">
            {/* Real site top nav replica */}
            <div className="flex items-center justify-between border-b border-ink/10 bg-card/80 px-4 py-2.5">
              <span className="font-display text-sm font-bold tracking-tight">DistroMigrator</span>
              <div className="flex items-center gap-3 text-[0.72rem] font-medium text-graphite">
                <span className={props.slug === 'docs' || props.kind === 'guide' ? 'font-bold text-ink' : ''}>Docs</span>
                <span className={props.slug === 'downloads' || props.kind === 'download' ? 'font-bold text-ink' : ''}>Downloads</span>
                <span className={props.slug === 'forum' ? 'font-bold text-ink' : ''}>Community</span>
              </div>
            </div>

            <div className="p-5">
              {props.kind === 'page' && (
                <div>
                  <PageHeader title={effectiveTitle} intro={effectiveIntro} />
                  {props.slug === 'downloads' && (
                    <div className="grid gap-3 sm:grid-cols-3">
                      {['Windows 10/11', 'Linux x64', 'macOS'].map((os) => (
                        <Card key={os} className="p-3.5">
                          <p className="font-display text-sm font-bold">{os}</p>
                          <p className="mt-0.5 text-xs text-graphite">Verified installer + SHA-256</p>
                        </Card>
                      ))}
                    </div>
                  )}
                  {props.slug === 'forum' && (
                    <div className="grid gap-3">
                      <div className="flex flex-wrap gap-1.5">
                        {['all', 'experience', 'help', 'linux', 'windows'].map((cat, idx) => (
                          <span key={cat} className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${idx === 0 ? 'bg-ink text-on-ink' : 'border border-ink/15 bg-card'}`}>
                            {cat}
                          </span>
                        ))}
                      </div>
                      <Card className="p-4">
                        <Tag tone="paper">experience</Tag>
                        <p className="mt-2 font-display text-sm font-bold">Migrated Fedora → Arch in 12 minutes</p>
                        <p className="mt-1 text-xs text-graphite">Live community posts appear directly below your custom heading and intro.</p>
                      </Card>
                    </div>
                  )}
                  {props.slug !== 'downloads' && props.slug !== 'forum' && (
                    <Card className="p-4">
                      <div className="flex items-center gap-2 text-xs font-semibold text-accent">
                        <CheckCircle2 className="size-4" aria-hidden="true" />
                        Exact match with the live /{props.slug === 'home' ? '' : props.slug} page header
                      </div>
                      <p className="mt-1.5 text-xs text-graphite">
                        Publishing updates the real user view immediately via realtime sync.
                      </p>
                    </Card>
                  )}
                </div>
              )}

              {props.kind === 'guide' && (
                <article>
                  <p className="mb-2 font-mono text-[0.7rem] text-graphite">Docs / Managed Guides / {props.slug || 'slug'}</p>
                  <PageHeader title={effectiveTitle} intro="Published documentation guide rendered at /docs." />
                  <Card className="p-5">
                    <div className="whitespace-pre-wrap text-sm leading-relaxed text-ink-2">
                      {props.body.trim() || 'Start typing your guide content on the left to see the exact reader layout here…'}
                    </div>
                  </Card>
                </article>
              )}

              {props.kind === 'download' && (
                <div>
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-graphite">Managed download card on /downloads</p>
                  <Card className="p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-ink/10 bg-paper text-accent">
                          <PlatformIcon className="size-4" aria-hidden="true" />
                        </span>
                        <div>
                          <h4 className="font-display text-base font-bold">{effectiveTitle}</h4>
                          <p className="font-mono text-xs text-graphite capitalize">
                            {props.platform} · {props.architecture} · {FORMAT_LABELS[props.format] || props.format} · {displaySize}
                          </p>
                        </div>
                      </div>
                      <Tag tone="ok">
                        <ShieldCheck className="mr-1 size-3" aria-hidden="true" /> Verified
                      </Tag>
                    </div>
                    <p className="mt-3 truncate font-mono text-xs text-graphite">{props.filename || 'DistroMigrator_0.3.0_amd64.deb'}</p>
                    <div className="mt-2.5 rounded-lg border border-ink/10 bg-paper px-2.5 py-1.5 font-mono text-[0.7rem] text-ink-2">
                      {installHint(props.format, props.filename)}
                    </div>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-ink/10 pt-3">
                      <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-ink px-4 text-xs font-semibold text-on-ink">
                        <Download className="size-3.5" aria-hidden="true" /> Download
                      </span>
                      <span className="font-mono text-[0.68rem] text-graphite">
                        {props.sha256 ? `SHA-256: ${props.sha256.slice(0, 12)}…` : 'SHA-256 required'}
                      </span>
                    </div>
                  </Card>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
