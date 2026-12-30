import { Download, ShieldCheck, ShieldQuestion } from 'lucide-react'
import { Link } from 'react-router'
import { useCallback, useEffect, useState } from 'react'

import { Callout } from '../components/Callout'
import { CopyButton } from '../components/CopyButton'
import { ArchIcon, ArtifactOsBadge, DebianIcon, FedoraIcon, UbuntuIcon, WindowsIcon, formatDistroHint } from '../components/OsIcons'
import { Card, Container, PageHeader, Tag } from '../components/UI'
import { releases as bundledReleases } from '../content'
import { pageMeta } from '../content/i18n'
import { useLang } from '../lib/i18n'
import { useRealtimeSync } from '../lib/realtime'
import { anyPublishedRelease, formatBytes, isDownloadable } from '../lib/releases'
import type { DownloadArtifact, Release } from '../lib/releases'
import { pageCopy, useSiteContent } from '../lib/siteContent'
import { useDocumentTitle } from '../lib/useDocumentTitle'

const FORMAT_LABEL: Record<string, string> = {
  exe: 'Setup EXE',
  msi: 'MSI',
  deb: 'DEB',
  rpm: 'RPM',
  appimage: 'AppImage',
  dmg: 'DMG',
}

function installCommand(artifact: DownloadArtifact): string {
  switch (artifact.format) {
    case 'deb':
      return `sudo apt install ./${artifact.filename}`
    case 'rpm':
      return `sudo dnf install ./${artifact.filename}`
    case 'appimage':
      return `chmod +x ${artifact.filename} && ./${artifact.filename}`
    case 'msi':
      return `msiexec /i "${artifact.filename}"`
    case 'exe':
      return `.\\${artifact.filename}`
    case 'dmg':
      return `open "${artifact.filename}"`
  }
}

const UNIX_QUICK_INSTALL = 'curl -fsSL https://github.com/Xennus352/DistroMigrator/releases/latest/download/install.sh | bash'
const WIN_QUICK_INSTALL = 'irm https://github.com/Xennus352/DistroMigrator/releases/latest/download/install.ps1 | iex'

