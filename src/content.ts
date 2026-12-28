import type { Release } from './lib/releases'

export const brand = {
  name: 'DistroMigrator',
  short: 'Desktop app migration for Windows and Linux',
  tagline: 'Scan installed software, export a readable Markdown backup, and review compatible package installations on another machine.',
  positioning: 'DistroMigrator inventories your software, exports a Markdown backup, and helps you review compatible package installations on another machine.',
  repository: 'https://github.com/Xennus352/DistroMigrator',
  version: '0.1.0',
} as const

export const nav = [
  { to: '/walkthrough', label: 'Walkthrough' },
  { to: '/docs', label: 'Guides' },
  { to: '/faq', label: 'FAQ' },
  { to: '/compatibility', label: 'Compatibility' },
  { to: '/downloads', label: 'Downloads' },
  { to: '/changelog', label: 'Changelog' },
] as const

export const footerLinks = [
  { to: '/walkthrough', label: 'Walkthrough' },
  { to: '/docs', label: 'Guides' },
  { to: '/faq', label: 'FAQ' },
  { to: '/compatibility', label: 'Compatibility' },
  { to: '/downloads', label: 'Downloads' },
  { to: '/changelog', label: 'Changelog' },
  { to: '/license', label: 'License' },
  { to: '/styleguide', label: 'Style guide' },
] as const

export const home = {
  eyebrow: 'Windows + Linux · Markdown backups',
  h1: ['Desktop app migration', 'for Windows and Linux.'],
  support: 'Scan installed packages, export a Markdown backup, and review compatible apps before installing them on another machine.',
  primary: 'Download DistroMigrator',
  secondary: 'Read the guide',
  note: 'Cross-OS installation depends on available packages. Review every migration plan.',
  features: [
    {
      title: 'An inventory you can read',
      body: 'Supported package managers, detected toolchains and the configuration files you choose, collected into one plain document.',
    },
    {
      title: 'Markdown first',
      body: 'Readable sections for people, versioned JSON blocks for the app. The file stays yours and you move it yourself.',
    },
    {
      title: 'You approve every install',
      body: 'Mappings and the install plan are shown before anything runs. Unknown names are left unselected for review.',
    },
  ],
  workflowTitle: 'A readable backup, a reviewed install',
  workflowIntro: 'Keep a software inventory you can inspect, then choose what belongs on the next machine.',
  workflow: [
    { title: 'Scan your machine', body: 'Read supported package inventories and choose configuration files.' },
    { title: 'Export Markdown', body: 'Keep the package list and selected file contents in one readable backup.' },
    { title: 'Review the target', body: 'Check mappings, warnings and the install plan.' },
    { title: 'Install selected apps', body: 'Run the chosen package installations on the target OS.' },
  ],
  managersTitle: 'Windows and Linux package managers',
  managersIntro: 'DistroMigrator works through the package managers available on each machine. Package names and app availability can change across systems.',
  managersCta: 'Check compatibility',
  backupTitle: 'A backup you can read',
  backupBody: 'Readable sections explain the inventory. Versioned JSON blocks preserve the data used during import.',
  backupNote: 'Illustrative excerpt. It is not an importable backup.',
  backupFile: 'distromigrator-backup.md',
  docsTitle: 'Your first migration',
  docsIntro: 'Short guides, in the order most people need them.',
  docsCards: [
    { to: '/walkthrough', label: 'Walk the whole migration', body: 'Ten steps, from checking compatibility to reviewing what was restored.' },
    { to: '/docs/installation/linux', label: 'Install DistroMigrator', body: 'Choose the correct package and check prerequisites.' },
    { to: '/docs/scan-and-export', label: 'Scan and export', body: 'Build a readable inventory and choose configuration files.' },
    { to: '/docs/import-and-restore', label: 'Import and restore', body: 'Review mappings and run selected installations.' },
  ],
  finalLine: 'Prepare your next machine with a backup you can inspect.',
} as const

export const managers = [
  {
    family: 'Windows 10 / 11',
    managers: 'WinGet, Scoop, Chocolatey',
    note: 'x64 build exists. Real Windows install, scan and uninstall testing is still pending.',
  },
  {
    family: 'Debian / Ubuntu and derivatives',
    managers: 'APT and a manual package inventory',
    note: 'Native scanner exists. The DEB package is not verified on every release.',
  },
  {
    family: 'Arch and derivatives',
    managers: 'Pacman; yay/paru detected for AUR workflows',
    note: 'A live Arch scan, export and import round trip was checked. AUR packages are not automatically portable.',
  },
  {
    family: 'Fedora / RHEL / Rocky / AlmaLinux',
    managers: 'DNF family',
    note: 'Native scanner exists. Enabled repositories and distribution versions matter.',
  },
  {
    family: 'openSUSE family',
    managers: 'Zypper',
    note: 'Native scanner exists. Repository availability matters.',
  },
  {
    family: 'Alpine family',
    managers: 'apk / world inventory',
    note: 'Scanner exists. Alpine uses musl and needs a suitable native GUI build.',
  },
  {
    family: 'Cross-distro stores',
    managers: 'Flatpak, Snap, Homebrew',
    note: 'Availability and installation permissions depend on the host.',
  },
] as const

