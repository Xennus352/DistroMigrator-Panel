import { Check, Cpu, FileCode2, FolderGit2, Lock, ShieldCheck, Terminal, WifiOff } from 'lucide-react'
import { useEffect, useState } from 'react'

import { cx } from '../lib/cx'
import { clamp } from '../lib/frameSequence'
import { SEASONS, type Season } from '../lib/season'

function smoothstep(e0: number, e1: number, x: number) {
  const t = clamp((x - e0) / Math.max(0.0001, e1 - e0), 0, 1)
  return t * t * (3 - 2 * t)
}

/**
 * Luxury Apple/Linear-grade 3D-perspective glassmorphic product showcase.
 * Native Retina-crisp vector UI, optical specular hairlines, live Dynamic Island
 * telemetry, smooth cursor parallax tilt, and seamless 5-beat scroll choreography.
 */
export function HeroStage3D({
  progress,
  isDark,
  season,
}: {
  progress: number
  isDark: boolean
  season: Season
}) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2
      setTilt({ x: nx, y: ny })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  const p = clamp(progress, 0, 1)
  const sm = SEASONS[season]

  // Beat weights (matching the 5-beat piecewise storyboard)
  const sourcePresence = 1 - smoothstep(0.18, 0.27, p)
  const sealBeat = smoothstep(0.20, 0.27, p) * (1 - smoothstep(0.33, 0.40, p))
  const blueprintBeat = smoothstep(0.35, 0.43, p) * (1 - smoothstep(0.56, 0.63, p))
  const bridgeBeat = smoothstep(0.58, 0.65, p) * (1 - smoothstep(0.71, 0.78, p))
  const restorePresence = smoothstep(0.73, 0.83, p)

  const isolatedCard = Math.max(sealBeat, bridgeBeat)
  const isBridge = bridgeBeat > sealBeat

  const rotY = -10 + tilt.x * 7
  const rotX = 5 - tilt.y * 5

  const sourceRows = [
    { mgr: 'WINGET', name: 'Git.Git', ver: '2.47.1', active: p >= 0.0 },
    { mgr: 'PACMAN', name: 'neovim', ver: '0.10.2', active: p >= 0.04 },
    { mgr: 'CARGO', name: 'ripgrep', ver: '14.1.1', active: p >= 0.08 },
    { mgr: 'FLATPAK', name: 'md.obsidian', ver: '1.7.7', active: p >= 0.12 },
    { mgr: 'DOTFILES', name: '.gitconfig · .zshrc', ver: '42 KB', active: p >= 0.15 },
  ]

  const blueprintBlocks = [
    { key: 'metadata', accent: 'text-sky-400 border-sky-400/30 bg-sky-400/10', code: 'host: "Windows 11 / Arch" · schema: 2' },
    { key: 'packages', accent: 'text-indigo-400 border-indigo-400/30 bg-indigo-400/10', code: 'winget(24) · pacman(18) · flatpak(6)' },
    { key: 'runtimes', accent: 'text-emerald-400 border-emerald-400/30 bg-emerald-400/10', code: 'node 24 · rust 1.85 · python 3.13' },
    { key: 'dotfiles', accent: 'text-amber-400 border-amber-400/30 bg-amber-400/10', code: '~/.gitconfig · ~/.zshrc (< 2 MB cap)' },
    { key: 'integrity', accent: 'text-emerald-400 border-emerald-400/40 bg-emerald-400/15', code: 'sha256: 9f4e8a2c…c81a ✓ verified' },
  ]

  const restoreRows = [
    { cmd: 'apt install git', status: 'Approved', ok: true },
    { cmd: 'apt install neovim', status: 'Approved', ok: true },
    { cmd: 'cargo install ripgrep', status: 'Approved', ok: true },
    { cmd: 'flatpak install obsidian', status: 'Approved', ok: true },
    { cmd: 'custom-local-tool', status: 'Manual review', ok: false },
  ]

  const windowShell = isDark
    ? 'border-white/12 bg-[#0b1220]/90 text-slate-100 shadow-[0_32px_90px_-24px_rgba(0,0,0,0.85),0_0_0_1px_rgba(255,255,255,0.06)_inset]'
    : 'border-slate-900/12 bg-[#0b1220]/[0.96] text-slate-100 shadow-[0_36px_90px_-28px_rgba(15,23,42,0.42),0_0_0_1px_rgba(255,255,255,0.12)_inset]'

  const pillShell = isDark
    ? 'border-white/14 bg-[#0f172a]/90 text-slate-100 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.75)]'
    : 'border-slate-900/12 bg-white/95 text-slate-900 shadow-[0_18px_40px_-14px_rgba(15,23,42,0.22)]'

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ perspective: '1400px' }}
    >
      {/* Subtle architectural dot-grid & volumetric seasonal studio glow */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: isDark
            ? 'radial-gradient(rgba(148,163,184,0.12) 1px, transparent 1px)'
            : 'radial-gradient(rgba(15,23,42,0.09) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          maskImage: 'radial-gradient(ellipse 75% 70% at 68% 50%, black 20%, transparent 100%)',
        }}
      />
      <div
        className="absolute top-[14%] right-[8%] h-[30rem] w-[30rem] rounded-full blur-[110px] transition-transform duration-300"
        style={{
          background: isDark ? sm.orbDark[0] : sm.orbLight[0],
          transform: `translate3d(${tilt.x * -18}px, ${tilt.y * -14}px, 0)`,
        }}
      />
      <div
        className="absolute right-[22%] bottom-[10%] h-[22rem] w-[22rem] rounded-full blur-[100px] transition-transform duration-300"
        style={{
          background: isDark ? sm.orbDark[1] : sm.orbLight[1],
          transform: `translate3d(${tilt.x * 16}px, ${tilt.y * 12}px, 0)`,
        }}
      />

      {/* STAGE CONTAINER — right half on desktop, lower centered on mobile */}
      <div className="mx-auto flex h-full w-full max-w-[1200px] items-center justify-end px-4 sm:px-6 lg:px-8 max-lg:items-end max-lg:justify-center max-lg:pb-14">
        {/* ==============================================================
            BEAT 01: SOURCE WORKSTATION WINDOW (3D Perspective Glass)
            ============================================================== */}
        {sourcePresence > 0.01 && (
          <div
            className="relative w-full max-w-[490px] max-lg:max-w-[390px] max-sm:max-w-[330px]"
            style={{
              opacity: sourcePresence,
              transform: `translate3d(${(1 - sourcePresence) * -60}px, ${(1 - sourcePresence) * 24}px, 0) rotateY(${rotY}deg) rotateX(${rotX}deg) scale(${0.92 + sourcePresence * 0.08})`,
              transformStyle: 'preserve-3d',
              transition: 'transform 140ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {/* Main flagship desktop window */}
            <div className={cx('relative overflow-hidden rounded-[22px] border backdrop-blur-2xl', windowShell)}>
              {/* Top specular highlight line */}
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-400/50 to-transparent" />

              {/* Window Chrome + Dynamic Island */}
              <div className="flex items-center justify-between border-b border-white/8 px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-[#ff5f56]" />
                  <span className="size-2.5 rounded-full bg-[#ffbd2e]" />
                  <span className="size-2.5 rounded-full bg-[#27c93f]" />
                </div>
                <div className="flex items-center gap-2 rounded-full border border-sky-400/30 bg-black/70 px-3 py-1 font-mono text-[10px] font-medium text-sky-300">
                  <span className="size-1.5 animate-pulse rounded-full bg-sky-400" />
                  Scanning 14+ managers
                </div>
                <span className="font-mono text-[10px] text-slate-500">v0.1.2</span>
              </div>

              {/* Package Scan Rows */}
              <div className="space-y-2 p-4 sm:p-5">
                {sourceRows.map((row) => (
                  <div
                    key={row.name}
                    className={cx(
                      'flex items-center justify-between rounded-xl border px-3.5 py-2.5 transition-all duration-300',
                      row.active
                        ? 'border-sky-400/30 bg-sky-400/[0.07]'
                        : 'border-white/6 bg-white/[0.02] opacity-55',
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <span className="rounded-md bg-white/8 px-2 py-0.5 font-mono text-[10px] font-bold text-sky-300">
                        {row.mgr}
                      </span>
                      <span className="font-mono text-[12px] font-semibold text-white">{row.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-slate-400">{row.ver}</span>
                      <span
                        className={cx(
                          'flex size-4 items-center justify-center rounded-full',
                          row.active ? 'bg-emerald-400/20 text-emerald-300' : 'bg-white/5 text-slate-600',
                        )}
                      >
                        <Check className="size-2.5" strokeWidth={3} />
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Bottom bar */}
              <div className="flex items-center justify-between border-t border-white/8 bg-white/[0.02] px-4 py-2.5 font-mono text-[10.5px] text-slate-400">
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <ShieldCheck className="size-3.5" />
                  Read-only scan · 0 changes
                </span>
                <span>distromigrator-backup.md</span>
              </div>
            </div>

            {/* Floating Depth Pill 1 (top-right) */}
            <div
              className={cx(
                'absolute -top-5 -right-4 hidden items-center gap-2 rounded-2xl border px-3.5 py-2 backdrop-blur-xl sm:flex',
                pillShell,
              )}
              style={{ transform: 'translateZ(42px)' }}
            >
              <Cpu className="size-4 text-sky-500" />
              <div className="leading-tight">
                <span className="block font-mono text-[10px] font-bold uppercase opacity-60">Cross-OS</span>
                <span className="block text-[12px] font-bold">Win ↔ Linux</span>
              </div>
            </div>

            {/* Floating Depth Pill 2 (bottom-left) */}
            <div
              className={cx(
                'absolute -bottom-5 -left-5 hidden items-center gap-2 rounded-2xl border px-3.5 py-2 backdrop-blur-xl sm:flex',
                pillShell,
              )}
              style={{ transform: 'translateZ(52px)' }}
            >
              <WifiOff className="size-4 text-emerald-500" />
              <div className="leading-tight">
                <span className="block font-mono text-[10px] font-bold uppercase opacity-60">Privacy</span>
                <span className="block text-[12px] font-bold">Zero Cloud</span>
              </div>
            </div>
          </div>
        )}

        {/* ==============================================================
            BEATS 02 & 04: ISOLATED SEALED MARKDOWN MONOLITH (Dead Center)
            ============================================================== */}
        {isolatedCard > 0.01 && (
          <div
            className="pointer-events-none fixed inset-0 flex items-center justify-center px-4"
            style={{
              opacity: isolatedCard,
              transform: `translate3d(${(isBridge ? smoothstep(0.58, 0.74, p) - 0.5 : smoothstep(0.22, 0.36, p) - 0.5) * 140}px, 0, 0) rotateY(${tilt.x * 10}deg) rotateX(${-tilt.y * 8}deg) scale(${0.9 + isolatedCard * 0.1})`,
            }}
          >
            <div className={cx('relative w-full max-w-[360px] overflow-hidden rounded-[24px] border p-6 backdrop-blur-2xl', windowShell)}>
              <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-sky-400 via-indigo-400 to-emerald-400" />
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/12 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-300">
                  <Lock className="size-3" />
                  SHA-256 SEALED
                </span>
                <span className="font-mono text-[11px] text-slate-400">Schema v2</span>
              </div>
              <div className="mt-5 flex items-center gap-3.5">
                <span className="flex size-12 items-center justify-center rounded-2xl border border-sky-400/30 bg-sky-400/15 text-sky-300">
                  <FileCode2 className="size-6" />
                </span>
                <div>
                  <p className="font-mono text-[16px] font-bold text-white">distromigrator.md</p>
                  <p className="text-[12px] text-slate-400">
                    {isBridge ? 'Arriving at target machine…' : 'Portable inventory · 48 packages'}
                  </p>
                </div>
              </div>
              <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400"
                  style={{ width: isBridge ? '88%' : '56%' }}
                />
              </div>
            </div>
          </div>
        )}

        {/* ==============================================================
            BEAT 03: STAGGERED 3D BLUEPRINT CODE-GLASS STACK
            ============================================================== */}
        {blueprintBeat > 0.01 && (
          <div
            className="relative w-full max-w-[490px] max-lg:max-w-[390px] max-sm:max-w-[330px]"
            style={{
              opacity: blueprintBeat,
              transform: `translate3d(0, ${(1 - blueprintBeat) * 28}px, 0) rotateY(${rotY * 0.85}deg) rotateX(${rotX * 0.85}deg) scale(${0.92 + blueprintBeat * 0.08})`,
              transformStyle: 'preserve-3d',
            }}
          >
            <div className={cx('relative overflow-hidden rounded-[22px] border p-5 backdrop-blur-2xl', windowShell)}>
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/60 to-transparent" />
              <div className="mb-4 flex items-center justify-between">
                <span className="flex items-center gap-2 font-mono text-[11px] font-bold text-indigo-300">
                  <FolderGit2 className="size-4" />
                  distromigrator-backup.md
                </span>
                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] text-slate-400">
                  UTF-8 · Git-diffable
                </span>
              </div>

              <div className="space-y-2.5">
                {blueprintBlocks.map((blk, idx) => (
                  <div
                    key={blk.key}
                    className="flex flex-col gap-1 rounded-xl border border-white/8 bg-white/[0.03] px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                    style={{
                      transform: `translateX(${(1 - smoothstep(0.36 + idx * 0.025, 0.44 + idx * 0.025, p)) * 18}px)`,
                      transition: 'transform 240ms ease-out',
                    }}
                  >
                    <span className={cx('w-fit rounded-md border px-2 py-0.5 font-mono text-[10.5px] font-bold', blk.accent)}>
                      {blk.key}
                    </span>
                    <span className="truncate font-mono text-[11.5px] text-slate-300">{blk.code}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==============================================================
            BEAT 05: TARGET RESTORE WINDOW (3D Perspective Glass)
            ============================================================== */}
        {restorePresence > 0.01 && (
          <div
            className="relative w-full max-w-[490px] max-lg:max-w-[390px] max-sm:max-w-[330px]"
            style={{
              opacity: restorePresence,
              transform: `translate3d(${(1 - restorePresence) * 60}px, ${(1 - restorePresence) * 20}px, 0) rotateY(${rotY}deg) rotateX(${rotX}deg) scale(${0.92 + restorePresence * 0.08})`,
              transformStyle: 'preserve-3d',
              transition: 'transform 140ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <div className={cx('relative overflow-hidden rounded-[22px] border backdrop-blur-2xl', windowShell)}>
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/60 to-transparent" />
              <div className="flex items-center justify-between border-b border-white/8 px-4 py-3">
                <div className="flex items-center gap-2 font-mono text-[11px] font-bold text-emerald-300">
                  <Terminal className="size-3.5" />
                  Target Restore Plan
                </div>
                <span className="rounded-full border border-emerald-400/30 bg-emerald-400/12 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                  Shell-free pkexec
                </span>
              </div>

              <div className="space-y-2 p-4 sm:p-5">
                {restoreRows.map((row) => (
                  <div
                    key={row.cmd}
                    className={cx(
                      'flex items-center justify-between rounded-xl border px-3.5 py-2.5',
                      row.ok ? 'border-emerald-400/25 bg-emerald-400/[0.06]' : 'border-amber-400/25 bg-amber-400/[0.06]',
                    )}
                  >
                    <span className="font-mono text-[12px] font-semibold text-white">{row.cmd}</span>
                    <span
                      className={cx(
                        'rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold',
                        row.ok ? 'bg-emerald-400/20 text-emerald-300' : 'bg-amber-400/20 text-amber-300',
                      )}
                    >
                      {row.status}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between border-t border-white/8 bg-white/[0.02] px-4 py-2.5 font-mono text-[10.5px] text-emerald-400">
                <span>✓ 4 approved · 1 held for review</span>
                <span className="text-slate-400">Zero silent installs</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
