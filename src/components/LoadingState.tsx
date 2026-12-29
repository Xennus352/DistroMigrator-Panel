import { Sparkles } from 'lucide-react'
import { Card } from './UI'

export function ForumSkeleton({ label = 'Loading community stories…' }: { label?: string }) {
  return (
    <div className="grid gap-4" aria-busy="true" aria-label={label}>
      <div className="flex items-center gap-2.5 rounded-2xl border border-accent/20 bg-card/80 px-4 py-3 text-xs font-semibold text-graphite">
        <span className="relative flex size-2.5 shrink-0">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
          <span className="relative inline-flex size-2.5 rounded-full bg-accent" />
        </span>
        <Sparkles className="size-3.5 text-accent" aria-hidden="true" />
        <span>{label}</span>
      </div>
      {[0, 1, 2].map((idx) => (
        <Card key={idx} className="overflow-hidden p-5">
          <div className="animate-pulse">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-2.5">
                <div className="h-5 w-20 rounded-full bg-ink/10" />
                <div className="h-6 w-56 rounded-lg bg-ink/15 sm:w-72" />
              </div>
              <div className="h-4 w-20 rounded-md bg-ink/10" />
            </div>
            <div className="mt-3 h-3.5 w-44 rounded-md bg-ink/10" />
            <div className="mt-5 space-y-2.5">
              <div className="h-3.5 w-full rounded-md bg-ink/10" />
              <div className="h-3.5 w-11/12 rounded-md bg-ink/10" />
              <div className="h-3.5 w-2/3 rounded-md bg-ink/10" />
            </div>
            <div className="mt-5 flex gap-3 border-t border-ink/10 pt-4">
              <div className="h-4 w-14 rounded-md bg-ink/10" />
              <div className="h-4 w-16 rounded-md bg-ink/10" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  )
}

export function AdminSkeleton({ label = 'Loading panel management…' }: { label?: string }) {
  return (
    <div className="grid gap-6 py-8" aria-busy="true" aria-label={label}>
      <div className="flex items-center gap-3">
        <span className="relative flex size-3 shrink-0">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
          <span className="relative inline-flex size-3 rounded-full bg-accent" />
        </span>
        <span className="font-display text-lg font-bold text-ink">{label}</span>
      </div>
      <div className="grid animate-pulse gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Card key={i} className="p-5">
            <div className="h-3.5 w-24 rounded bg-ink/10" />
            <div className="mt-3 h-8 w-20 rounded-lg bg-ink/15" />
          </Card>
        ))}
      </div>
      <Card className="animate-pulse p-6">
        <div className="h-5 w-48 rounded bg-ink/15" />
        <div className="mt-4 space-y-3">
          <div className="h-10 w-full rounded-xl bg-ink/10" />
          <div className="h-10 w-full rounded-xl bg-ink/10" />
          <div className="h-20 w-full rounded-xl bg-ink/10" />
        </div>
      </Card>
    </div>
  )
}

export function LoadMoreSkeleton({ label = 'Loading more…' }: { label?: string }) {
  return (
    <div className="flex w-full flex-col items-center gap-3 py-3" aria-busy="true">
      <div className="inline-flex items-center gap-2.5 rounded-full border border-accent/25 bg-card px-4 py-2 text-xs font-semibold text-ink shadow-xs">
        <span className="relative flex size-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
          <span className="relative inline-flex size-2 rounded-full bg-accent" />
        </span>
        <span>{label}</span>
      </div>
      <Card className="w-full animate-pulse p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="h-4 w-32 rounded bg-ink/12" />
          <div className="h-3.5 w-16 rounded bg-ink/10" />
        </div>
        <div className="mt-3 h-3.5 w-5/6 rounded bg-ink/10" />
      </Card>
    </div>
  )
}
