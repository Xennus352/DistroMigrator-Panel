import type { DownloadArtifact, Release } from '../../src/lib/releases.js'
import { listContent } from '../_lib/content.js'

type GitHubAsset = {
  name: string
  size: number
  download_count?: number
  digest?: string
  browser_download_url: string
}

type GitHubRelease = {
  tag_name?: string
  published_at?: string
  body?: string
  draft?: boolean
  prerelease?: boolean
  assets?: GitHubAsset[]
}

export type DownloadStats = {
  totalDownloads: number
  githubDownloads: number
  panelDownloads: number
  byPlatform: {
    windows: number
    linux: number
    macos: number
  }
}

const releaseUrl = 'https://api.github.com/repos/Xennus352/DistroMigrator/releases/latest'
const allReleasesUrl = 'https://api.github.com/repos/Xennus352/DistroMigrator/releases?per_page=100'

function parseArchitecture(name: string, platform: DownloadArtifact['platform']): DownloadArtifact['architecture'] | null {
  if (/universal/i.test(name)) return 'universal'
  if (/(aarch64|arm64)/i.test(name)) return 'arm64'
  if (/(x64|x86_64|amd64)/i.test(name)) return 'x64'
  return platform === 'macos' ? 'universal' : null
}

function parseReleaseNotes(body?: string): string[] {
  if (!body) return []
  return body
    .split('\n')
    .map((line) => line.replace(/^[-*•]\s*/, '').trim())
    .filter((line) => line.length > 0 && !line.startsWith('#'))
    .slice(0, 12)
}

export async function latestRelease(): Promise<Release | null> {
  const response = await fetch(releaseUrl, {
    headers: { accept: 'application/vnd.github+json', 'user-agent': 'DistroMigratorPanel' },
  })
  if (!response.ok) return null
  const data = await response.json() as GitHubRelease
  if (data.draft || !/^v?\d+\.\d+\.\d+$/.test(data.tag_name ?? '')) return null

  const checksumAsset = data.assets?.find((asset) => asset.name === 'CHECKSUMS.txt')
  const checksums = new Map<string, string>()
  if (checksumAsset?.browser_download_url) {
    const checksumResponse = await fetch(checksumAsset.browser_download_url)
    if (checksumResponse.ok) {
      for (const line of (await checksumResponse.text()).split('\n')) {
        const match = /^([a-f0-9]{64})\s+\*?(.+)$/.exec(line.trim())
        if (match) checksums.set(match[2].split('/').pop()!, match[1])
      }
    }
  }

  const artifacts: DownloadArtifact[] = []
  for (const asset of data.assets ?? []) {
    if (!/^[A-Za-z0-9._-]+$/.test(asset.name)) continue
    if (!/^https:\/\/github\.com\/Xennus352\/DistroMigrator\/releases\/download\//.test(asset.browser_download_url)) continue
    if (asset.size <= 0) continue
    const format: DownloadArtifact['format'] | null = asset.name.endsWith('-setup.exe') ? 'exe'
      : asset.name.endsWith('.msi') ? 'msi'
        : asset.name.endsWith('.AppImage') ? 'appimage'
          : asset.name.endsWith('.deb') ? 'deb'
            : asset.name.endsWith('.rpm') ? 'rpm'
              : asset.name.endsWith('.dmg') ? 'dmg' : null
    if (!format) continue
    const platform: DownloadArtifact['platform'] = format === 'exe' || format === 'msi'
      ? 'windows'
      : format === 'dmg'
        ? 'macos'
        : 'linux'
    const architecture = parseArchitecture(asset.name, platform)
    if (!architecture) continue
    const sha256 = /^sha256:([a-f0-9]{64})$/.exec(asset.digest ?? '')?.[1] ?? checksums.get(asset.name)
    if (!sha256) continue
    artifacts.push({
      id: `${platform}-${architecture}-${format}`,
      platform,
      architecture,
      format,
      filename: asset.name,
      availability: 'published',
      url: asset.browser_download_url,
      sha256,
      sizeBytes: asset.size,
      signing: format === 'appimage' || format === 'exe' ? 'signed' : 'unknown',
    })
  }
  if (!artifacts.length) return null
  return {
    version: data.tag_name!.replace(/^v/, ''),
    channel: data.prerelease ? 'development' : 'stable',
    publishedAt: data.published_at?.slice(0, 10) ?? null,
    notes: parseReleaseNotes(data.body),
    artifacts,
  }
}

export async function downloadStats(): Promise<DownloadStats> {
  let windows = 0
  let linux = 0
  let macos = 0
  let githubDownloads = 0
  let panelDownloads = 0

  try {
    const response = await fetch(allReleasesUrl, {
      headers: { accept: 'application/vnd.github+json', 'user-agent': 'DistroMigratorPanel' },
    })
    if (response.ok) {
      const releases = await response.json() as GitHubRelease[]
      if (Array.isArray(releases)) {
        for (const release of releases) {
          if (release.draft) continue
          for (const asset of release.assets ?? []) {
            const count = typeof asset.download_count === 'number' && asset.download_count > 0 ? asset.download_count : 0
            if (!count) continue
            const name = asset.name || ''
            if (name.endsWith('.sig') || name.endsWith('.txt') || name === 'latest.json') continue
            if (name.endsWith('.exe') || name.endsWith('.msi')) {
              windows += count
              githubDownloads += count
            } else if (name.endsWith('.deb') || name.endsWith('.rpm') || name.endsWith('.AppImage')) {
              linux += count
              githubDownloads += count
            } else if (name.endsWith('.dmg') || name.endsWith('.app.tar.gz')) {
              macos += count
              githubDownloads += count
            }
          }
        }
      }
    }
  } catch { /* Keep zero fallback if GitHub is unreachable. */ }

  try {
    const items = await listContent(true)
    const row = items.find((item) => item.kind === 'app' && item.slug === 'download-stats')
    if (row) {
      const clicks = typeof row.data.panelClicks === 'number' ? Math.max(0, Math.floor(row.data.panelClicks)) : 0
      panelDownloads = clicks
    }
  } catch { /* Appwrite optional for download stats. */ }

  return {
    totalDownloads: Math.max(githubDownloads, panelDownloads),
    githubDownloads,
    panelDownloads,
    byPlatform: { windows, linux, macos },
  }
}

export default {
  async fetch(): Promise<Response> {
    let release: Release | null = null
    let stats: DownloadStats = { totalDownloads: 0, githubDownloads: 0, panelDownloads: 0, byPlatform: { windows: 0, linux: 0, macos: 0 } }
    try {
      const [rel, st] = await Promise.all([latestRelease(), downloadStats()])
      release = rel
      stats = st
    } catch { /* Keep bundled downloads available. */ }
    return Response.json({ release, stats }, { headers: { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, max-age=0, s-maxage=60' } })
  },
}
