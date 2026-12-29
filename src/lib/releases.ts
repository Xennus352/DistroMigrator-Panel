/*
  Release catalog types and validation. The website only offers an asset when
  its availability is `published`, its URL is a site asset or verified HTTPS and any claimed
  checksum or size is valid. Local build artifacts stay visible as local-only.
*/

export type ArtifactFormat = 'exe' | 'msi' | 'deb' | 'rpm' | 'appimage' | 'dmg'

export type DownloadArtifact = {
  id: string
  platform: 'windows' | 'linux' | 'macos'
  architecture: 'x64' | 'arm64' | 'universal'
  format: ArtifactFormat
  filename: string
  availability: 'local-only' | 'published'
  url: string | null
  sha256: string | null
  sizeBytes: number | null
  signing: 'unsigned' | 'signed' | 'unknown'
}

export type Release = {
  version: string
  channel: 'development' | 'stable'
  publishedAt: string | null
  notes: string[]
  artifacts: DownloadArtifact[]
}

const SHA256 = /^[a-f0-9]{64}$/
const SITE_DOWNLOAD = /^\/downloads\/files\/[A-Za-z0-9._-]+$/
const validUrl = (url: string) => url.startsWith('https://') || SITE_DOWNLOAD.test(url)
const EXTENSIONS: Record<ArtifactFormat, string> = {
  exe: '.exe', msi: '.msi', deb: '.deb', rpm: '.rpm', appimage: '.AppImage', dmg: '.dmg',
}

function matchesArtifact(a: DownloadArtifact) {
  const expectedPlatform = a.format === 'exe' || a.format === 'msi'
    ? 'windows'
    : a.format === 'dmg'
      ? 'macos'
      : 'linux'
  if (a.platform !== expectedPlatform || !a.filename.endsWith(EXTENSIONS[a.format])) return false
  if (!a.url || !validUrl(a.url)) return false
  try {
    return decodeURIComponent(new URL(a.url, 'https://site.invalid').pathname.split('/').pop() ?? '') === a.filename
  } catch {
    return false
  }
}

/** True only for an asset the page may offer as a real download. */
export function isDownloadable(a: DownloadArtifact) {
  return a.availability === 'published' && matchesArtifact(a) && a.sha256 !== null && SHA256.test(a.sha256) && a.sizeBytes !== null && a.sizeBytes > 0
}

/** Problems with a release entry; surfaced in development, never shown as success. */
export function validateRelease(release: Release): string[] {
  const issues: string[] = []
  if (!release.version.trim()) issues.push('Release is missing a version.')
  if (release.channel === 'stable' && !release.publishedAt) issues.push(`Stable release ${release.version} has no publication date.`)
  for (const a of release.artifacts) {
    const label = `${a.platform} ${a.format} (${a.filename})`
    if (a.availability === 'published') {
      if (!a.url) issues.push(`${label} is marked published but has no URL.`)
      else if (!validUrl(a.url)) issues.push(`${label} must use HTTPS or a site download asset.`)
      else if (!matchesArtifact(a)) issues.push(`${label} URL, format or platform does not match its filename.`)
      if (a.sha256 !== null && !SHA256.test(a.sha256)) issues.push(`${label} has an invalid SHA-256 checksum.`)
      if (a.sizeBytes !== null && a.sizeBytes <= 0) issues.push(`${label} has a non-positive file size.`)
    }
    if (a.url && /^\/(home|users|mnt|[A-Za-z]:[\\/])/.test(a.url)) issues.push(`${label} exposes a local file path.`)
  }
  return issues
}

export function formatBytes(bytes: number | null) {
  if (bytes === null) return 'Not verified'
  if (bytes < 1024) return `${bytes} B`
  const units = ['KB', 'MB', 'GB']
  let n = bytes / 1024
  let i = 0
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024
    i += 1
  }
  return `${n.toFixed(n >= 10 ? 0 : 1)} ${units[i]}`
}

export function publishedArtifacts(releases: Release[]) {
  return releases.flatMap((r) => r.artifacts.filter(isDownloadable).map((a) => ({ release: r, artifact: a })))
}

export function anyPublishedRelease(releases: Release[]) {
  return releases.some((r) => r.artifacts.some(isDownloadable))
}
