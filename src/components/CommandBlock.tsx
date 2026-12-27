import { TriangleAlert } from 'lucide-react'

import type { CodeLine } from '../lib/docs'
import { cx } from '../lib/cx'
import { CopyButton } from './CopyButton'

type Line = { text: string; command: boolean; note?: string }

function normalize(line: CodeLine, prompt: boolean): Line {
  if (typeof line === 'string') {
    const command = prompt && line.trim() !== '' && !line.trimStart().startsWith('#')
    return { text: line, command, note: undefined }
  }
  return { text: line.cmd, command: prompt, note: line.note }
}

/**
 * A terminal-style panel. Each command line can be copied on its own, and the
 * title bar copies the whole block without the comments or `$` prompts.
 */
export function CommandBlock({
  label,
  lines,
  notice,
  prompt = true,
  className,
}: {
  label?: string
  lines: CodeLine[]
  notice?: string
  prompt?: boolean
  className?: string
}) {
  const rows = lines.map((line) => normalize(line, prompt))
  const shell = label ?? 'shell'
  const promptSymbol = /powershell/i.test(shell) ? 'PS>' : '$'
  const blockText = prompt
    ? rows
        .filter((r) => r.command)
        .map((r) => r.text)
        .join('\n')
    : rows.map((r) => r.text).join('\n')

  return (
    <figure className={cx('overflow-hidden rounded-[var(--radius-md)] border-[2.5px] border-ink bg-panel text-panel-text shadow-[var(--shadow-offset)]', className)}>
      <figcaption className="flex flex-wrap items-center justify-between gap-2 border-b border-panel-line bg-panel-2 px-3 py-2">
        <span className="font-mono text-[0.75rem] font-medium tracking-wide text-panel-muted">{shell}</span>
        <CopyButton text={blockText} label="Copy all" tone="dark" />
      </figcaption>
      {notice && (
        <p className="flex items-start gap-2 border-b border-panel-line bg-[#2a1d17] px-3 py-2 text-[0.8125rem] leading-snug text-[#f6d5b8]">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" strokeWidth={2.25} aria-hidden="true" />
          <span>{notice}</span>
        </p>
      )}
      <ol className="overflow-x-auto py-2 font-mono text-[0.8125rem] leading-[1.8]">
        {rows.map((row, i) => (
          <li key={i} className="group flex items-start gap-2 px-2 hover:bg-white/[0.04]">
            <span aria-hidden="true" className="w-6 shrink-0 pt-0.5 text-right text-[0.6875rem] text-panel-line select-none">
              {i + 1}
            </span>
            <span aria-hidden="true" className={cx('w-6 shrink-0 pt-0.5 text-[0.6875rem] select-none', row.command ? 'text-accent-bright' : 'text-panel-line')}>
              {row.command ? promptSymbol : ''}
            </span>
            <div className="min-w-0 flex-1">
              <code
                className={cx(
                  'cmd-code block whitespace-pre-wrap break-words selection:bg-[var(--color-code-select)] selection:text-[var(--color-panel)]',
                  row.command || !prompt ? 'text-panel-text' : 'text-panel-muted',
                )}
              >
                {row.text || ' '}
              </code>
              {row.note && <p className="mt-0.5 mb-1 font-sans text-[0.75rem] leading-snug text-panel-muted">{row.note}</p>}
            </div>
            {prompt && row.command ? (
              <CopyButton
                text={row.text}
                label={prompt ? 'Copy this line' : 'Copy line'}
                compact
                tone="dark"
                className="mt-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
              />
            ) : (
              <span className="size-8 shrink-0" aria-hidden="true" />
            )}
          </li>
        ))}
      </ol>
    </figure>
  )
}
