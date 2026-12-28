import { Download, Monitor, ShieldCheck, ShieldQuestion, Terminal } from 'lucide-react'
import { Link } from 'react-router'
import { useEffect, useState } from 'react'

import { Callout } from '../components/Callout'
import { CopyButton } from '../components/CopyButton'
import { Card, Container, PageHeader, Tag } from '../components/UI'
import { releases as bundledReleases } from '../content'
import { pageMeta } from '../content/i18n'
import { useLang } from '../lib/i18n'
import { anyPublishedRelease, formatBytes, isDownloadable } from '../lib/releases'
import type { Release } from '../lib/releases'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { pageCopy, useSiteContent } from '../lib/siteContent'
import type { DownloadArtifact } from '../lib/releases'

const FORMAT_LABEL: Record<string, string> = {
  exe: 'Setup EXE',
  msi: 'MSI',
  deb: 'DEB',
  rpm: 'RPM',
  appimage: 'AppImage',
}

export function Downloads() {
  useDocumentTitle()
  const { lang, t } = useLang()
  const content = useSiteContent()
  const copy = pageCopy(content, 'downloads')
  const managed = content.filter((item) => item.kind === 'download').map((item) => {
    const data = item.data
    const artifact: DownloadArtifact = {
      id: item.$id,
      platform: data.platform === 'windows' ? 'windows' : 'linux',
      architecture: 'x64',
      format: ['exe', 'msi', 'deb', 'rpm', 'appimage'].includes(String(data.format)) ? data.format as DownloadArtifact['format'] : 'deb',
      filename: String(data.filename || ''),
      availability: 'published',
      url: typeof data.url === 'string' ? data.url : null,
      sha256: typeof data.sha256 === 'string' ? data.sha256 : null,
      sizeBytes: typeof data.sizeBytes === 'number' ? data.sizeBytes : null,
      signing: 'unknown',
    }
    return { title: String(data.title || item.slug), artifact }
  }).filter(({ artifact }) => isDownloadable(artifact))
  const [productRelease, setProductRelease] = useState<Release | null>(null)
  useEffect(() => {
    const controller = new AbortController()
    void fetch('/api/releases/latest', { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((value) => {
        const data = value as { release?: Release | null } | null
        if (data?.release?.artifacts?.some(isDownloadable)) setProductRelease(data.release)
      })
      .catch(() => undefined)
    return () => controller.abort()
  }, [])
  const meta = pageMeta.downloads[lang]
  const releases = productRelease ? [
    {
      ...productRelease,
      artifacts: [
        ...productRelease.artifacts,
        ...bundledReleases.find((release) => release.version === productRelease.version)?.artifacts.filter((artifact) =>
          !productRelease.artifacts.some((remote) => remote.platform === artifact.platform && remote.format === artifact.format)) ?? [],
      ],
    },
    ...bundledReleases.filter((release) => release.version !== productRelease.version),
  ] : bundledReleases
  const published = managed.length > 0 || anyPublishedRelease(releases)
  const quickDownload = (format: 'exe' | 'deb' | 'rpm') => [...managed.map(({ artifact }) => ({ artifact })), ...releases.flatMap((release) => release.artifacts.map((artifact) => ({ artifact })))]
    .find(({ artifact }) => artifact.format === format && isDownloadable(artifact))
  const windowsSetup = quickDownload('exe')
  const linuxDeb = quickDownload('deb')
  const linuxRpm = quickDownload('rpm')
  return (
    <Container className="max-w-[980px]">
      <PageHeader title={copy.title || meta.title} intro={copy.intro || t('Windows & Linux x64 installers.', 'Windows နှင့် Linux x64 installer များ။')} />
      <p className="mb-5 text-sm text-graphite">Linux packages are unsigned development builds. <a href="/downloads/files/CHECKSUMS.txt" className="font-semibold text-accent hover:underline">Download SHA-256 checksums</a>.</p>

      {/* Visual OS quick picker cards */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2" data-reveal-stagger>
        <Card interactive className="flex items-center justify-between gap-4 p-5">
          <div className="flex items-center gap-3.5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-accent/20 bg-accent-soft text-accent">
              <Monitor className="size-5" strokeWidth={2} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-[1.15rem] font-bold">Windows 10 / 11</h2>
              <p className="text-[0.8125rem] text-graphite">x64 · {windowsSetup ? 'Setup EXE available' : 'Setup EXE pending'}</p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1.5 text-[0.8125rem] font-semibold text-accent">
            {windowsSetup?.artifact.url && <a href={windowsSetup.artifact.url} className="hover:underline">Download EXE</a>}
            {!windowsSetup && <span className="text-graphite">Download pending</span>}
            <Link to="/docs/installation/windows" className="hover:underline">{t('Guide', 'လမ်းညွှန်')} →</Link>
          </div>
        </Card>

        <Card interactive className="flex items-center justify-between gap-4 p-5">
          <div className="flex items-center gap-3.5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-accent-2/25 bg-accent-2/10 text-accent-2">
              <Terminal className="size-5" strokeWidth={2} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-[1.15rem] font-bold">Linux x64</h2>
              <p className="text-[0.8125rem] text-graphite">DEB · RPM available · AppImage pending</p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1.5 text-[0.8125rem] font-semibold text-accent">
            {linuxDeb?.artifact.url && <a href={linuxDeb.artifact.url} className="hover:underline">Download DEB</a>}
            {linuxRpm?.artifact.url && <a href={linuxRpm.artifact.url} className="hover:underline">Download RPM</a>}
            <Link to="/docs/installation/linux" className="hover:underline">{t('Guide', 'လမ်းညွှန်')} →</Link>
          </div>
        </Card>
      </div>

      {!published && (
        <Callout tone="note" title={t('Development builds', 'စမ်းသပ် build များ')} className="mb-6">
          {t('Public HTTPS installers unlock once checksums are published.', 'HTTPS URL နှင့် SHA-256 checksum ထုတ်ဝေပြီးမှ ဒေါင်းလုဒ်ခလုတ် ပွင့်ပါမည်။')}
        </Callout>
      )}

      {managed.length > 0 && <section className="mb-8"><h2 className="font-display text-[1.5rem] font-bold">Managed downloads</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{managed.map(({ title, artifact }) => <Card key={artifact.id} className="p-5"><h3 className="font-display text-lg font-bold">{title}</h3><p className="mt-1 text-sm text-graphite">{artifact.platform} · {FORMAT_LABEL[artifact.format]} · {formatBytes(artifact.sizeBytes)}</p><p className="mt-2 break-all font-mono text-xs text-graphite">{artifact.filename}</p><div className="mt-4 flex flex-wrap items-center gap-3"><a href={artifact.url || undefined} className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-on-ink">Download</a>{artifact.sha256 && <CopyButton text={artifact.sha256} label="SHA-256" />}</div></Card>)}</div></section>}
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

            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {release.artifacts.map((artifact) => {
                const download = isDownloadable(artifact)
                const Icon = artifact.platform === 'windows' ? Monitor : Terminal
                return (
                  <li key={artifact.id}>
                    <Card interactive className="flex h-full flex-col justify-between p-5">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-ink/10 bg-paper text-accent">
                              <Icon className="size-4" aria-hidden="true" />
                            </span>
                            <div>
                              <h3 className="font-display text-[1.05rem] font-bold capitalize">
                                {artifact.platform} · {FORMAT_LABEL[artifact.format]}
                              </h3>
                              <p className="font-mono text-[0.72rem] text-graphite">
                                {artifact.architecture} · {formatBytes(artifact.sizeBytes)}
                              </p>
                            </div>
                          </div>
                          {artifact.signing === 'signed' ? (
                            <Tag tone="ok">
                              <ShieldCheck className="mr-1 size-3" aria-hidden="true" />
                              {t('Signed', 'Signed')}
                            </Tag>
                          ) : (
                            <Tag tone="paper">
                              <ShieldQuestion className="mr-1 size-3" aria-hidden="true" />
                              {artifact.signing === 'unknown' ? t('Signature unknown', 'လက်မှတ် မသိရ') : t('Unsigned', 'Unsigned')}
                            </Tag>
                          )}
                        </div>
                        <p className="mt-3 truncate font-mono text-[0.75rem] text-graphite">{artifact.filename}</p>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-ink/8 pt-3.5">
                        {download && artifact.url ? (
                          <a
                            href={artifact.url}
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