export function Downloads() {
  useDocumentTitle()
  const { lang, t } = useLang()
  const content = useSiteContent()
  const copy = pageCopy(content, 'downloads')
  const managed = content.filter((item) => item.kind === 'download').map((item) => {
    const data = item.data
    const platform: DownloadArtifact['platform'] = data.platform === 'windows'
      ? 'windows'
      : data.platform === 'macos'
        ? 'macos'
        : 'linux'
    const architecture: DownloadArtifact['architecture'] = data.architecture === 'arm64' || data.architecture === 'universal'
      ? data.architecture
      : 'x64'
    const artifact: DownloadArtifact = {
      id: item.$id,
      platform,
      architecture,
      format: ['exe', 'msi', 'deb', 'rpm', 'appimage', 'dmg'].includes(String(data.format)) ? data.format as DownloadArtifact['format'] : 'deb',
      filename: String(data.filename || ''),
      availability: 'published',
      url: typeof data.url === 'string' ? data.url : null,
      sha256: typeof data.sha256 === 'string' ? data.sha256 : null,
      sizeBytes: typeof data.sizeBytes === 'number' ? data.sizeBytes : null,
      signing: data.format === 'appimage' || data.format === 'exe' ? 'signed' : 'unknown',
    }
    return { title: String(data.title || item.slug), artifact }
  }).filter(({ artifact }) => isDownloadable(artifact))

  const [productRelease, setProductRelease] = useState<Release | null>(null)
  const [downloadStats, setDownloadStats] = useState<{ totalDownloads: number; byPlatform: { windows: number; linux: number; macos: number } } | null>(null)

  const trackDownload = (platform: DownloadArtifact['platform']) => {
    try {
      void fetch('/api/downloads/track', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ platform }),
        keepalive: true,
      }).catch(() => undefined)
    } catch { /* Ignore tracking failure. */ }
  }

  const fetchLatest = useCallback((signal?: AbortSignal) => {
    void fetch('/api/releases/latest', { signal, cache: 'no-store' })
      .then((response) => response.ok ? response.json() : null)
      .then((value) => {
        const data = value as { release?: Release | null; stats?: { totalDownloads: number; byPlatform: { windows: number; linux: number; macos: number } } } | null
        if (data?.release?.artifacts?.some(isDownloadable)) setProductRelease(data.release)
        if (data?.stats && typeof data.stats.totalDownloads === 'number') setDownloadStats(data.stats)
      })
      .catch(() => undefined)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    fetchLatest(controller.signal)
    return () => controller.abort()
  }, [fetchLatest])

  useRealtimeSync(useCallback(() => { fetchLatest() }, [fetchLatest]))

  const meta = pageMeta.downloads[lang]
  const releases = productRelease ? [
    {
      ...productRelease,
      artifacts: [
        ...productRelease.artifacts,
        ...bundledReleases.find((release) => release.version === productRelease.version)?.artifacts.filter((artifact) =>
          !productRelease.artifacts.some((remote) => remote.platform === artifact.platform && remote.format === artifact.format && remote.architecture === artifact.architecture)) ?? [],
      ],
    },
    ...bundledReleases.filter((release) => release.version !== productRelease.version),
  ] : bundledReleases

  const published = managed.length > 0 || anyPublishedRelease(releases)
  const allArtifacts = [...managed.map(({ artifact }) => artifact), ...releases.flatMap((release) => release.artifacts)]
  const quickDownload = (format: DownloadArtifact['format'], arch?: DownloadArtifact['architecture']) =>
    allArtifacts.find((artifact) => artifact.format === format && (!arch || artifact.architecture === arch) && isDownloadable(artifact))

  const windowsSetup = quickDownload('exe')
  const windowsMsi = quickDownload('msi')
  const linuxDeb = quickDownload('deb')
  const linuxRpm = quickDownload('rpm')
  const linuxAppImage = quickDownload('appimage')

  return (
    <Container className="max-w-[1040px]">
      <PageHeader title={copy.title || meta.title} intro={copy.intro || t('Arch, Fedora, Debian, Ubuntu, and Windows installers with built-in signed auto-updates.', 'Arch, Fedora, Debian, Ubuntu နှင့် Windows installer များနှင့် signed auto-update ပါဝင်သည်။')} />

      {/* Live total download users counter */}
      <Card className="mb-6 flex flex-wrap items-center justify-between gap-4 p-4 sm:px-6">
        <div className="flex items-center gap-3.5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-accent/25 bg-accent-soft text-accent">
            <Download className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-graphite">{t('Total downloads across all platforms', 'ပလက်ဖောင်းအားလုံး စုစုပေါင်း ဒေါင်းလုဒ်အရေအတွက်')}</p>
            <p className="font-display text-2xl font-bold text-ink">
              {downloadStats ? downloadStats.totalDownloads.toLocaleString() : '—'}{' '}
              <span className="text-sm font-normal text-graphite">{t('downloads', 'ကြိမ်')}</span>
            </p>
          </div>
        </div>
        {downloadStats && (
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <Tag tone="paper">Windows: {downloadStats.byPlatform.windows.toLocaleString()}</Tag>
            <Tag tone="paper">Linux: {downloadStats.byPlatform.linux.toLocaleString()}</Tag>
          </div>
        )}
      </Card>
      <p className="mb-5 text-sm text-graphite">
        {t('All official releases include SHA-256 checksums and signed auto-update feeds.', 'တရားဝင် release အားလုံးတွင် SHA-256 checksum နှင့် signed auto-update ပါဝင်ပါသည်။')}{' '}
        <a href="https://github.com/Xennus352/DistroMigrator/releases/latest/download/CHECKSUMS.txt" className="font-semibold text-accent hover:underline">
          {t('Download latest SHA-256 checksums', 'နောက်ဆုံး SHA-256 checksum များ ဒေါင်းလုဒ်လုပ်ရန်')}
        </a>.
      </p>

      {/* One-command easy installers */}
      <div className="mb-8 grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center justify-between gap-2">
            <Tag tone="ok">{t('Easy 1-command install · Linux (Arch · Fedora · Debian · Ubuntu)', 'လွယ်ကူသော 1-command install · Linux')}</Tag>
            <CopyButton text={UNIX_QUICK_INSTALL} label={t('Copy', 'ကူးယူရန်')} />
          </div>
          <p className="mt-2 text-xs text-graphite">{t('Auto-detects Ubuntu/Debian DEB, Fedora RPM, or Arch AppImage and verifies SHA-256.', 'Ubuntu/Debian DEB, Fedora RPM သို့မဟုတ် Arch AppImage ကို အလိုအလျောက်ရွေးချယ်ပြီး SHA-256 စစ်ဆေးပေးသည်။')}</p>
          <pre className="mt-3 overflow-x-auto rounded-xl border border-ink/10 bg-paper p-3 font-mono text-xs text-ink">{UNIX_QUICK_INSTALL}</pre>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between gap-2">
            <Tag tone="ok">{t('Easy 1-command install · Windows PowerShell', 'လွယ်ကူသော 1-command install · Windows PowerShell')}</Tag>
            <CopyButton text={WIN_QUICK_INSTALL} label={t('Copy', 'ကူးယူရန်')} />
          </div>
          <p className="mt-2 text-xs text-graphite">{t('Downloads the latest verified Windows installer, checks SHA-256, and launches setup.', 'နောက်ဆုံး Windows installer ကို ဒေါင်းလုဒ်လုပ်ပြီး SHA-256 စစ်ဆေးကာ install လုပ်ပေးသည်။')}</p>
          <pre className="mt-3 overflow-x-auto rounded-xl border border-ink/10 bg-paper p-3 font-mono text-xs text-ink">{WIN_QUICK_INSTALL}</pre>
        </Card>
      </div>

      {/* Visual OS quick picker cards: Arch, Fedora, Debian, Ubuntu, Windows */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5" data-reveal-stagger>
        <Card interactive className="flex flex-col justify-between gap-3 p-4">
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
              <ArchIcon className="size-5" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold">Arch</h2>
              <p className="text-xs text-graphite">AppImage</p>
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-ink/8 pt-2.5 text-xs font-semibold text-accent">
            {linuxAppImage?.url ? <a href={linuxAppImage.url} onClick={() => trackDownload('linux')} className="hover:underline">Download</a> : <span className="text-graphite">Pending</span>}
            <Link to="/docs/installation/linux" className="hover:underline">{t('Guide', 'လမ်းညွှန်')} →</Link>
          </div>
        </Card>

        <Card interactive className="flex flex-col justify-between gap-3 p-4">
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/10 text-blue-400">
              <FedoraIcon className="size-5" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold">Fedora</h2>
              <p className="text-xs text-graphite">RPM</p>
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-ink/8 pt-2.5 text-xs font-semibold text-accent">
            {linuxRpm?.url ? <a href={linuxRpm.url} onClick={() => trackDownload('linux')} className="hover:underline">Download</a> : <span className="text-graphite">Pending</span>}
            <Link to="/docs/installation/linux" className="hover:underline">{t('Guide', 'လမ်းညွှန်')} →</Link>
          </div>
        </Card>

        <Card interactive className="flex flex-col justify-between gap-3 p-4">
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400">
              <DebianIcon className="size-5" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold">Debian</h2>
              <p className="text-xs text-graphite">DEB</p>
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-ink/8 pt-2.5 text-xs font-semibold text-accent">
            {linuxDeb?.url ? <a href={linuxDeb.url} onClick={() => trackDownload('linux')} className="hover:underline">Download</a> : <span className="text-graphite">Pending</span>}
            <Link to="/docs/installation/linux" className="hover:underline">{t('Guide', 'လမ်းညွှန်')} →</Link>
          </div>
        </Card>

        <Card interactive className="flex flex-col justify-between gap-3 p-4">
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-orange-500/30 bg-orange-500/10 text-orange-400">
              <UbuntuIcon className="size-5" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold">Ubuntu</h2>
              <p className="text-xs text-graphite">DEB</p>
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-ink/8 pt-2.5 text-xs font-semibold text-accent">
            {linuxDeb?.url ? <a href={linuxDeb.url} onClick={() => trackDownload('linux')} className="hover:underline">Download</a> : <span className="text-graphite">Pending</span>}
            <Link to="/docs/installation/linux" className="hover:underline">{t('Guide', 'လမ်းညွှန်')} →</Link>
          </div>
        </Card>

        <Card interactive className="flex flex-col justify-between gap-3 p-4">
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-sky-500/25 bg-sky-500/10 text-sky-400">
              <WindowsIcon className="size-5" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold">Windows</h2>
              <p className="text-xs text-graphite">EXE · MSI</p>
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-ink/8 pt-2.5 text-xs font-semibold text-accent">
            <div className="flex gap-2">
              {windowsSetup?.url && <a href={windowsSetup.url} onClick={() => trackDownload('windows')} className="hover:underline">EXE</a>}
              {windowsMsi?.url && <a href={windowsMsi.url} onClick={() => trackDownload('windows')} className="hover:underline">MSI</a>}
              {!windowsSetup && !windowsMsi && <span className="text-graphite">Pending</span>}
            </div>
            <Link to="/docs/installation/windows" className="hover:underline">{t('Guide', 'လမ်းညွှန်')} →</Link>
          </div>
        </Card>
      </div>

      {!published && (
        <Callout tone="note" title={t('Development builds', 'စမ်းသပ် build များ')} className="mb-6">
          {t('Public HTTPS installers unlock once checksums are published.', 'HTTPS URL နှင့် SHA-256 checksum ထုတ်ဝေပြီးမှ ဒေါင်းလုဒ်ခလုတ် ပွင့်ပါမည်။')}
        </Callout>
      )}

      {managed.length > 0 && (
        <section className="mb-8">
          <h2 className="font-display text-[1.5rem] font-bold">Managed downloads</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {managed.map(({ title, artifact }) => (
              <Card key={artifact.id} className="p-5">
                <h3 className="font-display text-lg font-bold">{title}</h3>
                <p className="mt-1 text-sm text-graphite">{artifact.platform} · {artifact.architecture} · {FORMAT_LABEL[artifact.format]} · {formatBytes(artifact.sizeBytes)}</p>
                <p className="mt-2 break-all font-mono text-xs text-graphite">{artifact.filename}</p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <a href={artifact.url || undefined} className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-on-ink">Download</a>
                  {artifact.sha256 && <CopyButton text={artifact.sha256} label="SHA-256" />}
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      <div className="flex flex-col gap-8">
        {releases.map((release) => (
          <section key={release.version} aria-labelledby={`release-${release.version}`} data-reveal>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 id={`release-${release.version}`} className="font-display text-[1.5rem] font-bold">
                v{release.version}
              </h2>
              <Tag tone={release.channel === 'stable' ? 'ok' : 'warn'}>
                {release.channel === 'stable' ? t('Stable', 'Stable') : t('Dev', 'Dev')}
              </Tag>
              {release.publishedAt && <span className="font-mono text-[0.75rem] text-graphite">{release.publishedAt}</span>}
            </div>

            {release.notes.length > 0 && (
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-graphite">
                {release.notes.slice(0, 5).map((note) => <li key={note}>{note}</li>)}
              </ul>
            )}

            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {release.artifacts.map((artifact) => {
                const download = isDownloadable(artifact)
                const cmd = installCommand(artifact)
                return (
                  <li key={artifact.id}>
                    <Card interactive className="flex h-full flex-col justify-between p-5">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-ink/12 bg-paper">
                              <ArtifactOsBadge platform={artifact.platform} format={artifact.format} className="size-5" />
                            </span>
                            <div>
                              <h3 className="font-display text-[1.05rem] font-bold capitalize">
                                {artifact.platform} · {FORMAT_LABEL[artifact.format]}
                              </h3>
                              <p className="text-[0.72rem] text-graphite">
                                {formatDistroHint(artifact.format)} · <span className="font-mono">{artifact.architecture} · {formatBytes(artifact.sizeBytes)}</span>
                              </p>
                            </div>
                          </div>
                          {artifact.signing === 'signed' ? (
                            <Tag tone="ok">
                              <ShieldCheck className="mr-1 size-3" aria-hidden="true" />
                              {t('Signed auto-update', 'Signed')}
                            </Tag>
                          ) : (
                            <Tag tone="paper">
                              <ShieldQuestion className="mr-1 size-3" aria-hidden="true" />
                              {artifact.signing === 'unknown' ? t('Checksum verified', 'Checksum') : t('Unsigned', 'Unsigned')}
                            </Tag>
                          )}
                        </div>
                        <p className="mt-3 truncate font-mono text-[0.75rem] text-graphite">{artifact.filename}</p>
                        <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-ink/10 bg-paper px-2.5 py-1.5">
                          <code className="truncate font-mono text-[0.7rem] text-ink-2">{cmd}</code>
                          <CopyButton text={cmd} label={t('Cmd', 'Cmd')} />
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-ink/8 pt-3.5">
                        {download && artifact.url ? (
                          <a
                            href={artifact.url}
                            onClick={() => trackDownload(artifact.platform)}
                            className="round inline-flex h-9 items-center gap-1.5 rounded-full bg-ink px-4 text-[0.8125rem] font-semibold text-on-ink transition-transform hover:-translate-y-0.5"
                          >
                            <Download className="size-3.5" aria-hidden="true" />
                            {t('Download', 'ဒေါင်းလုဒ်')}
                          </a>
                        ) : (
                          <span className="round inline-flex h-9 items-center gap-1.5 rounded-full border border-dashed border-ink/20 px-3.5 text-[0.78rem] font-medium text-graphite">
                            <Download className="size-3.5" aria-hidden="true" />
                            {t('Pending', 'မထုတ်ဝေရသေး')}
                          </span>
                        )}

                        {artifact.sha256 && <CopyButton text={artifact.sha256} label="SHA-256" />}
                      </div>
                    </Card>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
    </Container>
  )
}
