import type { CalloutTone, RelatedLink } from '../lib/docs'

export type Where = 'Source machine' | 'Target machine' | 'Both machines' | 'This browser'

export type WalkthroughStep = {
  id: string
  title: string
  goal: string
  where: Where
  body: string
  bullets?: string[]
  expect?: string
  note?: { tone: CalloutTone; title: string; text: string }
  related: RelatedLink[]
}

export const WALKTHROUGH = {
  title: 'Your first migration, step by step',
  intro:
    'One path through a full migration. Check compatibility, install the app, scan the old machine, carry a Markdown backup across, then review the install plan on the new one. Ten steps, one at a time.',
  progressLabel: 'steps complete',
  reset: 'Reset progress',
  stepLabel: (i: number, n: number) => `Step ${i} of ${n}`,
  doneLabel: 'Mark step done',
  doneHint: 'Progress is stored in this browser only.',
  expectLabel: 'You should see',
  whereLabel: 'Where',
  relatedLabel: 'Related',
  nextStep: 'Next step',
  prevStep: 'Previous step',
  startOver: 'Back to step 1',
  finishTitle: 'That is the whole loop',
  finishBody:
    'What you end up with is a reviewed package list, not a copy of the old system. Keep the backup until the new machine works, then delete it if it holds private configuration.',
  finishCta: 'Read the guides',
} as const

