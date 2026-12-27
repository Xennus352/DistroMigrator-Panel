import type { RelatedLink } from '../lib/docs'

/**
 * The one migration sequence the site talks about. Every page links back into
 * this list, so the order cannot drift between the home page, the guides and
 * the walkthrough.
 */
export type JourneyStep = {
  id: string
  label: string
  to: string
  blurb: string
}

export const JOURNEY: JourneyStep[] = [
  { id: 'download', label: 'Download', to: '/downloads', blurb: 'Check the build status and pick the file for your machine.' },
  { id: 'install', label: 'Install', to: '/walkthrough#install-source', blurb: 'Verify the checksum, then install on the machine you are leaving.' },
  { id: 'scan', label: 'Scan', to: '/docs/scan-and-export', blurb: 'Read the package inventory the app can see.' },
  { id: 'export', label: 'Export', to: '/docs/backup-format', blurb: 'Write one Markdown file with readable sections and JSON blocks.' },
  { id: 'import', label: 'Import', to: '/docs/import-and-restore', blurb: 'Open the backup on the target and review the mappings.' },
  { id: 'verify', label: 'Verify', to: '/walkthrough#after', blurb: 'Apply the configuration yourself and confirm the machine works.' },
]

/** Hand-picked exits for each top-level route. Two or three, never a link farm. */
export const NEXT_STEPS: Record<string, RelatedLink[]> = {
  '/': [
    { href: '/downloads', label: 'Downloads' },
    { href: '/walkthrough', label: 'The walkthrough' },
    { href: '/docs', label: 'All guides' },
  ],
  '/downloads': [
    { href: '/docs/installation/windows', label: 'Windows installation' },
    { href: '/docs/installation/linux', label: 'Linux installation' },
    { href: '/faq#windows-warning', label: 'Why unsigned builds warn' },
    { href: '/changelog', label: 'What was checked in 0.1.0' },
  ],
  '/compatibility': [
    { href: '/docs/package-managers', label: 'Package manager details' },
    { href: '/faq#every-app', label: 'Will every app move?' },
    { href: '/walkthrough', label: 'Walk through a migration' },
  ],
  '/changelog': [
    { href: '/downloads', label: 'Downloads and build status' },
    { href: '/compatibility', label: 'What can move' },
    { href: '/docs/troubleshooting', label: 'Troubleshooting' },
  ],
  '/license': [
    { href: '/terms', label: 'Terms of use' },
    { href: '/privacy', label: 'Privacy policy' },
    { href: '/downloads', label: 'Downloads' },
  ],
  '/terms': [
    { href: '/privacy', label: 'Privacy policy' },
    { href: '/license', label: 'License' },
    { href: '/faq', label: 'FAQ' },
  ],
  '/privacy': [
    { href: '/terms', label: 'Terms of use' },
    { href: '/license', label: 'License' },
    { href: '/faq', label: 'FAQ' },
  ],
  '/styleguide': [
    { href: '/docs', label: 'Guides' },
    { href: '/downloads', label: 'Downloads' },
    { href: '/walkthrough', label: 'The walkthrough' },
  ],
  '/faq': [
    { href: '/docs/troubleshooting', label: 'Troubleshooting guide' },
    { href: '/compatibility', label: 'Compatibility' },
    { href: '/downloads', label: 'Downloads' },
  ],
  '/docs': [
    { href: '/walkthrough', label: 'The walkthrough' },
    { href: '/downloads', label: 'Downloads' },
    { href: '/faq', label: 'FAQ' },
  ],
  '/walkthrough': [
    { href: '/downloads', label: 'Downloads' },
    { href: '/docs', label: 'Guides' },
    { href: '/faq', label: 'FAQ' },
  ],
  '/404': [
    { href: '/docs', label: 'Guides' },
    { href: '/downloads', label: 'Downloads' },
    { href: '/faq', label: 'FAQ' },
  ],
}

export function nextStepsFor(pathname: string): RelatedLink[] {
  return NEXT_STEPS[pathname] ?? NEXT_STEPS['/404']
}
