import { Bubble, Doodle, Person } from './Doodle'

function Machine({ label, os }: { label: string; os: string }) {
  return (
    <div className="w-[42%] max-w-[180px]">
      <div className="rounded-[14px] border-[3px] border-ink bg-card p-1.5 shadow-[var(--shadow-offset-sm)]">
        <div className="rounded-[8px] border-2 border-ink bg-paper-2 px-2 py-2.5">
          <div className="flex items-center gap-2">
            <Person size={24} hat="beanie" tint="paper" waddle delay={0.2} />
            <div className="flex-1 space-y-1" aria-hidden="true">
              <span className="block h-1.5 w-full rounded bg-ink/20" />
              <span className="block h-1.5 w-2/3 rounded bg-ink/20" />
            </div>
          </div>
          <div className="mt-2 flex items-center justify-between font-mono text-[0.5rem] text-graphite uppercase">
            <span>{os}</span>
            <span>{label}</span>
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="mx-auto h-2 w-8 border-x-2 border-b-2 border-ink" />
      <div aria-hidden="true" className="mx-auto h-1.5 w-16 rounded-full bg-ink/20" />
    </div>
  )
}

/**
 * The hero drawing: a source machine, a Markdown backup, a review checkpoint and
 * a target machine, with a little person carrying the file across. Decorative;
 * the hero text carries the meaning.
 */
export function MigrationScene({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cxScene(className)}>
      <div className="faint-grid absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute inset-x-[12%] bottom-[30%] h-[2px] border-t-2 border-dashed border-ink/25" />

      <div className="absolute top-[8%] left-1/2 w-[68%] -translate-x-1/2 sm:w-[54%]">
        <div className="relative flex flex-col items-center">
          <div className="animate-bob">
            <Doodle kind="doc" size={104} boil />
          </div>
          <span className="mt-1 rounded-full border-2 border-ink bg-card px-2 py-0.5 font-mono text-[0.5625rem] font-semibold tracking-wide uppercase">
            backup.md
          </span>
        </div>
        <div className="mx-auto mt-3 h-5 w-[46%] animate-shadow-pulse rounded-[50%] bg-[radial-gradient(closest-side,rgb(17_17_17/0.22),rgb(17_17_17/0.10)_70%,transparent)]" />
      </div>

      <div className="absolute bottom-[16%] left-[3%] sm:left-[5%]">
        <Machine label="source" os="Windows" />
      </div>
      <div className="absolute bottom-[16%] right-[3%] sm:right-[5%]">
        <Machine label="target" os="Linux" />
      </div>

      <div className="absolute bottom-[17%] left-[35%] flex flex-col items-center" style={{ maxWidth: '30%' }}>
        <Bubble tail="center" className="mb-1 scale-[0.82] sm:scale-100">
          review the plan
        </Bubble>
        <Person size={38} hat="cap" tint="accent" accessory="crate" waddle boil />
      </div>

      <span className="absolute bottom-[9%] left-1/2 flex -translate-x-1/2 items-center gap-1 font-mono text-[0.5625rem] tracking-wide text-graphite uppercase">
        <Doodle kind="arrow" size={22} />
        you move the file
      </span>

      <span className="absolute bottom-[47%] left-[6%] font-mono text-[0.5625rem] tracking-[0.14em] text-graphite uppercase">scan</span>
      <span className="absolute right-[7%] bottom-[47%] font-mono text-[0.5625rem] tracking-[0.14em] text-graphite uppercase">install</span>
    </div>
  )
}

function cxScene(className?: string) {
  return ['relative h-full min-h-[300px] w-full overflow-hidden rounded-[var(--radius-lg)] border-[3px] border-ink bg-paper', className].filter(Boolean).join(' ')
}