export const limitations = [
  'NixOS, Gentoo, Void and Slackware do not have native system-package scanners or installers in this app.',
  'A glibc-built Linux package is not a universal Alpine or musl build.',
  'Detecting an operating system or package manager is not the same as end-to-end runtime verification.',
  'Known package aliases are a curated subset. The target package manager still decides whether a package can be installed.',
  'Linux-to-Windows native package mappings currently target WinGet only. WinGet IDs are not sent to Scoop or Chocolatey.',
  'Unknown cross-OS package names are left unselected for review.',
  'Offline Windows inventories can contain display names with no verified installation IDs.',
] as const

export type FaqItem = { id: string; q: string; a: string; link?: { href: string; label: string } }

export const faqGroups: Array<{ id: string; title: string; items: FaqItem[] }> = [
  {
    id: 'getting-started',
    title: 'Getting started',
    items: [
      {
        id: 'moves-apps',
        q: 'Does DistroMigrator move my programs automatically?',
        a: 'No. It inventories packages and the configuration files you pick, then asks the package manager on the target machine to install the packages you choose. It does not clone binaries, licenses or an operating system.',
        link: { href: '/docs/import-and-restore', label: 'Import and restore' },
      },
      {
        id: 'account',
        q: 'Do I need an account, or does my inventory get uploaded?',
        a: 'There is no account and no upload. Scanning and exporting happen on your machine, and you move the Markdown file yourself. This website never sees your inventory.',
        link: { href: '/docs/scan-and-export', label: 'Scan and export' },
      },
      {
        id: 'both-machines',
        q: 'Do I need the app on both machines?',
        a: 'Yes for a complete migration. You scan and export on the source machine, then import and review on the target machine. A backup cannot be imported into the website.',
        link: { href: '/walkthrough', label: 'The walkthrough' },
      },
      {
        id: 'directions',
        q: 'Can I go from Windows to Linux and from Linux to Windows?',
        a: 'Both directions work for packages with a known mapping and an available target package. That covers a subset of what is installed, not all of it.',
        link: { href: '/compatibility', label: 'Compatibility' },
      },
    ],
  },
  {
    id: 'installation',
    title: 'Installation and signing',
    items: [
      {
        id: 'windows-warning',
        q: 'Why does Windows warn about the installer?',
        a: 'The 0.1.0 installer is unsigned, so Windows can show a SmartScreen or unknown-publisher warning. It is not a signed public release yet. Do not disable Windows security protections to get past it.',
        link: { href: '/docs/installation/windows', label: 'Windows installation' },
      },
      {
        id: 'other-platforms',
        q: 'Is there a macOS, ARM or 32-bit build?',
        a: 'The site currently offers Linux x64 DEB and RPM development builds. Windows and AppImage downloads are pending. There is no macOS, ARM or 32-bit build.',
        link: { href: '/downloads', label: 'Downloads' },
      },
      {
        id: 'uninstall-windows',
        q: 'How do I uninstall DistroMigrator on Windows?',
        a: 'Open the app, go to Settings, choose Uninstall DistroMigrator and confirm. Windows runs the uninstaller that the installer registered. The app closes once that starts; cancelling the in-app confirmation leaves it open.',
        link: { href: '/docs/installation/windows#uninstall', label: 'Windows uninstall' },
      },
      {
        id: 'uninstall-linux',
        q: 'How do I uninstall DistroMigrator on Linux?',
        a: 'Open your Software Center, find DistroMigrator and choose Remove. If you used the AppImage, just delete the file. Backups stay where they are.',
        link: { href: '/docs/installation/linux#uninstall', label: 'Linux uninstall' },
      },
    ],
  },
  {
    id: 'compatibility',
    title: 'Compatibility',
    items: [
      {
        id: 'every-app',
        q: 'Will every application move to the new machine?',
        a: 'No. A package can be missing from the target system, named differently, or available only through another store. Unknown mappings stay unselected so you can decide.',
        link: { href: '/docs/import-and-restore#mappings', label: 'How mappings work' },
      },
      {
        id: 'managers',
        q: 'Which package managers are supported?',
        a: 'WinGet, Scoop, Chocolatey, APT, Pacman with AUR helpers, DNF, Zypper, apk, Flatpak, Snap and Homebrew, depending on the machine. The compatibility page lists what each one can and cannot do.',
        link: { href: '/docs/package-managers', label: 'Package managers' },
      },
      {
        id: 'nixos',
        q: 'Does it support NixOS, Gentoo, Void or Slackware?',
        a: 'Not yet. The current app has no native scanner or installer for those systems. Finding a package manager elsewhere on disk does not add support.',
        link: { href: '/compatibility', label: 'Compatibility' },
      },
      {
        id: 'runtime-versions',
        q: 'Are runtime versions recreated exactly?',
        a: 'No. Detected toolchains are recorded in the backup, but the app does not match language or runtime versions across systems. Install and pin them yourself when a project needs an exact version.',
        link: { href: '/docs/backup-format', label: 'Backup format' },
      },
    ],
  },
  {
    id: 'backups',
    title: 'Backups and format',
    items: [
      {
        id: 'what-is-in-backup',
        q: 'What is inside the Markdown backup?',
        a: 'Readable sections list system packages, detected toolchains and selected configuration files. Four JSON blocks carry the same data for import: metadata, packages, tools and dotfiles.',
        link: { href: '/docs/backup-format', label: 'Backup format' },
      },
      {
        id: 'edit-backup',
        q: 'Can I edit a backup by hand?',
        a: 'Yes, but the JSON blocks are what import reads. Keep the four marker comments and valid JSON. Editing only the headings changes nothing that gets restored.',
        link: { href: '/docs/backup-format#editing', label: 'Rules for editing' },
      },
      {
        id: 'size-limits',
        q: 'Why was a configuration file left out of the backup?',
        a: 'A configuration file over 2 MiB is skipped. Import accepts files up to 16 MiB. Logs, caches and generated files rarely belong in a backup.',
        link: { href: '/docs/scan-and-export#configuration-files', label: 'Configuration files' },
      },
      {
        id: 'privacy',
        q: 'Is a backup safe to share?',
        a: 'Treat it as private. Configuration files can contain tokens, keys and personal paths. Do not attach a real backup to an issue or paste it into a chat.',
        link: { href: '/docs/backup-format#privacy', label: 'Privacy' },
      },
    ],
  },
  {
    id: 'troubleshooting',
    title: 'Troubleshooting',
    items: [
      {
        id: 'winget-timeout',
        q: 'The WinGet scan times out or finds nothing.',
        a: 'Check that App Installer and WinGet are present and current, then retry. An offline machine returns display names without installable IDs. The troubleshooting guide has the exact recovery steps.',
        link: { href: '/docs/troubleshooting#winget', label: 'WinGet scan problems' },
      },
      {
        id: 'offline-inventory',
        q: 'My Windows backup has app names but nothing installable.',
        a: 'That is the offline fallback. Display names are kept, but without a manager scan there are no verified package IDs, so the app cannot add them to an install plan.',
        link: { href: '/docs/troubleshooting#offline-inventory', label: 'Offline inventories' },
      },
      {
        id: 'import-rejected',
        q: 'The app rejects my backup after I edited it.',
        a: 'A marker or a JSON block probably changed. Restore the original file, or repair the marker comment and the JSON syntax. The headings alone do not make a file importable.',
        link: { href: '/docs/troubleshooting#invalid-backup', label: 'Invalid backups' },
      },
      {
        id: 'missing-uninstall',
        q: 'Windows has no DistroMigrator uninstall entry.',
        a: 'Reinstall to the same location, then retry Settings → Uninstall DistroMigrator. The reinstall restores the registration and the files the uninstaller needs.',
        link: { href: '/docs/troubleshooting#uninstall-repair', label: 'Uninstall repair' },
      },
    ],
  },
]

