import { changelog, faqGroups, limitations, license, managers } from '../content'
import { DOCS } from '../content/docs'
import { legalCopy } from '../content/legal'

export type CodeLine = string | { cmd: string; note?: string }

export type CalloutTone = 'note' | 'warning' | 'verify'

export type DocBlock =
  | { kind: 'p'; text: string }
  | { kind: 'h2'; text: string; id?: string }
  | { kind: 'h3'; text: string; id?: string }
  | { kind: 'ul'; items: string[] }
  | { kind: 'ol'; items: string[] }
  | { kind: 'code'; label?: string; lines: CodeLine[]; notice?: string; prompt?: boolean }
  | { kind: 'callout'; tone: CalloutTone; title: string; text: string }
  | { kind: 'table'; head: string[]; rows: string[][]; caption?: string }
  | { kind: 'related'; items: RelatedLink[] }

export type RelatedLink = { href: string; label: string }

export type DocGroupId = 'install' | 'migrate' | 'reference' | 'help'

export type DocPage = {
  slug: string
  title: string
  description: string
  group: DocGroupId
  blocks: DocBlock[]
  related?: RelatedLink[]
}

export type DocGroup = { id: DocGroupId; title: string; note: string }

export const DOC_GROUPS: DocGroup[] = [
  { id: 'install', title: 'Install', note: 'Get the app onto the machine you are migrating from or to.' },
  { id: 'migrate', title: 'Migrate', note: 'Scan, export, import and review a migration.' },
  { id: 'reference', title: 'Reference', note: 'The backup schema and how each package manager behaves.' },
  { id: 'help', title: 'Help', note: 'Recover from the problems people actually hit.' },
]

export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

export type TocEntry = { id: string; text: string; level: 2 | 3 }

export function tocFor(doc: DocPage): TocEntry[] {
  const out: TocEntry[] = []
  for (const block of doc.blocks) {
    if (block.kind === 'h2') out.push({ id: block.id ?? slugify(block.text), text: block.text, level: 2 })
    if (block.kind === 'h3') out.push({ id: block.id ?? slugify(block.text), text: block.text, level: 3 })
  }
  return out
}

export function docsInGroup(group: DocGroupId) {
  return DOCS.filter((d) => d.group === group)
}

export function getDoc(slug: string) {
  return DOCS.find((d) => d.slug === slug)
}

export function docHref(doc: DocPage) {
  return `/docs/${doc.slug}`
}

export function prevNext(slug: string) {
  const i = DOCS.findIndex((d) => d.slug === slug)
  if (i === -1) return { prev: undefined, next: undefined }
  return { prev: DOCS[i - 1], next: DOCS[i + 1] }
}

export type SearchEntry = { href: string; title: string; context: string; text: string }

const PAGE_ENTRIES: SearchEntry[] = [
  {
    href: '/walkthrough',
    title: 'Walkthrough',
    context: 'Guides',
    text: 'One guided migration from the compatibility check to reviewing what was restored, one step at a time.',
  },
  {
    href: '/downloads',
    title: 'Downloads',
    context: 'Page',
    text: 'Installers for Windows and Linux. The 0.1.0 builds are local, unsigned and not published. Windows x64 setup EXE, Linux x64 DEB and AppImage. Checksums, signing status and which file to pick.',
  },
  {
    href: '/compatibility',
    title: 'Compatibility',
    context: 'Page',
    text: [
      'Which system families and package managers can be scanned, and what compatibility does not promise.',
      ...managers.map((row) => `${row.family}: ${row.managers}. ${row.note}`),
      ...limitations,
    ].join(' '),
  },
  {
    href: '/changelog',
    title: 'Changelog',
    context: 'Page',
    text: `Development build notes. ${changelog.entries
      .map((entry) => `${entry.version}, ${entry.date}. ${entry.summary} ${entry.notes.join(' ')} ${entry.verification.join(' ')}`)
      .join(' ')}`,
  },
  {
    href: '/license',
    title: 'License',
    context: 'Page',
    text: license.body.join(' '),
  },
]

const FAQ_ENTRIES: SearchEntry[] = faqGroups.flatMap((group) =>
  group.items.map((item) => ({
    href: `/faq#${item.id}`,
    title: item.q,
    context: `FAQ · ${group.title}`,
    text: item.a,
  })),
)

const LEGAL_ENTRIES: SearchEntry[] = (['terms', 'privacy'] as const).flatMap((kind) => {
  const doc = legalCopy.en[kind]
  return [
    { href: `/${kind}`, title: doc.title, context: 'Legal', text: `${doc.intro} ${doc.summary}` },
    ...doc.sections.map((section) => ({
      href: `/${kind}#${section.id}`,
      title: section.title,
      context: doc.title,
      text: [...section.body, ...(section.bullets ?? [])].join(' '),
    })),
  ]
})

export const SEARCH_INDEX: SearchEntry[] = [
  ...PAGE_ENTRIES,
  ...FAQ_ENTRIES,
  ...LEGAL_ENTRIES,
  ...DOCS.flatMap((doc) => [
    { href: docHref(doc), title: doc.title, context: 'Guide', text: doc.description },
    ...tocFor(doc).map((entry) => ({
      href: `${docHref(doc)}#${entry.id}`,
      title: entry.text,
      context: doc.title,
      text: entry.text,
    })),
  ]),
]

export function searchDocs(query: string) {
  const q = query.trim().toLowerCase()
  if (!q) return []
  const terms = q.split(/\s+/)
  return SEARCH_INDEX.filter((entry) => {
    const haystack = `${entry.title} ${entry.context} ${entry.text}`.toLowerCase()
    return terms.every((t) => haystack.includes(t))
  }).slice(0, 12)
}
