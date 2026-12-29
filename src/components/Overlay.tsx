import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

import { cx } from '../lib/cx'
import { IconButton } from './Button'

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'

/** Traps Tab inside `ref`, closes on Escape, locks scroll and restores focus on close. */
export function useFocusTrap(open: boolean, ref: React.RefObject<HTMLElement | null>, onClose: () => void) {
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose
  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    const el = ref.current
    const first = el?.querySelector<HTMLElement>('[data-autofocus]') ?? el?.querySelector<HTMLElement>(FOCUSABLE)
    ;(first ?? el)?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        e.preventDefault()
        onCloseRef.current()
        return
      }
      if (e.key !== 'Tab' || !el) return
      const items = Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((n) => n.offsetParent !== null)
      if (!items.length) return
      const head = items[0]
      const tail = items[items.length - 1]
      if (!el.contains(document.activeElement)) {
        e.preventDefault()
        head.focus()
      } else if (e.shiftKey && document.activeElement === head) {
        e.preventDefault()
        tail.focus()
      } else if (!e.shiftKey && document.activeElement === tail) {
        e.preventDefault()
        head.focus()
      }
    }
    document.addEventListener('keydown', onKey, true)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey, true)
      document.body.style.overflow = overflow
      previous?.focus?.()
    }
  }, [open, ref])
}

type ModalProps = {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: ReactNode
  className?: string
  size?: 'md' | 'lg' | 'xl'
}

const MODAL_SIZE: Record<NonNullable<ModalProps['size']>, string> = {
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
  xl: 'sm:max-w-4xl lg:max-w-[920px]',
}

/**
 * Overlays unmount immediately on close. The enter transition is CSS only, so a
 * throttled or background tab can still close a dialog and release scroll.
 */
export function Modal(props: ModalProps) {
  return createPortal(props.open ? <ModalPanel {...props} /> : null, document.body)
}

function ModalPanel({ onClose, title, description, children, className, size = 'md' }: ModalProps) {
  const ref = useRef<HTMLDivElement>(null)
  const id = useId()
  useFocusTrap(true, ref, onClose)
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <div aria-hidden="true" className="animate-fade absolute inset-0 bg-black/60 backdrop-blur-xs" onClick={onClose} />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-t`}
        aria-describedby={description ? `${id}-d` : undefined}
        tabIndex={-1}
        className={cx(
          'animate-pop relative flex max-h-[90svh] w-full flex-col overflow-hidden rounded-t-2xl border border-ink/20 bg-card text-ink shadow-2xl focus:outline-none sm:rounded-2xl',
          MODAL_SIZE[size],
          className,
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-ink/10 px-5 py-4 sm:px-7 sm:py-5">
          <div className="min-w-0">
            <h2 id={`${id}-t`} className="font-display text-2xl leading-tight font-bold sm:text-[1.75rem]">
              {title}
            </h2>
            {description && (
              <p id={`${id}-d`} className="mt-1 text-sm text-graphite">
                {description}
              </p>
            )}
          </div>
          <IconButton aria-label="Close" tone="ghost" onClick={onClose}>
            <X className="size-5" strokeWidth={2.5} />
          </IconButton>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-7 sm:py-5">
          {children}
        </div>
      </div>
    </div>
  )
}

/** A side drawer for the mobile menu. */
export function Drawer({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  return createPortal(open ? <DrawerPanel onClose={onClose} title={title}>{children}</DrawerPanel> : null, document.body)
}

function DrawerPanel({ onClose, title, children }: { onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const id = useId()
  useFocusTrap(true, ref, onClose)
  return (
    <div className="fixed inset-0 z-[80]">
      <div aria-hidden="true" className="animate-fade absolute inset-0 bg-ink/40" onClick={onClose} />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        className="paper-grain animate-drawer absolute inset-y-0 right-0 flex w-[min(86vw,360px)] flex-col border-l-[3px] border-ink p-5"
      >
        <div className="mb-6 flex items-center justify-between">
          <h2 id={id} className="font-display text-[1.75rem] leading-none font-black">
            {title}
          </h2>
          <IconButton aria-label="Close menu" tone="ghost" onClick={onClose}>
            <X className="size-5" strokeWidth={2.75} />
          </IconButton>
        </div>
        {children}
      </div>
    </div>
  )
}