export const downloadsPage = {
  title: 'Downloads',
  intro: 'Linux DEB and RPM development builds are available. Windows and AppImage builds are pending. Choose the package for your distribution and check its SHA-256 before installing.',
  unavailableTitle: 'Some installers are pending',
  unavailableBody: 'Windows and AppImage packages need native builds before download links can be offered.',
  catalogTitle: 'Release catalog',
  status: 'Status',
  version: 'Version',
  platform: 'Platform',
  architecture: 'Architecture',
  format: 'Format',
  file: 'File',
  size: 'Size',
  signing: 'Signing',
  checksum: 'SHA-256',
  published: 'Published',
  localOnly: 'Local build only',
  download: 'Download',
  copyChecksum: 'Copy checksum',
  noChecksum: 'No verified checksum',
  platformGuide: 'Platform guide',
  unsignedNote: 'The 0.1.0 builds are unsigned. Signing status is listed for each asset.',
  verifiedNote: 'An asset appears as a download only when its site file or HTTPS URL, SHA-256 checksum and size have been verified.',
} as const

const LOCAL_NOTES = [
  'Scan installed packages through supported package managers.',
  'Export a readable Markdown backup with structured JSON blocks.',
          'Import a backup and preview the install plan before anything is installed.',
  'Contains signed-update checking code; a published update feed is still required.',
]

