import type { DocPage } from '../lib/docs'

export const DOCS: DocPage[] = [
  {
    slug: 'installation/windows',
    title: 'Windows installation',
    description: 'Install, verify and remove the Windows x64 build, including WebView2 and the Settings uninstall flow.',
    group: 'install',
    blocks: [
      {
        kind: 'callout',
        tone: 'warning',
        title: 'Windows download pending',
        text: 'A Windows installer will appear on the [downloads page](/downloads) after the native Windows release build publishes an installer with a verified checksum.',
      },
      { kind: 'h2', text: 'Before you install' },
      {
        kind: 'ul',
        items: [
          'Windows 10 or Windows 11 on x64. There is no 32-bit or ARM build.',
          'The Microsoft Edge WebView2 runtime. The bootstrapper can fetch it, which needs network access.',
          'The current installer is unsigned, so Windows may warn about an unknown publisher.',
          'Enough space for the application and for the backup file you export later.',
        ],
      },
      { kind: 'h2', text: 'Verify the file' },
      {
        kind: 'p',
        text: 'Download only from the verified asset on the [downloads page](/downloads) once one exists. The page lists the SHA-256 checksum; compare it with the checksum shown by any file-integrity tool you trust before running the installer.',
      },
      {
        kind: 'callout',
        tone: 'verify',
        title: 'Compare before you run it',
        text: 'If the checksum of the file you saved does not match the one on the downloads page, delete it and download again. Do not run an installer whose hash differs.',
      },
      { kind: 'h2', text: 'Install' },
      {
        kind: 'ol',
        items: [
          'Run the setup EXE from the folder you saved it in.',
          'If Windows asks for administrator approval, approve it. Installation may need it.',
          'Follow the setup prompts and wait for the installer to finish.',
          'Launch DistroMigrator from the Start menu.',
          'Open Settings in the app and run the requirement checks before your first scan.',
        ],
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'SmartScreen and unsigned builds',
        text: 'SmartScreen may ask you to confirm an unknown publisher. The build is unsigned; this is expected. Do not turn off Windows security protections or add broad exclusions to get past the warning.',
      },
      { kind: 'h2', text: 'Uninstall', id: 'uninstall' },
      {
        kind: 'ol',
        items: [
          'Open DistroMigrator.',
          'Go to Settings.',
          'Choose Uninstall DistroMigrator.',
          'Confirm in the app. Cancelling this confirmation keeps the app open.',
          'Windows runs the installer-owned uninstaller. The app closes after the uninstaller launches successfully.',
        ],
      },
      {
        kind: 'callout',
        tone: 'note',
        title: 'If the uninstaller is missing',
        text: 'A deleted installation folder or a missing registration entry stops the uninstall from working. Reinstall into the same location, then retry Settings → Uninstall DistroMigrator. See [uninstall repair](/docs/troubleshooting#uninstall-repair).',
      },
      { kind: 'h2', text: 'What uninstall leaves behind' },
      {
        kind: 'p',
        text: 'Uninstalling the app leaves your exported backups and any package you installed through a migration in place. Remove those yourself if you no longer want them.',
      },
      { kind: 'h2', text: 'What has been verified' },
      {
        kind: 'p',
        text: 'Windows was cross-compiled and statically checked for its GUI subsystem, uninstall confirmation, icon resources and runtime imports. Installation, startup, scanning and uninstall still need testing on real Windows 10/11 systems. A build check does not cover any of that.',
      },
    ],
    related: [
      { href: '/docs/installation/linux', label: 'Linux installation' },
      { href: '/compatibility', label: 'Compatibility' },
      { href: '/docs/troubleshooting#uninstall-repair', label: 'Uninstall repair' },
    ],
  },
  {
    slug: 'installation/linux',
    title: 'Linux installation',
    description: 'DEB and RPM packages, checksum verification and distro-specific caveats.',
    group: 'install',
    blocks: [
      {
        kind: 'callout',
        tone: 'verify',
        title: 'Formats that exist today',
        text: 'Linux x64 DEB and RPM packages are available on the [downloads page](/downloads). An AppImage is planned but is not available yet. There is no ARM or 32-bit package.',
      },
      { kind: 'h2', text: 'Package details' },
      {
        kind: 'table',
        head: ['Format', 'Filename', 'Architecture', 'Status'],
        rows: [
          ['DEB', 'DistroMigrator_0.1.0_amd64.deb', 'amd64 (x64)', 'Download available'],
          ['RPM', 'DistroMigrator-0.1.0-1.x86_64.rpm', 'x86_64', 'Download available'],
          ['AppImage', 'DistroMigrator_0.1.0_amd64.AppImage', 'amd64 (x64)', 'Not built on this host'],
        ],
        caption: 'Available files were built on 27 December 2026 and are unsigned development builds.',
      },
      { kind: 'h2', text: 'Verify the download' },
      {
        kind: 'p',
        text: 'Download the [DEB](/downloads/files/DistroMigrator_0.1.0_amd64.deb) or [RPM](/downloads/files/DistroMigrator-0.1.0-1.x86_64.rpm), then compare its SHA-256 hash with the value on the [downloads page](/downloads) before opening it.',
      },
      { kind: 'h2', text: 'Install on Debian or Ubuntu' },
      {
        kind: 'ol',
        items: [
          'Double-click the `.deb` file you downloaded.',
          'Your Software Center (or GDebi) opens with the package details.',
          'Choose Install and approve the password prompt.',
          'Launch DistroMigrator from your applications menu.',
        ],
      },
      { kind: 'h2', text: 'Install on Fedora or openSUSE' },
      {
        kind: 'ol',
        items: [
          'Download the `.rpm` file and verify its SHA-256 checksum.',
          'Open the RPM with your distribution’s software installer.',
          'Approve the dependency and installation prompts, then launch DistroMigrator from the applications menu.',
        ],
      },
      { kind: 'h2', text: 'Install with the AppImage' },
      {
        kind: 'ol',
        items: [
          'Save the `.AppImage` file anywhere you like, for example your home folder.',
          'Right-click the file, open Properties, and allow executing it as a program.',
          'Double-click the file to launch DistroMigrator.',
          'Optional: move it to a folder you keep applications in and add it to your menu.',
        ],
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'Runtime coverage is not universal',
        text: 'The build host was Arch Linux. A DEB that exists does not run on every Debian-based release, because repository packages and runtime libraries differ. The AppImage bundles more of its own runtime, but very old or unusual systems can still refuse to start it.',
      },
      { kind: 'h2', text: 'Uninstall', id: 'uninstall' },
      {
        kind: 'p',
        text: 'For the DEB or RPM, open your Software Center, find DistroMigrator and choose Remove. For an AppImage, simply delete the file. Backups and migrated applications are not removed.',
      },
      { kind: 'h2', text: 'Alpine and musl' },
      {
        kind: 'p',
        text: 'The current Linux packages are built against glibc. That does not make them a universal Alpine or musl build. Alpine’s scanner exists in the app, but a suitable native GUI build is still needed there.',
      },
      { kind: 'h2', text: 'Prerequisites' },
      {
        kind: 'p',
        text: 'Let the package manager resolve the declared dependencies and read what it reports. This page does not guess library names. Check the package metadata before you publish an installer for a new distribution release.',
      },
    ],
    related: [
      { href: '/docs/installation/windows', label: 'Windows installation' },
      { href: '/docs/package-managers', label: 'Package managers' },
      { href: '/compatibility', label: 'Compatibility' },
    ],
  },
  {
    slug: 'scan-and-export',
    title: 'Scan and export',
    description: 'Build a package inventory, choose configuration files, understand warnings and export the Markdown backup.',
    group: 'migrate',
    blocks: [
      {
        kind: 'callout',
        tone: 'verify',
        title: 'Scanning stays on your machine',
        text: 'The website cannot scan your computer and does not receive your inventory. Everything on this page happens in the desktop app, and you transfer the exported file yourself.',
      },
      { kind: 'h2', text: 'What a scan collects' },
      {
        kind: 'ul',
        items: [
          'Installed packages from the package managers available on the machine.',
          'Explicit or user-installed package lists where the manager can distinguish them from base packages.',
          'Detected command-line tools and toolchains.',
          'Configuration files found through an allowlist, plus any files or folders you add.',
        ],
      },
      {
        kind: 'callout',
        tone: 'note',
        title: 'Detection is not inventory',
        text: 'Detecting a manager does not mean every global ecosystem package is separately inventoried. A language runtime found on the PATH is recorded as a tool, not as every package installed inside it.',
      },
      { kind: 'h2', text: 'User-installed versus complete inventory' },
      {
        kind: 'p',
        text: 'Where a manager exposes the distinction, the app prefers the shorter list of packages a person installed. This keeps a backup readable. Base-system packages are still part of the operating system and are not meant to be reinstalled by a migration.',
      },
      { kind: 'h2', text: 'Configuration files', id: 'configuration-files' },
      {
        kind: 'p',
        text: 'Known configuration files are discovered through an allowlist. Source symlinks and common generated or cache directories are skipped, so a backup does not fill up with build output.',
      },
      {
        kind: 'ul',
        items: [
          'You can add individual files or folders that the allowlist missed.',
          'Individual configuration files over 2 MiB may be omitted.',
          'Imports currently have a 16 MiB file limit in total.',
          'A backup can contain private values. Store and transfer it accordingly.',
        ],
      },
      { kind: 'h2', text: 'Scan on Windows' },
      {
        kind: 'ol',
        items: [
          'Open DistroMigrator and check the detected managers on the scan screen.',
          'Run the scan and wait for each manager to finish. WinGet can take a while on a cold machine.',
          'If a manager is missing or the scan times out, read [WinGet scan problems](/docs/troubleshooting#winget).',
        ],
      },
      { kind: 'h2', text: 'Scan on Linux' },
      {
        kind: 'ol',
        items: [
          'Open the scan screen and confirm the detected distribution family and managers.',
          'Run the scan. APT, Pacman, DNF, Zypper and apk behave differently and may report different inventories.',
          'Review warnings before exporting. A skipped file or an unsupported manager is easier to fix now than on the target.',
        ],
      },
      { kind: 'h2', text: 'Choose additional files' },
      {
        kind: 'p',
        text: 'Use the file picker to add the configuration you actually care about. Avoid secrets you would not want in a backup file: tokens, private keys and browser profiles are poor candidates.',
      },
      { kind: 'h2', text: 'Export the Markdown backup' },
      {
        kind: 'ol',
        items: [
          'Choose Export and pick a destination.',
          'Save the `.md` file. Its name is up to you; keep the extension.',
          'Open it in a text editor once to confirm the readable sections and the four JSON blocks are present.',
          'Move it to the target machine yourself, then read [import and restore](/docs/import-and-restore).',
        ],
      },
      {
        kind: 'callout',
        tone: 'note',
        title: 'Warnings are not failures',
        text: 'A warning means part of the inventory was skipped or left unverified. The backup is still usable; review what is missing before you rely on it.',
      },
    ],
    related: [
      { href: '/docs/backup-format', label: 'Backup format' },
      { href: '/docs/import-and-restore', label: 'Import and restore' },
      { href: '/docs/troubleshooting#winget', label: 'WinGet scan problems' },
    ],
  },
  {
    slug: 'import-and-restore',
    title: 'Import and restore',
    description: 'Open a backup on the target machine, review mappings and warnings, and install only the packages you select.',
    group: 'migrate',
    blocks: [
      {
        kind: 'callout',
        tone: 'warning',
        title: 'Review before you install',
        text: 'An import installs nothing on its own. Read the mappings and the install plan, then select what belongs on this machine.',
      },
      { kind: 'h2', text: 'What import does' },
      {
        kind: 'ol',
        items: [
          'Reads the four JSON blocks in the Markdown file.',
          'Detects the package managers available on this machine.',
          'Maps known package names to the target OS and family.',
          'Prepares an install plan and shows it for review.',
          'Leaves unknown mappings unselected until you decide.',
        ],
      },
      { kind: 'h2', text: 'Open a backup' },
      {
        kind: 'ol',
        items: [
          'Open the app on the target machine.',
          'Choose Import and pick the `.md` file you transferred.',
          'Wait for the preview to finish parsing. A malformed file stops here with an error.',
          'Continue to the review screen.',
        ],
      },
      { kind: 'h2', text: 'Understand mappings', id: 'mappings' },
      {
        kind: 'p',
        text: 'Known aliases are a curated subset. A Git package ID might map to the target’s package name, but the manager still decides whether that package exists. Linux-to-Windows native mappings currently target WinGet only: WinGet IDs are not sent to Scoop or Chocolatey.',
      },
      {
        kind: 'ul',
        items: [
          'Mapped packages are pre-selected and show the target package name.',
          'Unknown cross-OS names stay unselected so you can review them.',
          'A package that exists on one OS may have no equivalent on the other.',
          'Display names from an offline Windows inventory lack verified installation IDs.',
        ],
      },
      { kind: 'h2', text: 'Review the install plan' },
      {
        kind: 'p',
        text: 'The preview shows what would be installed and through which manager. Nothing executes until you choose to install. Use the preview to catch a wrong manager, a missing repository or a package you no longer want.',
      },
      { kind: 'h2', text: 'Run selected installations' },
      {
        kind: 'ol',
        items: [
          'Select the packages to install.',
          'Start the installation and watch the streamed progress.',
          'Read any failure detail instead of assuming the whole plan succeeded.',
          'Repeat for another manager if the plan spans more than one.',
        ],
      },
      { kind: 'h2', text: 'Permissions' },
      {
        kind: 'p',
        text: 'Package managers may ask for administrator approval. The app shows requirement checks in Settings and surfaces the operating system’s own message when an install is refused. Do not run the whole app as an administrator to avoid prompts.',
      },
      { kind: 'h2', text: 'Configuration files are restored manually' },
      {
        kind: 'p',
        text: 'Selected configuration content is stored in the backup, but the current app does not apply it automatically. Open the dotfiles section and place or merge each file yourself. Back up the existing file first if it has local changes.',
      },
      { kind: 'h2', text: 'Existing applications are not removed' },
      {
        kind: 'p',
        text: 'The package-restore flow installs selected packages. It does not uninstall, downgrade or replace what is already on the target machine.',
      },
      { kind: 'h2', text: 'When an install fails' },
      {
        kind: 'ul',
        items: [
          'A missing repository: enable it on the target, then retry.',
          'A package name that no longer exists: search the manager for the current name.',
          'A permissions error: approve the manager’s prompt rather than changing system permissions broadly.',
          'A network failure: retry when the connection is stable; package downloads are not offline.',
        ],
      },
    ],
    related: [
      { href: '/docs/scan-and-export', label: 'Scan and export' },
      { href: '/docs/backup-format', label: 'Backup format' },
      { href: '/docs/troubleshooting#invalid-backup', label: 'Invalid backups' },
    ],
  },
  {
    slug: 'backup-format',
    title: 'Backup format',
    description: 'Schema version 1, the four machine-readable blocks and rules for editing a backup safely.',
    group: 'reference',
    blocks: [
      {
        kind: 'p',
        text: 'A backup is a Markdown file with readable sections and machine-readable JSON blocks. The readable part is for people. The JSON blocks are what the app imports.',
      },
      { kind: 'h2', text: 'Schema version 1', id: 'schema-v1' },
      {
        kind: 'p',
        text: 'The current schema is version 1. The four marker comments below identify the blocks. Preserve the marker text exactly when you edit the file.',
      },
      {
        kind: 'table',
        head: ['Marker', 'Carries'],
        rows: [
          ['distro-migrator:metadata', 'Schema version, source OS and family, and backup-level information.'],
          ['distro-migrator:packages', 'Package inventories per manager, with the package names used for mapping.'],
          ['distro-migrator:tools', 'Detected tools and toolchains.'],
          ['distro-migrator:dotfiles', 'Selected configuration files and their contents, as UTF-8 or base64.'],
        ],
      },
      { kind: 'h2', text: 'What it looks like' },
      {
        kind: 'code',
        label: 'distromigrator-backup.md',
        prompt: false,
        notice: 'Illustrative excerpt, not an importable backup.',
        lines: [
          '# DistroMigrator backup',
          '',
          '## System packages',
          '',
          '### pacman',
          '',
          'git, neovim',
          '',
          '## Detected toolchains',
          '',
          '## Selected configuration files',
          '',
          '<!-- distro-migrator:metadata -->',
          '```json',
          '{ "schema": 1, "source": { "os": "linux", "family": "arch" } }',
          '```',
        ],
      },
      { kind: 'h2', text: 'Rules for editing', id: 'editing' },
      {
        kind: 'ul',
        items: [
          'Keep all four markers and valid JSON. A broken block stops the import.',
          'Editing only the human-readable headings does not change what is imported.',
          'Configuration contents may be UTF-8 or base64 encoded; keep the encoding the block declares.',
          'Do not reorder blocks unless you also keep the markers intact and the JSON valid.',
          'After editing, open the file in the app preview before relying on it.',
        ],
      },
      { kind: 'h2', text: 'Limits' },
      {
        kind: 'ul',
        items: [
          'Individual configuration files over 2 MiB may be omitted during export.',
          'Imports currently accept files up to 16 MiB.',
          'These limits can change with the app; check the current build if a file is rejected unexpectedly.',
        ],
      },
      { kind: 'h2', text: 'Privacy', id: 'privacy' },
      {
        kind: 'p',
        text: 'A real backup can contain tokens, keys, hostnames and personal paths. Do not upload one to an issue, paste it into a chat, or commit it to a repository. Store it like any other sensitive file, and delete it when it is no longer needed.',
      },
      {
        kind: 'callout',
        tone: 'note',
        title: 'Examples on this site are synthetic',
        text: 'No real user configuration is used in the documentation. The package names and file content shown here are illustrative.',
      },
    ],
    related: [
      { href: '/docs/scan-and-export', label: 'Scan and export' },
      { href: '/docs/import-and-restore', label: 'Import and restore' },
      { href: '/docs/troubleshooting#invalid-backup', label: 'Invalid backups' },
    ],
  },
  {
    slug: 'package-managers',
    title: 'Package managers',
    description: 'How each manager family is scanned, what it can install, and where its limits are.',
    group: 'reference',
    blocks: [
      {
        kind: 'p',
        text: 'DistroMigrator works through the package managers available on each machine. Support for a manager means the app can read its inventory and, where noted, prepare installations. It does not mean every package in that ecosystem is portable.',
      },
      { kind: 'h2', text: 'Manager families' },
      {
        kind: 'table',
        head: ['Family', 'Managers', 'Qualification'],
        rows: [
          ['Windows 10/11', 'WinGet, Scoop, Chocolatey', 'x64 build exists; Windows runtime testing is pending.'],
          ['Debian / Ubuntu', 'APT and a manual inventory', 'Native scanner exists; local DEB runtime coverage is not universal.'],
          ['Arch', 'Pacman; yay/paru detected for AUR', 'A live Arch round trip was checked; AUR packages are not automatically portable.'],
          ['Fedora / RHEL / Rocky / AlmaLinux', 'DNF family', 'Enabled repositories and distribution versions matter.'],
          ['openSUSE', 'Zypper', 'Repository availability matters.'],
          ['Alpine', 'apk / world', 'Needs a suitable musl-native GUI build.'],
          ['Cross-distro stores', 'Flatpak, Snap, Homebrew', 'Availability and permissions depend on the host.'],
        ],
      },
      { kind: 'h2', text: 'No native scanner yet' },
      {
        kind: 'p',
        text: 'NixOS, Gentoo, Void and Slackware are not currently supported by a native system-package scanner or installer in this app. A different manager being available on the machine does not add support for those systems.',
      },
      { kind: 'h2', text: 'Privileges' },
      {
        kind: 'p',
        text: 'Installations can require administrator approval. The app shows the install plan and streams the manager’s output so a refused install is visible instead of silently skipped.',
      },
      { kind: 'h2', text: 'Detection is not verification' },
      {
        kind: 'p',
        text: 'Finding an OS, a distribution family or a manager is a detection result. It says nothing about whether a migration ran end to end on that release. These pages name the versions that were actually tested and claim nothing for the rest.',
      },
      { kind: 'h2', text: 'Package name mapping' },
      {
        kind: 'p',
        text: 'Known aliases are a curated subset, not a full database. Unknown cross-OS names are left unselected in the review step. Linux-to-Windows native mappings currently target WinGet, and those IDs are never sent to Scoop or Chocolatey.',
      },
      { kind: 'h2', text: 'Offline Windows inventories' },
      {
        kind: 'p',
        text: 'When manager scans return nothing on Windows, the inventory can still contain application display names. They are included in the backup for reference, but they lack verified installation IDs and cannot be offered as installs.',
      },
    ],
    related: [
      { href: '/compatibility', label: 'Compatibility' },
      { href: '/docs/import-and-restore#mappings', label: 'How mappings work' },
      { href: '/docs/troubleshooting#winget', label: 'WinGet scan problems' },
    ],
  },
  {
    slug: 'troubleshooting',
    title: 'Troubleshooting',
    description: 'Scan timeouts, offline inventories, missing managers, rejected backups, oversized files and uninstall repair.',
    group: 'help',
    blocks: [
      { kind: 'h2', text: 'WinGet scan times out or finds nothing', id: 'winget' },
      {
        kind: 'p',
        text: 'Confirm that App Installer and WinGet are present and current. A cold or busy machine can take longer than the scan timeout. Retry once with the machine otherwise idle, then check that WinGet itself lists installed apps in its own interface.',
      },
      {
        kind: 'p',
        text: 'If WinGet is unavailable, the scan cannot invent installation IDs. There is no separate DistroMigrator batch mode; the app is a desktop GUI and the scan screen is the only entry point.',
      },
      { kind: 'h2', text: 'Windows inventory has names but no IDs', id: 'offline-inventory' },
      {
        kind: 'p',
        text: 'This is the offline inventory fallback. Display names are included in the backup, but there are no verified package IDs, so nothing can be added to an install plan. Reconnect the machine and rescan if you need installable entries.',
      },
      { kind: 'h2', text: 'A manager or package is missing on the target', id: 'manager-missing' },
      {
        kind: 'ul',
        items: [
          'Enable the repository that provides the package, then retry.',
          'Check whether the package name changed on the target distribution.',
          'Install the manager itself first if the target does not have it.',
          'Leave the package unselected if it has no equivalent; do not force a mismatched name.',
        ],
      },
      { kind: 'h2', text: 'A package exists on one OS but not the other', id: 'no-equivalent' },
      {
        kind: 'p',
        text: 'Cross-OS installation depends on available packages. There is no universal binary translation step. Use the target platform’s equivalent application, a container, or a virtual machine if you need the original environment.',
      },
      { kind: 'h2', text: 'The app rejects a backup after editing', id: 'invalid-backup' },
      {
        kind: 'p',
        text: 'A marker or JSON block was probably changed. Restore the original file if you still have it. Otherwise check that all four markers are present and each JSON block parses. Editing only the readable sections will not add packages to the import.',
      },
      { kind: 'h2', text: 'A backup is too large to import', id: 'oversized' },
      {
        kind: 'p',
        text: 'Imports currently accept up to 16 MiB. Remove large configuration files from the selection and export again. Individual configuration files over 2 MiB may already have been skipped during export.',
      },
      { kind: 'h2', text: 'The Windows uninstall entry is missing', id: 'uninstall-repair' },
      {
        kind: 'ol',
        items: [
          'Reinstall DistroMigrator into the same location.',
          'Open the app and go to Settings.',
          'Choose Uninstall DistroMigrator and confirm.',
          'If the entry is still missing, the installation registration is damaged; reinstall once more and retry before removing files by hand.',
        ],
      },
      { kind: 'h2', text: 'Windows warns about an unsigned installer', id: 'unsigned-installer' },
      {
        kind: 'p',
        text: 'The 0.1.0 build is unsigned. A SmartScreen or unknown-publisher warning is expected. Do not disable Windows security protections. A signed public release is a separate, future step.',
      },
      { kind: 'h2', text: 'Why does the documentation say “not tested”?', id: 'build-vs-runtime' },
      {
        kind: 'p',
        text: 'A finished build and passing static checks are not the same as installing, launching and using the app on real hardware. Where a test has not happened, these pages say so instead of implying otherwise.',
      },
    ],
    related: [
      { href: '/docs/scan-and-export', label: 'Scan and export' },
      { href: '/docs/installation/windows#uninstall', label: 'Windows uninstall' },
      { href: '/faq', label: 'FAQ' },
    ],
  },
]

export const DOC_INTRO = {
  title: 'Guides',
  intro: 'How to install DistroMigrator, scan a machine, move a Markdown backup and review what gets installed.',
  startTitle: 'Start here',
  startBody: 'The walkthrough covers a complete migration in order. Each guide below goes deeper on one stage.',
  startCta: 'Open the walkthrough',
  emptyGroup: 'Nothing in this section yet.',
} as const
