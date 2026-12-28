import { useEffect, useState } from 'react'

export type ManagedContent = {
  $id: string
  kind: 'page' | 'guide' | 'download'
  slug: string
  status: 'draft' | 'published'
  data: Record<string, unknown>
}

export function useSiteContent() {
  const [items, setItems] = useState<ManagedContent[]>([])
  useEffect(() => {
    const controller = new AbortController()
    void fetch('/api/content', { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((result: { items?: ManagedContent[] } | null) => {
        if (Array.isArray(result?.items)) setItems(result.items)
      })
      .catch(() => undefined)
    return () => controller.abort()
  }, [])
  return items
}

export function pageCopy(items: ManagedContent[], slug: string) {
  const data = items.find((item) => item.kind === 'page' && item.slug === slug)?.data
  return {
    title: typeof data?.title === 'string' ? data.title : '',
    intro: typeof data?.intro === 'string' ? data.intro : '',
  }
}
