import { Search } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'

import { useLang } from '../lib/i18n'
import { searchDocs } from '../lib/docs'
import { Inline } from './docs/Inline'
import { Modal } from './Overlay'

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const resultsRef = useRef<Array<HTMLButtonElement | null>>([])
  const navigate = useNavigate()
  const { t } = useLang()
  const results = useMemo(() => searchDocs(query), [query])

  useEffect(() => {
    if (open) setQuery('')
  }, [open])

  const go = (href: string) => {
    onClose()
    navigate(href)
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      className="sm:max-w-2xl"
      title={t('Search guides', 'လမ်းညွှန် ရှာရန်')}
      description={t('Titles, sections and guides. No account, no remote service.', 'ခေါင်းစဉ်၊ အပိုင်းနဲ့ လမ်းညွှန်တွေ။ အကောင့်မလို၊ ပြင်ပ ဝန်ဆောင်မှုမလို။')}
    >
      <div className="mt-2">
        <label htmlFor="docs-search" className="sr-only">
          {t('Search guides', 'လမ်းညွှန် ရှာရန်')}
        </label>
        <div className="flex items-center gap-2 rounded-[var(--radius-md)] border-[2.5px] border-ink bg-card px-3">
          <Search className="size-4 shrink-0 text-graphite" strokeWidth={2.5} aria-hidden="true" />
          <input
            ref={inputRef}
            id="docs-search"
            data-autofocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('Scan, WinGet, backup format…', 'Scan၊ WinGet၊ backup ပုံစံ…')}
            autoComplete="off"
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                resultsRef.current[0]?.focus()
              }
            }}
            className="h-12 min-w-0 flex-1 bg-transparent text-[1rem] text-ink outline-none placeholder:text-pencil"
          />
        </div>
        <div className="mt-4 max-h-[50svh] overflow-y-auto" aria-live="polite">
          {!query.trim() ? (
            <p className="px-1 py-4 text-[0.9375rem] text-graphite">
              {t('Type a word to search the guides. Open any result with the keyboard.', 'စကားလုံးတစ်လုံး ရိုက်ပြီး လမ်းညွှန်တွေကို ရှာပါ။ ရလဒ်တွေကို ကီးဘုတ်နဲ့ ဖွင့်နိုင်ပါတယ်။')}
            </p>
          ) : results.length === 0 ? (
            <p className="px-1 py-4 text-[0.9375rem] text-graphite">
              {t('No guide matches', 'လမ်းညွှန် မကိုက်ညီပါ')} “{query}”.{' '}
              {t('Try a manager name, an error, or', 'manager နာမည်၊ error ဒါမှမဟုတ်')}{' '}
              <button type="button" className="ink-link font-semibold" onClick={() => setQuery('install')}>
                install
              </button>
              .
            </p>
          ) : (
            <ul className="flex flex-col gap-1">
              {results.map((result, i) => (
                <li key={result.href}>
                  <button
                    type="button"
                    ref={(el) => {
                      resultsRef.current[i] = el
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                        e.preventDefault()
                        const next = e.key === 'ArrowDown' ? i + 1 : i - 1
                        if (next < 0) inputRef.current?.focus()
                        else resultsRef.current[next]?.focus()
                      }
                    }}
                    onClick={() => go(result.href)}
                    className="flex w-full flex-col items-start gap-0.5 rounded-[10px] px-3 py-2 text-left hover:bg-paper-2 focus-visible:bg-paper-2"
                  >
                    <span className="font-semibold text-ink">
                      <Inline text={result.title} />
                    </span>
                    <span className="text-[0.78rem] text-graphite">
                      {result.context}
                      {' · '}
                      <span className="font-mono">{result.href}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <p className="mt-3 border-t border-ink/10 pt-3 text-[0.75rem] text-graphite">
          {t('Press', 'ပိတ်ဖို့')} <kbd className="rounded border border-ink/25 bg-paper-2 px-1 font-mono">Esc</kbd> {t('to close.', 'နှိပ်ပါ။')}
        </p>
      </div>
    </Modal>
  )
}
