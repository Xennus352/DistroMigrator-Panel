/**
 * Bounded image-sequence loader with LRU ImageBitmap eviction, concurrency
 * caps, prioritized neighbor prefetching, and bounded retries.
 * Ready for Higgsfield MCP video clips extracted with FFmpeg into WebP frames.
 */

export type StoryBeatSpec = {
  id: string
  label: string
  scrollStart: number
  scrollEnd: number
  frameStart: number
  frameEnd: number
  mode: 'hold-and-drift' | 'continuous' | 'slow-motion' | 'arrive-and-hold'
}

export type FrameSequenceManifest = {
  version: number
  provider: string
  status: string
  fps: number
  width: number
  height: number
  frameCount: number
  pattern: string
  poster: string
  beats: StoryBeatSpec[]
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

export function formatFrameUrl(pattern: string, index: number) {
  return pattern.replace(/\{index:(\d+)\}/, (_, width) => String(index).padStart(Number(width), '0'))
}

/**
 * Piecewise mapping from normalized scroll progress [0, 1] to frame index,
 * preserving beat boundaries and reversing smoothly.
 */
export function mapProgressToFrame(progress: number, manifest: FrameSequenceManifest): number {
  if (manifest.frameCount <= 1) return 0
  const p = clamp(progress, 0, 1)
  for (const beat of manifest.beats) {
    if (p <= beat.scrollEnd || beat === manifest.beats[manifest.beats.length - 1]) {
      const span = Math.max(0.0001, beat.scrollEnd - beat.scrollStart)
      const local = clamp((p - beat.scrollStart) / span, 0, 1)
      const raw = beat.frameStart + local * (beat.frameEnd - beat.frameStart)
      return clamp(Math.round(raw), 0, manifest.frameCount - 1)
    }
  }
  return Math.round(p * (manifest.frameCount - 1))
}

export class FrameSequencePlayer {
  private cache = new Map<number, ImageBitmap>()
  private inFlight = new Map<number, AbortController>()
  private retries = new Map<number, number>()
  private destroyed = false
  private readonly maxCache = 48
  private readonly maxConcurrent = 4
  private readonly maxRetries = 2
  private readonly manifest: FrameSequenceManifest
  private readonly onFrameReady: (index: number) => void

  constructor(manifest: FrameSequenceManifest, onFrameReady: (index: number) => void) {
    this.manifest = manifest
    this.onFrameReady = onFrameReady
  }

  getFrame(index: number): ImageBitmap | null {
    const hit = this.cache.get(index)
    if (hit) {
      // Refresh LRU order
      this.cache.delete(index)
      this.cache.set(index, hit)
      return hit
    }
    return null
  }

  /** Returns the requested frame or the nearest already-decoded neighbor. */
  getBestAvailable(index: number): ImageBitmap | null {
    const exact = this.getFrame(index)
    if (exact) return exact
    let best: ImageBitmap | null = null
    let bestDist = Infinity
    for (const [key, bmp] of this.cache.entries()) {
      const dist = Math.abs(key - index)
      if (dist < bestDist) {
        bestDist = dist
        best = bmp
      }
    }
    return best
  }

  requestAround(targetIndex: number) {
    if (this.destroyed || this.manifest.frameCount <= 0) return
    const clamped = clamp(targetIndex, 0, this.manifest.frameCount - 1)

    // Prioritize target, then nearby forward/backward neighbors
    const priority: number[] = [clamped]
    for (let offset = 1; offset <= 6; offset += 1) {
      if (clamped + offset < this.manifest.frameCount) priority.push(clamped + offset)
      if (clamped - offset >= 0) priority.push(clamped - offset)
    }

    // Abort far-away obsolete fetches on fast scroll jumps
    for (const [idx, controller] of this.inFlight.entries()) {
      if (Math.abs(idx - clamped) > 12) {
        controller.abort()
        this.inFlight.delete(idx)
      }
    }

    for (const idx of priority) {
      if (this.inFlight.size >= this.maxConcurrent) break
      if (this.cache.has(idx) || this.inFlight.has(idx)) continue
      if ((this.retries.get(idx) ?? 0) > this.maxRetries) continue
      void this.loadFrame(idx)
    }
  }

  private async loadFrame(index: number) {
    const controller = new AbortController()
    this.inFlight.set(index, controller)
    try {
      const url = formatFrameUrl(this.manifest.pattern, index)
      const res = await fetch(url, { signal: controller.signal })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const blob = await res.blob()
      if (this.destroyed) return
      const bitmap = await createImageBitmap(blob)
      if (this.destroyed) {
        bitmap.close()
        return
      }
      this.cache.set(index, bitmap)
      this.evictIfNeeded()
      this.onFrameReady(index)
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        this.retries.set(index, (this.retries.get(index) ?? 0) + 1)
      }
    } finally {
      this.inFlight.delete(index)
    }
  }

  private evictIfNeeded() {
    while (this.cache.size > this.maxCache) {
      const oldestKey = this.cache.keys().next().value
      if (oldestKey === undefined) break
      const bmp = this.cache.get(oldestKey)
      bmp?.close()
      this.cache.delete(oldestKey)
    }
  }

  destroy() {
    this.destroyed = true
    for (const controller of this.inFlight.values()) controller.abort()
    this.inFlight.clear()
    for (const bmp of this.cache.values()) bmp.close()
    this.cache.clear()
  }
}
