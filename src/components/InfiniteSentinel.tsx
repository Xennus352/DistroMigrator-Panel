import { Loader2 } from 'lucide-react'
import { useEffect, useRef } from 'react'

type InfiniteSentinelProps = {
  hasMore: boolean
  loading: boolean
  onLoadMore: () => void
  loadedCount: number
  totalCount?: number
  label?: string
}

export function InfiniteSentinel({
  hasMore,
  loading,
  onLoadMore,
  loadedCount,
  totalCount,
  label = 'items',
}: InfiniteSentinelProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null)
  const callbackRef = useRef(onLoadMore)
  callbackRef.current = onLoadMore

  useEffect(() => {
    if (!hasMore || loading) return
    const node = sentinelRef.current
    if (!node || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          callbackRef.current()
        }
      },
      { rootMargin: '240px 0px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [hasMore, loading, loadedCount])

  if (!hasMore) {
    if (loadedCount === 0) return null
    return (
      <p className="py-3 text-center text-xs text-graphite">
        Showing all {totalCount ?? loadedCount} {label}.
      </p>
    )
  }

  return (
    <div ref={sentinelRef} className="flex flex-col items-center justify-center gap-2 py-4">
      {loading ? (
        <span className="inline-flex items-center gap-2 text-xs font-semibold text-graphite">
          <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> Loading more {label}…
        </span>
      ) : (
        <button
          type="button"
          onClick={() => callbackRef.current()}
          className="rounded-full border border-ink/20 bg-card px-4 py-1.5 text-xs font-semibold text-ink hover:border-ink"
        >
          Load more {label} ({loadedCount}{totalCount ? ` / ${totalCount}` : ''})
        </button>
      )}
    </div>
  )
}
