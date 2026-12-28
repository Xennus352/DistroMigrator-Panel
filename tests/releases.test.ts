import { expect, test } from 'bun:test'
import { createHash } from 'node:crypto'
import { readFileSync, statSync } from 'node:fs'
import { releases } from '../src/content'
import { isDownloadable, validateRelease } from '../src/lib/releases'

test('bundled download links match their platform, filename, and package format', () => {
  for (const release of releases) {
    expect(validateRelease(release)).toEqual([])
    for (const artifact of release.artifacts) {
      if (artifact.platform === 'windows') expect(isDownloadable(artifact)).toBe(false)
      if (artifact.format === 'deb' || artifact.format === 'rpm') expect(isDownloadable(artifact)).toBe(true)
    }
  }
})

test('a Windows installer cannot link to a Linux package', () => {
  const exe = releases[0].artifacts.find((artifact) => artifact.format === 'exe')!
  const deb = releases[0].artifacts.find((artifact) => artifact.format === 'deb')!
  const mismatched = { ...exe, availability: 'published' as const, url: deb.url, sha256: deb.sha256, sizeBytes: deb.sizeBytes }
  expect(isDownloadable(mismatched)).toBe(false)
  expect(validateRelease({ ...releases[0], artifacts: [mismatched] })).not.toEqual([])
})

test('bundled downloads have the advertised size and SHA-256', () => {
  for (const release of releases) {
    for (const artifact of release.artifacts.filter(isDownloadable)) {
      if (!artifact.url?.startsWith('/downloads/files/')) continue
      const file = new URL(`../public${artifact.url}`, import.meta.url)
      expect(statSync(file).size).toBe(artifact.sizeBytes)
      expect(createHash('sha256').update(readFileSync(file)).digest('hex')).toBe(artifact.sha256)
    }
  }
})
