import { useEffect, useRef, useState } from 'react'

export type RealtimeSnapshot = {
  revision: string
  serverTime: string
  contentAvailable: boolean
  managedDownloadCount: number
  release: {
    version: string
    channel: 'stable' | 'development'
    publishedAt: string | null
    platforms?: string[]
    artifactCount?: number
    notes?: string[]
  } | null
  message: { title: string; intro: string } | null
  appControl?: Record<string, unknown>
  community?: { posts: number; reports: number } | null
}

export function useRealtimeSync(onSync?: (snapshot: RealtimeSnapshot) => void) {
  const [connected, setConnected] = useState(false)
  const [lastSync, setLastSync] = useState<string>('')
  const [snapshot, setSnapshot] = useState<RealtimeSnapshot | null>(null)
  const onSyncRef = useRef(onSync)
  const lastRevisionRef = useRef<string>('')

  useEffect(() => {
    onSyncRef.current = onSync
  }, [onSync])

  useEffect(() => {
    if (typeof window === 'undefined') return
    let closed = false
    let source: EventSource | null = null
    let fallbackTimer: number | null = null

    const handleSnapshot = (data: RealtimeSnapshot) => {
      if (closed) return
      setConnected(true)
      setLastSync(data.serverTime || new Date().toISOString())
      setSnapshot(data)
      const key = `${data.revision}:${data.community?.posts ?? ''}:${data.community?.reports ?? ''}`
      if (key !== lastRevisionRef.current) {
        lastRevisionRef.current = key
        onSyncRef.current?.(data)
      }
    }

    const pollOnce = async () => {
      try {
        const res = await fetch('/api/realtime', { cache: 'no-store' })
        if (!res.ok) throw new Error('offline')
        const data = await res.json() as RealtimeSnapshot
        handleSnapshot(data)
      } catch {
        if (!closed) setConnected(false)
      }
    }

    if (typeof EventSource !== 'undefined') {
      source = new EventSource('/api/realtime?mode=stream')
      source.addEventListener('sync', (event) => {
        try {
          handleSnapshot(JSON.parse((event as MessageEvent).data) as RealtimeSnapshot)
        } catch { /* Ignore malformed frame. */ }
      })
      source.addEventListener('heartbeat', (event) => {
        try {
          const payload = JSON.parse((event as MessageEvent).data) as { serverTime?: string }
          setConnected(true)
          if (payload.serverTime) setLastSync(payload.serverTime)
        } catch { /* Ignore malformed heartbeat. */ }
      })
      source.onerror = () => {
        if (!closed) setConnected(false)
      }
    } else {
      void pollOnce()
      fallbackTimer = window.setInterval(() => { void pollOnce() }, 10_000)
    }

    const onVisible = () => {
      if (document.visibilityState === 'visible') void pollOnce()
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      closed = true
      source?.close()
      if (fallbackTimer !== null) window.clearInterval(fallbackTimer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  return { connected, lastSync, snapshot }
}