/** Bundled site assets are copied from the product's native build output. */
export const releases: Release[] = [
  {
    version: '0.1.0',
    channel: 'development',
    publishedAt: '2026-12-27',
    notes: LOCAL_NOTES,
    artifacts: [
      {
        id: 'win-x64-exe',
        platform: 'windows',
        architecture: 'x64',
        format: 'exe',
        filename: 'DistroMigrator_0.1.0_x64-setup.exe',
        availability: 'local-only',
        url: null,
        sha256: null,
        sizeBytes: null,
        signing: 'unsigned',
      },
      {
        id: 'linux-amd64-deb',
        platform: 'linux',
        architecture: 'x64',
        format: 'deb',
        filename: 'DistroMigrator_0.1.0_amd64.deb',
        availability: 'published',
        url: '/downloads/files/DistroMigrator_0.1.0_amd64.deb',
        sha256: '6263344dfd8301b9efb23c04aeedb950aa1f557f87f3e55eac1687283e13fdf1',
        sizeBytes: 6316878,
        signing: 'unsigned',
      },
      {
        id: 'linux-amd64-appimage',
        platform: 'linux',
        architecture: 'x64',
        format: 'appimage',
        filename: 'DistroMigrator_0.1.0_amd64.AppImage',
        availability: 'local-only',
        url: null,
        sha256: null,
        sizeBytes: null,
        signing: 'unsigned',
      },
      {
        id: 'linux-x86-64-rpm',
        platform: 'linux',
        architecture: 'x64',
        format: 'rpm',
        filename: 'DistroMigrator-0.1.0-1.x86_64.rpm',
        availability: 'published',
        url: '/downloads/files/DistroMigrator-0.1.0-1.x86_64.rpm',
        sha256: '8d0d118be03b08dcf73637cd9ad15fc410cfb528ebaa3c8aa1481c1ee252e4c3',
        sizeBytes: 6321856,
        signing: 'unsigned',
      },
    ],
  },
]

export const changelog = {
  title: 'Changelog',
  intro: 'Verified release notes and clearly separated development build notes.',
  noReleaseTitle: 'Development packages available',
  noReleaseBody: 'The Linux DEB and RPM are downloadable development builds. They are unsigned and have not been tested on every target distribution.',
  devLabel: 'Development build',
  stableLabel: 'Stable release',
  verificationTitle: 'What was checked',
  entries: [
    {
      version: '0.1.0',
      date: '2 December 2026',
      channel: 'development' as const,
      summary: 'Local Windows x64 and Linux x64 builds. Not published, not signed.',
      notes: [
        'Windows x64 setup EXE and Linux x64 DEB and AppImage packages were built.',
        'The frontend production build and 19 Rust tests passed during validation.',
        'A live Arch Linux scan and a Markdown export/import round trip were checked.',
      ],
      verification: [
        'Windows was cross-compiled and statically checked for its GUI subsystem, uninstall confirmation, icon resources and runtime imports.',
        'Windows installation, startup, scanning and uninstall still need testing on real Windows 10/11 systems.',
        'DEB and AppImage builds do not verify runtime compatibility with every distribution release. The build host was Arch Linux.',
      ],
    },
  ],
} as const

export const license = {
  title: 'License',
  intro: 'DistroMigrator is distributed under the MIT license configured in its repository.',
  body: [
    'The repository carries an MIT license. This page summarises it; read the license file itself before you redistribute the application or its source.',
    'MIT permits use, copying, modification, merging, publishing, distribution, sublicensing and sale, as long as the copyright and permission notices travel with the code. The software comes without warranty.',
  ],
  linkLabel: 'Read the license in the repository',
  note: 'This website is a separate project from the desktop application.',
} as const

export const notFound = {
  title: 'This page did not migrate',
  body: 'There is nothing at this address. Try the walkthrough or the guides index.',
  home: 'Back to the homepage',
  guides: 'Open the guides',
} as const
