import type { DownloadArtifact, Release } from '../../src/lib/releases.js'

type GitHubAsset = {
  name: string
  size: number
  digest?: string
  browser_download_url: string
}

type GitHubRelease = {
  tag_name?: string
  published_at?: string
  draft?: boolean
  prerelease?: boolean
  assets?: GitHubAsset[]
}

const releaseUrl = 'https://api.github.com/repos/Xennus352/DistroMigrator/releases/latest'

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
    if (!/(x64|x86_64|amd64)/i.test(asset.name) || asset.size <= 0) continue
    const format: DownloadArtifact['format'] | null = asset.name.endsWith('-setup.exe') ? 'exe'
      : asset.name.endsWith('.msi') ? 'msi'
        : asset.name.endsWith('.AppImage') ? 'appimage'
          : asset.name.endsWith('.deb') ? 'deb'
            : asset.name.endsWith('.rpm') ? 'rpm' : null
    if (!format) continue
    const sha256 = /^sha256:([a-f0-9]{64})$/.exec(asset.digest ?? '')?.[1] ?? checksums.get(asset.name)
    if (!sha256) continue
    const platform = format === 'exe' || format === 'msi' ? 'windows' : 'linux'
    artifacts.push({
      id: `${platform}-x64-${format}`,
      platform,
      architecture: 'x64',
      format,
      filename: asset.name,
      availability: 'published',
      url: asset.browser_download_url,
      sha256,
      sizeBytes: asset.size,
      signing: 'unknown',
    })
  }
  if (!artifacts.length) return null
  return {
    version: data.tag_name!.replace(/^v/, ''),
    channel: data.prerelease ? 'development' : 'stable',
    publishedAt: data.published_at?.slice(0, 10) ?? null,
    notes: [],
    artifacts,
  }
}

export default {
  async fetch(): Promise<Response> {
    let release: Release | null = null
    try { release = await latestRelease() } catch { /* Keep bundled downloads available. */ }
    return Response.json({ release }, { headers: { 'Cache-Control': 'public, max-age=0, s-maxage=300' } })
  },
}