export const STEPS: WalkthroughStep[] = [
  {
    id: 'check-compatibility',
    title: 'Check compatibility first',
    goal: 'Find out whether the source and target systems and their package managers are supported.',
    where: 'This browser',
    body: 'Read the compatibility page first. Whether a scanner exists, whether a package format exists and whether anyone ran the app are three different questions.',
    bullets: [
      'Confirm both operating systems have a supported package manager.',
      'Check whether the app you need exists on the target at all.',
      'Note the limitations: NixOS, Gentoo, Void and Slackware have no native scanner.',
    ],
    expect: 'You know which managers the app can scan and which packages may have no equivalent.',
    related: [
      { href: '/compatibility', label: 'Compatibility' },
      { href: '/docs/package-managers', label: 'Package managers' },
    ],
  },
  {
    id: 'install-source',
    title: 'Install DistroMigrator on the source machine',
    goal: 'Get the app onto the machine you are leaving, using the installer for its operating system.',
    where: 'Source machine',
    body: 'Pick the file that matches the machine. Debian and Ubuntu use the DEB; Fedora and openSUSE use the RPM. Windows and AppImage downloads are still pending.',
    bullets: [
      'Windows: double-click the setup EXE, approve the prompt, then follow Next until Finish.',
      'Debian / Ubuntu: double-click the DEB and choose Install in your Software Center, or use GDebi.',
      'Fedora / openSUSE: open the RPM in your distribution’s software installer and approve its prompts.',
      'The 0.1.0 builds are unsigned, so Windows SmartScreen may ask you to confirm the publisher.',
    ],
    expect: 'The app opens and its requirement checks in Settings pass without a missing dependency error.',
    note: {
      tone: 'warning',
      title: 'Choose an available package',
      text: 'The Linux DEB and RPM are unsigned development builds with checksums on the downloads page. Windows and AppImage packages are pending.',
    },
    related: [
      { href: '/downloads', label: 'Downloads' },
      { href: '/docs/installation/windows', label: 'Windows installation' },
      { href: '/docs/installation/linux', label: 'Linux installation' },
    ],
  },
  {
    id: 'scan',
    title: 'Scan the source machine',
    goal: 'Read the installed package inventory and detect tools.',
    where: 'Source machine',
    body: 'Open the scan screen and start it. Each manager reports on its own, so a slow WinGet scan does not hold up a Scoop or Chocolatey result. Read the warnings instead of dismissing them.',
    bullets: [
      'Check that every package manager you expect is detected.',
      'Let each manager finish; a timeout means an incomplete inventory.',
      'On Windows, an offline machine can return display names without installation IDs.',
    ],
    expect: 'The inventory lists packages, detected toolchains and any warnings about skipped managers.',
    note: {
      tone: 'note',
      title: 'Detection is not a full ecosystem inventory',
      text: 'A detected toolchain is recorded as a tool. Packages installed inside a language runtime are not automatically enumerated.',
    },
    related: [
      { href: '/docs/scan-and-export', label: 'Scan and export' },
      { href: '/docs/troubleshooting#winget', label: 'WinGet scan problems' },
    ],
  },
  {
    id: 'choose-files',
    title: 'Choose configuration files',
    goal: 'Add the configuration you actually want to carry across, without dragging along secrets or caches.',
    where: 'Source machine',
    body: 'The app suggests configuration files from an allowlist. Add any file or folder it missed. Symlinks and generated directories stay out of the backup.',
    bullets: [
      'Individual files over 2 MiB may be omitted.',
      'A backup is private: it can contain tokens, keys and personal paths.',
      'Skip browser profiles and anything you would not paste into a text file.',
    ],
    expect: 'The selected file list contains the configuration you intend to move and nothing surprising.',
    related: [
      { href: '/docs/scan-and-export#configuration-files', label: 'Configuration files' },
      { href: '/docs/backup-format#privacy', label: 'Backup privacy' },
    ],
  },
  {
    id: 'export',
    title: 'Export the Markdown backup',
    goal: 'Write one readable `.md` file that carries the inventory and the import data.',
    where: 'Source machine',
    body: 'Choose Export and save the file. The headings are for you; the four `distro-migrator:*` JSON blocks are what the target imports. Open the file once and check that both are present.',
    expect: 'A `.md` file exists, with readable sections and four JSON marker blocks.',
    note: {
      tone: 'verify',
      title: 'The website never receives the file',
      text: 'There is no upload step. You move the backup yourself in the next step.',
    },
    related: [
      { href: '/docs/backup-format', label: 'Backup format' },
      { href: '/docs/backup-format#schema-v1', label: 'Schema version 1' },
    ],
  },
  {
    id: 'transfer',
    title: 'Move the file to the target machine',
    goal: 'Get the backup onto the new machine with a USB drive, a shared folder or your file manager.',
    where: 'Both machines',
    body: 'Plug in a USB drive, copy the `.md` file across, then open it on the new machine. A shared network folder works too. The file is a normal document; nothing here needs a terminal.',
    expect: 'The same file opens on the target machine and still contains the four markers.',
    related: [
      { href: '/docs/backup-format', label: 'Backup format' },
      { href: '/docs/troubleshooting#invalid-backup', label: 'Invalid backups' },
    ],
  },
  {
    id: 'import',
    title: 'Import the backup on the target',
    goal: 'Parse the backup and see what the app can map to this machine.',
    where: 'Target machine',
    body: 'Install DistroMigrator on the target the same way, open Import and pick the file. The app detects the target package managers and builds a plan. Nothing is installed yet.',
    expect: 'A review screen lists mapped packages, unselected unknown packages and any parse warnings.',
    note: {
      tone: 'warning',
      title: 'A rejected file usually means edited JSON',
      text: 'If import fails, restore the original backup before changing anything else.',
    },
    related: [
      { href: '/docs/import-and-restore', label: 'Import and restore' },
      { href: '/docs/troubleshooting#invalid-backup', label: 'Invalid backups' },
    ],
  },
  {
    id: 'review',
    title: 'Review mappings, warnings and installs',
    goal: 'Decide what belongs on this machine before a single package is installed.',
    where: 'Target machine',
    body: 'Known mappings come pre-selected; unknown cross-OS names do not. Linux-to-Windows mappings target WinGet only, so a WinGet ID never goes to Scoop or Chocolatey. Read the plan line by line.',
    bullets: [
      'Deselect anything you no longer use.',
      'Check the manager named in each row.',
      'Treat an unknown mapping as a decision, not an error.',
    ],
    expect: 'The selected list matches what you actually want installed.',
    related: [
      { href: '/docs/import-and-restore#mappings', label: 'How mappings work' },
      { href: '/compatibility', label: 'Compatibility' },
    ],
  },
  {
    id: 'install',
    title: 'Install the selected packages',
    goal: 'Run only the reviewed plan and watch each installation.',
    where: 'Target machine',
    body: 'Start the installation from the app and watch the progress list. If the operating system asks for permission, approve that prompt. Do not run the whole app as administrator to skip it. A failed package gets its own readable error.',
    expect: 'The app reports the outcome of each selected package, and failures are readable rather than silent.',
    related: [
      { href: '/docs/import-and-restore', label: 'Import and restore' },
      { href: '/docs/troubleshooting#manager-missing', label: 'Missing manager or package' },
    ],
  },
  {
    id: 'after',
    title: 'Finish what is not automatic',
    goal: 'Apply configuration files yourself and confirm the new machine is actually usable.',
    where: 'Target machine',
    body: 'Configuration files are stored in the backup and applied by hand for now. Existing installations are not removed. Runtime versions are not recreated exactly, so check what each project needs before you call the migration finished.',
    bullets: [
      'Open the dotfiles section and place or merge each file yourself.',
      'Back up an existing target file before overwriting it.',
      'Install and pin runtime versions your projects need.',
      'Keep the backup until the machine is working, then delete it if it contains secrets.',
    ],
    expect: 'A project you care about builds or runs on the new machine, using packages and configuration you chose.',
    related: [
      { href: '/docs/import-and-restore', label: 'Import and restore' },
      { href: '/faq', label: 'FAQ' },
    ],
  },
]
