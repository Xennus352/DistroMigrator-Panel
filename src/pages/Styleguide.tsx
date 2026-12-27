import type { ReactNode } from 'react'

import { Button, type Variant } from '../components/Button'
import { Callout } from '../components/Callout'
import { CommandBlock } from '../components/CommandBlock'
import { Doodle, Person } from '../components/Doodle'
import { NextSteps } from '../components/NextSteps'
import { RelatedLinks } from '../components/RelatedLinks'
import { Card, Container, Kbd, PageHeader, SectionTitle, Tag } from '../components/UI'
import { Logo } from '../components/Wordmark'
import type { DoodleKind } from '../lib/doodles'
import { nextStepsFor } from '../content/journeys'
import { useDocumentTitle } from '../lib/useDocumentTitle'

const SWATCHES = [
  ['page', '#f3efe6', 'Warm paper ground'],
  ['paper', '#ebe6da', 'Frames and sketch background'],
  ['card', '#fcf9f2', 'Cards, bubbles, inputs'],
  ['ink', '#171a1f', 'Lines, text, primary buttons'],
  ['accent', '#086579', 'Links, focus, technical labels'],
  ['accent-bright', '#0fbcd6', 'Cinematic cyan highlight'],
  ['accent-2', '#6553d8', 'Blueprint violet accent'],
  ['accent-3', '#1f9d8d', 'Verified / restore teal'],
  ['panel', '#0a1018', 'Cinematic stage & code panels'],
  ['alert', '#a3261b', 'Warnings and errors'],
] as const

const DOODLES: DoodleKind[] = ['doc', 'terminal', 'box', 'disk', 'arrow', 'check', 'folder']

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 border-t-[3px] border-ink pt-8 pb-14">
      <SectionTitle>{title}</SectionTitle>
      <div className="mt-6">{children}</div>
    </section>
  )
}

export function Styleguide() {
  useDocumentTitle('Style tile')
  return (
    <Container>
      <PageHeader
        title="Design Board & Style Tile"
        intro="The preserved DistroMigrator brand identity, live CSS design tokens, bilingual typography, sample components, and cinematic scroll-story direction."
      />

      <Section id="identity" title="Preserved Logo & Brand Identity">
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="flex flex-col items-start justify-between gap-4 p-6">
            <Logo />
            <div className="flex items-center gap-4">
              <img src="/brand/logo-v2.svg" alt="DistroMigrator vector mark" className="size-16 rounded-[var(--radius-sm)] border-2 border-ink bg-page p-2" />
              <div className="text-[0.8125rem] text-graphite">
                <p className="font-bold text-ink">Authoritative SVG Master</p>
                <p className="font-mono">/brand/logo-v2.svg · preserved untouched</p>
              </div>
            </div>
          </Card>
          <div className="rounded-[var(--radius-lg)] border-[2.5px] border-ink bg-panel p-6 text-panel-text shadow-[var(--shadow-offset)]">
            <p className="font-mono text-[0.7rem] font-bold tracking-wider text-accent-bright uppercase">Cinematic Stage Direction</p>
            <p className="mt-2 font-display text-[1.6rem] leading-tight font-black">Midnight Navy + Cyan Blueprint Optical Lighting</p>
            <p className="mt-2 text-[0.875rem] leading-relaxed text-panel-muted">
              5-beat piecewise scroll story (3 content scenes + 2 isolated transition beats) paired with warm paper/ink documentation below the fold.
            </p>
          </div>
        </div>
      </Section>

      <Section id="colours" title="Colours">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {SWATCHES.map(([name, hex, use]) => (
            <li key={name}>
              <div className="h-20 rounded-[var(--radius-md)] border-[2.5px] border-ink" style={{ background: hex }} />
              <p className="mt-2 text-[0.875rem] font-semibold">{name}</p>
              <p className="font-mono text-[0.75rem] text-graphite">{hex}</p>
              <p className="text-[0.75rem] text-graphite">{use}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="type" title="Type">
        <div className="flex flex-col gap-4">
          <p className="font-display text-[4.5rem] leading-[0.9] font-black">Display heading</p>
          <p className="font-display text-[2.25rem] leading-none font-black">Section heading</p>
          <p className="max-w-[68ch] text-[1.0625rem] leading-[1.72] text-ink-2">
            Documentation body: Inter at 17 px with a 1.72 line height and a measure capped near 72 characters. <a className="ink-link font-semibold text-accent" href="#type">Inline link</a> and <code className="rounded border border-ink/20 bg-paper-2 px-1 font-mono text-[0.9em]">inline code</code>.
          </p>
          <p className="font-mono text-[0.75rem] tracking-[0.12em] text-graphite uppercase">Mono label · v0.1.0</p>
        </div>
      </Section>

      <Section id="buttons" title="Buttons and tags">
        <div className="flex flex-wrap items-end gap-4">
          {(['ink', 'paper', 'ghost', 'danger'] as Variant[]).map((variant) => (
            <Button key={variant} variant={variant}>
              {variant}
            </Button>
          ))}
          <Tag>Paper tag</Tag>
          <Tag tone="ink">Ink tag</Tag>
          <Tag tone="accent">Accent tag</Tag>
          <Kbd>Ctrl K</Kbd>
        </div>
      </Section>

      <Section id="commands" title="Code block">
        <p className="mb-4 max-w-[65ch] text-[0.9375rem] leading-relaxed text-graphite">
          Used for file samples such as the Markdown backup. The site does not teach terminal commands; installation is done with the EXE, DEB and AppImage installers.
        </p>
        <CommandBlock label="backup.md" prompt={false} lines={['# DistroMigrator backup', '', '## System packages', '', '### pacman', '', 'git, neovim']} />
      </Section>

      <Section id="callouts" title="Callouts">
        <div className="flex flex-col gap-3">
          <Callout tone="note" title="Note">A quiet piece of context.</Callout>
          <Callout tone="warning" title="Warning">Something that can go wrong, with an icon and a label rather than colour alone.</Callout>
          <Callout tone="verify" title="Verify">A check worth doing before continuing.</Callout>
        </div>
      </Section>

      <Section id="doodles" title="Doodles">
        <div className="flex flex-wrap items-end gap-8">
          {DOODLES.map((kind) => (
            <div key={kind} className="flex flex-col items-center gap-1">
              <Doodle kind={kind} size={64} boil />
              <span className="font-mono text-[0.6875rem] text-graphite">{kind}</span>
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-end gap-6">
          <Person size={44} />
          <Person size={44} hat="beanie" accessory="crate" waddle boil />
          <Person size={44} tint="accent" accessory="glasses" waddle />
          <Person size={44} tint="ink" hat="top" accessory="umbrella" waddle />
          <Person size={44} tint="smudge" hat="cap" flip waddle />
        </div>
      </Section>

      <Section id="links" title="Related links">
        <RelatedLinks
          items={[
            { href: '/docs/backup-format', label: 'Backup format' },
            { href: '/compatibility', label: 'Compatibility' },
            { href: '/walkthrough', label: 'Walkthrough' },
          ]}
        />
      </Section>

      <NextSteps items={nextStepsFor('/styleguide')} />
    </Container>
  )
}
