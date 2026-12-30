import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

export function WindowsIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M2 3.5 10.8 2.3v8.8H2V3.5zm9.9-1.3L22 1v10.1h-10.1V2.2zM2 12.2h8.8v8.8L2 19.8v-7.6zm9.9 0H22v10.1l-10.1-1.3v-8.8z" />
    </svg>
  )
}

export function UbuntuIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="7.5" />
      <circle cx="19.5" cy="12" r="2.1" fill="currentColor" stroke="none" />
      <circle cx="8.2" cy="5.5" r="2.1" fill="currentColor" stroke="none" />
      <circle cx="8.2" cy="18.5" r="2.1" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function DebianIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M13.5 11.2c.3.9-.3 1.9-1.2 2-1.2.2-2.2-.8-2.2-2.1 0-1.9 1.6-3.3 3.5-3.1 2.5.3 4.1 2.6 3.7 5.2-.6 3.5-4.1 5.6-7.6 4.8C5.9 17.1 3.7 13 4.8 8.9 6.1 4.1 11.2 1.7 16 3.4c3.2 1.1 5.2 4.3 4.9 7.8" />
    </svg>
  )
}

export function FedoraIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M12 2.5a9.5 9.5 0 1 0 9.5 9.5V5.5A3 3 0 0 0 18.5 2.5H12Z" />
      <path d="M9.5 15.5a2.5 2.5 0 1 1 0-5h5a2.5 2.5 0 1 0 0-5" />
      <path d="M12 8v8" />
    </svg>
  )
}

export function ArchIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2.2c-.8 2-1.4 3.4-2.3 5.2.6.6 1.3 1.3 2.5 2.1-1.3-.5-2.1-1-2.8-1.5C8 11 6.2 14.5 3.2 21.2c2.7-1.5 4.8-2.4 6.8-2.8-.1-.4-.1-.8-.1-1.3 0-1.9 1-3.3 2.1-3.2 1.1.1 2 1.5 2 3.4 0 .4 0 .8-.1 1.1 2 .4 4.1 1.3 6.9 2.8-.5-1-.9-1.9-1.4-2.8-.7-.5-1.5-1.2-3-1.9 1 .3 1.8.6 2.4 1C15.5 11.4 14.2 7.5 12 2.2Z" />
    </svg>
  )
}

export function MacOsIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M16.7 12.6c0-2.1 1.7-3.1 1.8-3.2-1-1.5-2.5-1.7-3-1.7-1.3-.1-2.5.8-3.1.8-.6 0-1.6-.7-2.7-.7-1.4 0-2.7.8-3.4 2.1-1.5 2.5-.4 6.2 1 8.2.7 1 1.5 2.1 2.6 2 1 0 1.4-.7 2.7-.7 1.2 0 1.6.7 2.7.7 1.1 0 1.8-1 2.5-2 .8-1.1 1.1-2.2 1.1-2.3 0-.1-2.2-.8-2.2-3.2ZM14.6 6.2c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.5.6-1 1.6-.9 2.6 1 .1 2-.5 2.5-1.2Z" />
    </svg>
  )
}

export function ArtifactOsBadge({
  platform,
  format,
  className = 'size-5',
}: {
  platform: 'windows' | 'linux' | 'macos'
  format: 'exe' | 'msi' | 'deb' | 'rpm' | 'appimage' | 'dmg'
  className?: string
}) {
  if (platform === 'windows') {
    return <WindowsIcon className={`${className} text-sky-400`} />
  }
  if (platform === 'macos') {
    return <MacOsIcon className={`${className} text-ink`} />
  }
  if (format === 'deb') {
    return <UbuntuIcon className={`${className} text-orange-400`} />
  }
  if (format === 'rpm') {
    return <FedoraIcon className={`${className} text-blue-400`} />
  }
  return <ArchIcon className={`${className} text-cyan-400`} />
}

export function formatDistroHint(format: 'exe' | 'msi' | 'deb' | 'rpm' | 'appimage' | 'dmg'): string {
  switch (format) {
    case 'deb': return 'Ubuntu · Debian'
    case 'rpm': return 'Fedora'
    case 'appimage': return 'Arch · Universal Linux'
    case 'exe': return 'Windows 10 / 11 Setup'
    case 'msi': return 'Windows MSI'
    case 'dmg': return 'macOS'
  }
}
