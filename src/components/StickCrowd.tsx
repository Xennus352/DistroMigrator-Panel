import { Person } from './Doodle'
import { cx } from '../lib/cx'
import type { Hat, Tint } from '../lib/doodles'

type Figure = { left: number; top: number; size: number; hat: Hat; tint: Tint; delay: number; duration: number; flip?: boolean }

const FIGURES: Figure[] = [
  { left: 2, top: 62, size: 30, hat: 'beanie', tint: 'paper', delay: 4, duration: 46, flip: true },
  { left: 16, top: 78, size: 26, hat: 'none', tint: 'smudge', delay: 26, duration: 62 },
  { left: 34, top: 58, size: 22, hat: 'cap', tint: 'paper', delay: 14, duration: 54 },
  { left: 58, top: 82, size: 28, hat: 'bucket', tint: 'accent', delay: 34, duration: 68, flip: true },
  { left: 72, top: 64, size: 24, hat: 'none', tint: 'ink', delay: 8, duration: 58 },
  { left: 88, top: 76, size: 30, hat: 'top', tint: 'paper', delay: 20, duration: 50, flip: true },
]

/**
 * Ambient line-art people carrying package boxes across a section. Decorative
 * only; with reduced motion they stand still and the animation stops.
 */
export function StickCrowd({ className, figures = FIGURES }: { className?: string; figures?: Figure[] }) {
  return (
    <div aria-hidden="true" className={cx('pointer-events-none absolute inset-0 overflow-hidden', className)}>
      {figures.map((f, i) => (
        <span
          key={i}
          className="absolute animate-migrate opacity-40"
          style={{
            left: `${f.left}%`,
            top: `${f.top}%`,
            animationDelay: `-${f.delay}s`,
            animationDuration: `${f.duration}s`,
          }}
        >
          <Person size={f.size} hat={f.hat} tint={f.tint} accessory="crate" waddle boil delay={(i % 5) * 0.22} flip={f.flip} />
        </span>
      ))}
    </div>
  )
}
