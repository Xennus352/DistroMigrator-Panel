import { LoaderCircle } from 'lucide-react'
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router'

import { cx } from '../lib/cx'

export type Variant = 'ink' | 'paper' | 'ghost' | 'danger'
export type Size = 'sm' | 'md' | 'lg'
export type Force = 'hover' | 'focus' | 'pressed'

const base =
  'round relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full border font-sans font-semibold tracking-[-0.01em] transition-all duration-[var(--duration-fast)] ease-[var(--ease-out-soft)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45'

export const variants: Record<Variant, string> = {
  ink: 'border-ink bg-ink text-on-ink shadow-[var(--shadow-offset-sm)] hover:-translate-y-0.5 hover:opacity-92 hover:shadow-[var(--shadow-offset-hover)]',
  paper: 'border-ink/14 bg-card text-ink shadow-[var(--shadow-offset-sm)] hover:-translate-y-0.5 hover:border-ink/25 hover:bg-card-hover hover:shadow-[var(--shadow-offset-hover)]',
  ghost: 'border-transparent bg-transparent text-ink-2 hover:bg-ink/6 hover:text-ink',
  danger: 'border-alert/30 bg-alert/8 text-alert hover:border-alert/50 hover:bg-alert/14',
}

export const sizes: Record<Size, string> = {
  sm: 'h-9 px-3.5 text-[0.8125rem]',
  md: 'h-10 px-5 text-[0.875rem]',
  lg: 'h-11 px-6 text-[0.9375rem]',
}

type Extra = { variant?: Variant; size?: Size; icon?: ReactNode; force?: Force }
type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & Extra & { loading?: boolean }

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'ink', size = 'md', loading, icon, className, children, disabled, force, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      data-force={force}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cx(base, variants[variant], sizes[size], className)}
      {...rest}
    >
      {loading ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : icon}
      {children}
    </button>
  )
})

export function ButtonLink({ variant = 'ink', size = 'md', className, children, icon, force, ...rest }: LinkProps & Extra) {
  return (
    <Link data-force={force} className={cx(base, variants[variant], sizes[size], className)} {...rest}>
      {icon}
      {children}
    </Link>
  )
}

export function ButtonAnchor({ variant = 'paper', size = 'sm', className, children, icon, force, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement> & Extra) {
  return (
    <a data-force={force} className={cx(base, variants[variant], sizes[size], className)} {...rest}>
      {icon}
      {children}
    </a>
  )
}

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  'aria-label': string
  tone?: 'paper' | 'ink' | 'ghost'
  force?: Force
  size?: 'md' | 'lg'
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { className, tone = 'paper', force, size = 'md', type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      data-force={force}
      className={cx(
        'round inline-grid shrink-0 place-items-center rounded-full border transition-all duration-[var(--duration-fast)] active:scale-95 disabled:opacity-40',
        size === 'md' ? 'size-9' : 'size-11',
        tone === 'paper' && 'border-ink/12 bg-card text-ink hover:border-ink/25 hover:bg-paper',
        tone === 'ink' && 'border-ink bg-ink text-on-ink hover:opacity-90',
        tone === 'ghost' && 'border-transparent text-ink-2 hover:bg-ink/6 hover:text-ink',
        className,
      )}
      {...rest}
    />
  )
})
