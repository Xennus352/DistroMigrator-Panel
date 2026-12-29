import { useCallback, useEffect, useState } from 'react'
import { useRealtimeSync } from './realtime'

export type ManagedContent = {
  $id: string
  kind: 'page' | 'guide' | 'download' | 'app'
  slug: string
  status: 'draft' | 'published'
  data: Record<string, unknown>
}

export function useSiteContent() {
  const [items, setItems] = useState<ManagedContent[]>([])

  const refresh = useCallback((signal?: AbortSignal) => {
    void fetch('/api/content', { signal, cache: 'no-store' })
      .then((response) => response.ok ? response.json() : null)
      .then((result: { items?: ManagedContent[] } | null) => {
        if (Array.isArray(result?.items)) setItems(result.items)
      })
      .catch(() => undefined)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    refresh(controller.signal)
    return () => controller.abort()
  }, [refresh])

  useRealtimeSync(useCallback(() => {
    refresh()
  }, [refresh]))

  return items
}

export function pageCopy(items: ManagedContent[], slug: string) {
  const data = items.find((item) => item.kind === 'page' && item.slug === slug)?.data
  return {
    title: typeof data?.title === 'string' ? data.title : '',
    intro: typeof data?.intro === 'string' ? data.intro : '',
  }
}
