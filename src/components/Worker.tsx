import { cx } from '../lib/cx'
import { HATS, PERSON, POSES, TINTS, type Hat, type Pose, type Tint } from '../lib/doodles'

function HatPaths({ hat, width }: { hat: Hat; width: number }) {
  const shape = HATS[hat]
  return (
    <>
      {shape.fill?.map((d) => <path key={d} d={d} fill="#ffffff" stroke="currentColor" strokeWidth={width} strokeLinejoin="round" />)}
      {shape.ink?.map((d) => <path key={d} d={d} fill="currentColor" stroke="currentColor" strokeWidth={width} strokeLinejoin="round" />)}
      {shape.stroke?.map((d) => <path key={d} d={d} fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" />)}
    </>
  )
}

/**
 * A stick worker in the same hand-drawn family as `Person`, with a pose for the
 * job at hand. Decorative: the workshop's labels and status text carry meaning.
 */
export function Worker({ pose = 'idle', size = 42, hat = 'none', tint = 'paper', className }: { pose?: Pose; size?: number; hat?: Hat; tint?: Tint; className?: string }) {
  const t = TINTS[tint]
  const w = 2.2
  return (
    <span aria-hidden="true" className={cx('ws-worker relative inline-block shrink-0 text-[var(--color-panel-text)]', className)} style={{ width: size, height: (size * 64) / 56 }}>
      <svg viewBox="-8 -4 56 64" className="absolute inset-0 h-full w-full overflow-visible">
        <path d={PERSON.legs} stroke="currentColor" strokeWidth={w} strokeLinecap="round" fill="none" />
        <path d={POSES[pose].arms} stroke="currentColor" strokeWidth={w} strokeLinecap="round" fill="none" />
        <path d={PERSON.body} fill={t.body} stroke="currentColor" strokeWidth={w} strokeLinejoin="round" />
        <path d={PERSON.head} fill={t.head} stroke="currentColor" strokeWidth={w} />
        <path d={PERSON.eyes} fill="currentColor" />
        <HatPaths hat={hat} width={w} />
      </svg>
    </span>
  )
}
