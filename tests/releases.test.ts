import { expect, test } from 'bun:test'
import { releases } from '../src/content'
import { isDownloadable, validateRelease, type Release } from '../src/lib/releases'

const sampleRelease: Release = {
  version: '0.3.5',
  channel: 'stable',
  publishedAt: '2026-12-30',
  notes: ['Production release'],
  artifacts: [
    {
      id: 'windows-x64-exe',
      platform: 'windows',
      architecture: 'x64',
      format: 'exe',
      filename: 'DistroMigrator_0.3.5_x64-setup.exe',
      availability: 'published',
      url: 'https://github.com/Xennus352/DistroMigrator/releases/download/v0.3.5/DistroMigrator_0.3.5_x64-setup.exe',
      sha256: 'a'.repeat(64),
      sizeBytes: 6600000,
      signing: 'signed',
    },
    {
      id: 'linux-x64-deb',
      platform: 'linux',
      architecture: 'x64',
      format: 'deb',
      filename: 'DistroMigrator_0.3.5_amd64.deb',
      availability: 'published',
      url: 'https://github.com/Xennus352/DistroMigrator/releases/download/v0.3.5/DistroMigrator_0.3.5_amd64.deb',
      sha256: 'b'.repeat(64),
      sizeBytes: 6000000,
      signing: 'unknown',
    },
  ],
}

test('no legacy development releases are bundled statically', () => {
  expect(releases).toEqual([])
})

test('published release artifacts validate their platform, filename, and package format', () => {
  expect(validateRelease(sampleRelease)).toEqual([])
  for (const artifact of sampleRelease.artifacts) {
    expect(isDownloadable(artifact)).toBe(true)
  }
})

test('a Windows installer cannot link to a Linux package', () => {
  const exe = sampleRelease.artifacts[0]
  const deb = sampleRelease.artifacts[1]
  const mismatched = { ...exe, url: deb.url, sha256: deb.sha256, sizeBytes: deb.sizeBytes }
  expect(isDownloadable(mismatched)).toBe(false)
  expect(validateRelease({ ...sampleRelease, artifacts: [mismatched] })).not.toEqual([])
})
