import { ArrowDown, ArrowRight, CheckCircle2, FileCode2, ShieldCheck, SkipForward, Sparkles } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'

import { ButtonLink } from './Button'
import { cx } from '../lib/cx'
import { clamp, FrameSequencePlayer, mapProgressToFrame, type FrameSequenceManifest } from '../lib/frameSequence'
import { useLang } from '../lib/i18n'
import { SEASONS, type Season } from '../lib/season'
import { useTheme } from '../lib/theme'

type BeatId = 'opening' | 'transition-1' | 'development' | 'transition-2' | 'resolution'

const BEATS: Array<{ id: BeatId; start: number; end: number; labelEn: string; labelMy: string }> = [
  { id: 'opening', start: 0.0, end: 0.22, labelEn: '01 · Scan', labelMy: '၀၁ · Scan' },
  { id: 'transition-1', start: 0.22, end: 0.36, labelEn: '02 · Export', labelMy: '၀၂ · Export' },
  { id: 'development', start: 0.36, end: 0.60, labelEn: '03 · .md File', labelMy: '၀၃ · .md ဖိုင်' },
  { id: 'transition-2', start: 0.60, end: 0.74, labelEn: '04 · Transfer', labelMy: '၀၄ · ရွှေ့ပြောင်း' },
  { id: 'resolution', start: 0.74, end: 1.0, labelEn: '05 · Restore', labelMy: '၀၅ · ပြန်ထည့်' },
]

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / Math.max(0.0001, edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function drawProceduralStory(ctx: CanvasRenderingContext2D, width: number, height: number, progress: number, isDark: boolean, season: Season) {
  const isCompact = width < 760
  const p = clamp(progress, 0, 1)
  const sm = SEASONS[season]

  const pal = isDark
    ? {
        bg0: '#070d16',
        bg1: '#0b1626',
        bg2: '#09111d',
        orb1: sm.orbDark[0],
        orb2: sm.orbDark[1],
        grid: 'rgba(148, 163, 184, 0.06)',
        particleA: sm.particleDark,
        particleB: 'rgba(129, 140, 248, 0.26)',
        cardBg: 'rgba(15, 22, 35, 0.94)',
        cardBorder: 'rgba(56, 189, 248, 0.35)',
        cardHeader: 'rgba(255, 255, 255, 0.05)',
        rowBg: 'rgba(255, 255, 255, 0.03)',
        rowActive: 'rgba(56, 189, 248, 0.12)',
        rowBorder: 'rgba(255, 255, 255, 0.08)',
        textPrimary: '#f8fafc',
        textMuted: '#94a3b8',
        accent: '#38bdf8',
        indigo: '#a5b4fc',
        ok: '#34d399',
        warn: '#fbbf24',
      }
    : {
        bg0: '#e9eef5',
        bg1: '#e1e9f4',
        bg2: '#eaf0f7',
        orb1: sm.orbLight[0],
        orb2: sm.orbLight[1],
        grid: 'rgba(15, 23, 42, 0.065)',
        particleA: sm.particleLight,
        particleB: 'rgba(79, 70, 229, 0.24)',
        cardBg: 'rgba(255, 255, 255, 0.97)',
        cardBorder: 'rgba(15, 23, 42, 0.18)',
        cardHeader: 'rgba(15, 23, 42, 0.05)',
        rowBg: 'rgba(15, 23, 42, 0.03)',
        rowActive: 'rgba(3, 105, 161, 0.10)',
        rowBorder: 'rgba(15, 23, 42, 0.10)',
        textPrimary: '#0b1220',
        textMuted: '#3f4e66',
        accent: '#0369a1',
        indigo: '#4f46e5',
        ok: '#047857',
        warn: '#b45309',
      }

  const bg = ctx.createLinearGradient(0, 0, width, height)
  bg.addColorStop(0, pal.bg0)
  bg.addColorStop(0.5, pal.bg1)
  bg.addColorStop(1, pal.bg2)
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, width, height)

  const orbX = width * (0.68 - p * 0.16 + Math.sin(p * Math.PI * 2) * 0.08)
  const orbY = height * (0.45 + Math.cos(p * Math.PI * 2) * 0.08)
  const glow = ctx.createRadialGradient(orbX, orbY, 20, orbX, orbY, Math.max(width, height) * 0.5)
  glow.addColorStop(0, pal.orb1)
  glow.addColorStop(0.55, pal.orb2)
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, width, height)

  const gridStep = isCompact ? 34 : 44
  const offsetX = (-p * 240) % gridStep
  const offsetY = (Math.sin(p * Math.PI) * 16) % gridStep
  ctx.save()
  ctx.strokeStyle = pal.grid
  ctx.lineWidth = 1
  for (let x = offsetX; x < width; x += gridStep) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, height)
    ctx.stroke()
  }
  for (let y = offsetY; y < height; y += gridStep) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(width, y)
    ctx.stroke()
  }
  ctx.restore()

  ctx.save()
  for (let i = 0; i < 20; i += 1) {
    const seed = i * 137.5
    const px = ((seed * 3.1 - p * (300 + (i % 5) * 80)) % (width + 80) + (width + 80)) % (width + 80) - 40
    const py = ((seed * 1.9) % (height * 0.8)) + height * 0.1
    const r = 1.2 + (i % 3) * 0.8
    ctx.fillStyle = i % 2 === 0 ? pal.particleA : pal.particleB
    ctx.beginPath()
    ctx.arc(px, py, r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()

  const stageCenterX = isCompact ? width * 0.5 : width * 0.7
  const stageCenterY = isCompact ? height * 0.68 : height * 0.5

  // BEAT 01: SOURCE WORKSTATION
  const sourceExit = smoothstep(0.19, 0.30, p)
  if (sourceExit < 0.99) {
    ctx.save()
    const x = stageCenterX - sourceExit * width * 0.82
    const y = stageCenterY
    ctx.globalAlpha = 1 - sourceExit

    const cardW = isCompact ? Math.min(width - 44, 300) : 348
    const cardH = isCompact ? 196 : 244

    ctx.shadowColor = isDark ? 'rgba(0,0,0,0.45)' : 'rgba(15,23,42,0.10)'
    ctx.shadowBlur = 28
    ctx.shadowOffsetY = 12
    roundRectPath(ctx, x - cardW / 2, y - cardH / 2, cardW, cardH, 20)
    ctx.fillStyle = pal.cardBg
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.shadowOffsetY = 0
    ctx.lineWidth = 1.5
    ctx.strokeStyle = pal.cardBorder
    ctx.stroke()

    ctx.fillStyle = pal.cardHeader
    roundRectPath(ctx, x - cardW / 2 + 12, y - cardH / 2 + 12, cardW - 24, 28, 9)
    ctx.fill()

    ;['#ef4444', '#f59e0b', '#10b981'].forEach((col, i) => {
      ctx.fillStyle = col
      ctx.beginPath()
      ctx.arc(x - cardW / 2 + 26 + i * 13, y - cardH / 2 + 26, 3.8, 0, Math.PI * 2)
      ctx.fill()
    })
    ctx.fillStyle = pal.textMuted
    ctx.font = '600 11px "JetBrains Mono", monospace'
    ctx.fillText('SOURCE · WINDOWS / LINUX', x - cardW / 2 + 72, y - cardH / 2 + 30)

    const pkgs = ['winget · git', 'pacman · neovim', 'cargo · rustup', 'flatpak · obsidian', 'dotfiles · .gitconfig']
    const scanPhase = clamp(p / 0.2, 0, 1)
    pkgs.forEach((label, idx) => {
      const rowY = y - cardH / 2 + 58 + idx * 32
      const active = scanPhase >= idx / pkgs.length
      roundRectPath(ctx, x - cardW / 2 + 16, rowY, cardW - 32, 24, 8)
      ctx.fillStyle = active ? pal.rowActive : pal.rowBg
      ctx.fill()
      ctx.strokeStyle = active ? pal.accent : pal.rowBorder
      ctx.lineWidth = 1
      ctx.stroke()

      ctx.fillStyle = active ? pal.textPrimary : pal.textMuted
      ctx.font = '500 11.5px "JetBrains Mono", monospace'
      ctx.fillText(label, x - cardW / 2 + 28, rowY + 16)

      ctx.fillStyle = active ? pal.ok : pal.textMuted
      ctx.fillText(active ? '✓' : '·', x + cardW / 2 - 36, rowY + 16)
    })
    ctx.restore()
  }

  // ISOLATED TRAVELLING BACKUP ARTIFACT (Transition Beats 02 & 04)
  const t1Alpha = smoothstep(0.20, 0.26, p) * (1 - smoothstep(0.33, 0.39, p))
  const t2Alpha = smoothstep(0.58, 0.64, p) * (1 - smoothstep(0.71, 0.77, p))
  const crateAlpha = Math.max(t1Alpha, t2Alpha)
  if (crateAlpha > 0.01) {
    const isSecond = t2Alpha > t1Alpha
    const travel = isSecond ? smoothstep(0.58, 0.76, p) : smoothstep(0.20, 0.38, p)
    const cx = width * (0.22 + travel * 0.56)
    const cy = height * 0.5 + Math.sin(travel * Math.PI) * -24

    ctx.save()
    ctx.globalAlpha = crateAlpha

    const trail = ctx.createLinearGradient(cx - 220, cy, cx + 40, cy)
    trail.addColorStop(0, 'rgba(56, 189, 248, 0)')
    trail.addColorStop(0.7, isDark ? 'rgba(56, 189, 248, 0.45)' : 'rgba(2, 132, 199, 0.35)')
    trail.addColorStop(1, 'rgba(99, 102, 241, 0)')
    ctx.strokeStyle = trail
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(cx - 220, cy)
    ctx.lineTo(cx + 30, cy)
    ctx.stroke()

    const bw = 210
    const bh = 116
    ctx.translate(cx, cy)
    ctx.rotate((travel - 0.5) * 0.07)
    ctx.shadowColor = isDark ? 'rgba(0,0,0,0.45)' : 'rgba(15,23,42,0.12)'
    ctx.shadowBlur = 24
    ctx.shadowOffsetY = 10
    roundRectPath(ctx, -bw / 2, -bh / 2, bw, bh, 18)
    ctx.fillStyle = pal.cardBg
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.shadowOffsetY = 0
    ctx.lineWidth = 1.8
    ctx.strokeStyle = pal.accent
    ctx.stroke()

    ctx.fillStyle = pal.accent
    ctx.font = '700 10.5px "JetBrains Mono", monospace'
    ctx.fillText('SCHEMA V2 · SHA-256', -bw / 2 + 18, -bh / 2 + 28)

    ctx.fillStyle = pal.textPrimary
    ctx.font = '700 15px "JetBrains Mono", monospace'
    ctx.fillText('backup.md', -bw / 2 + 18, -bh / 2 + 56)

    ctx.fillStyle = pal.textMuted
    ctx.font = '500 11px "JetBrains Mono", monospace'
    ctx.fillText(isSecond ? '-> TARGET' : 'PORTABLE FILE', -bw / 2 + 18, -bh / 2 + 80)

    roundRectPath(ctx, -bw / 2 + 18, bh / 2 - 20, bw - 36, 5, 3)
    ctx.fillStyle = pal.rowBg
    ctx.fill()
    roundRectPath(ctx, -bw / 2 + 18, bh / 2 - 20, (bw - 36) * (0.4 + travel * 0.6), 5, 3)
    ctx.fillStyle = pal.ok
    ctx.fill()
    ctx.restore()
  }

  // BEAT 03: MARKDOWN BLUEPRINT
  const bpIn = smoothstep(0.35, 0.42, p)
  const bpOut = smoothstep(0.56, 0.63, p)
  const bpAlpha = bpIn * (1 - bpOut)
  if (bpAlpha > 0.01) {
    ctx.save()
    ctx.globalAlpha = bpAlpha
    const scale = 0.94 + bpIn * 0.06 - bpOut * 0.05
    const bw = isCompact ? Math.min(width - 40, 304) : 356
    const bh = isCompact ? 212 : 270

    ctx.translate(stageCenterX, stageCenterY)
    ctx.scale(scale, scale)

    ctx.shadowColor = isDark ? 'rgba(0,0,0,0.45)' : 'rgba(15,23,42,0.10)'
    ctx.shadowBlur = 28
    ctx.shadowOffsetY = 12
    roundRectPath(ctx, -bw / 2, -bh / 2, bw, bh, 20)
    ctx.fillStyle = pal.cardBg
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.shadowOffsetY = 0
    ctx.lineWidth = 1.5
    ctx.strokeStyle = pal.indigo
    ctx.stroke()

    ctx.fillStyle = pal.indigo
    ctx.font = '700 11px "JetBrains Mono", monospace'
    ctx.fillText('distromigrator-backup.md', -bw / 2 + 18, -bh / 2 + 28)

    const blocks = [
      { tag: 'metadata', color: pal.accent, desc: 'OS · Schema v2' },
      { tag: 'packages', color: pal.indigo, desc: 'Explicit apps' },
      { tag: 'tools', color: pal.ok, desc: 'Node · Rust · Python' },
      { tag: 'dotfiles', color: pal.warn, desc: 'Selected configs' },
      { tag: 'integrity', color: pal.ok, desc: 'SHA-256 verified' },
    ]
    const localBp = smoothstep(0.38, 0.55, p)
    blocks.forEach((blk, idx) => {
      const y = -bh / 2 + 44 + idx * 42
      const lit = localBp >= idx * 0.18
      roundRectPath(ctx, -bw / 2 + 16, y, bw - 32, 34, 9)
      ctx.fillStyle = lit ? pal.rowActive : pal.rowBg
      ctx.fill()
      ctx.strokeStyle = lit ? blk.color : pal.rowBorder
      ctx.lineWidth = 1
      ctx.stroke()

      ctx.fillStyle = blk.color
      ctx.font = '600 11px "JetBrains Mono", monospace'
      ctx.fillText(blk.tag, -bw / 2 + 26, y + 21)

      ctx.fillStyle = pal.textMuted
      ctx.font = '500 11px "Inter", sans-serif'
      ctx.fillText(blk.desc, -bw / 2 + 112, y + 21)
    })
    ctx.restore()
  }

  // BEAT 05: TARGET MACHINE REVIEW
  const targetIn = smoothstep(0.72, 0.82, p)
  if (targetIn > 0.01) {
    ctx.save()
    const x = stageCenterX + (1 - targetIn) * width * 0.42
    const y = stageCenterY
    ctx.globalAlpha = targetIn

    const cw = isCompact ? Math.min(width - 44, 304) : 352
    const ch = isCompact ? 210 : 254

    ctx.shadowColor = isDark ? 'rgba(0,0,0,0.45)' : 'rgba(15,23,42,0.10)'
    ctx.shadowBlur = 28
    ctx.shadowOffsetY = 12
    roundRectPath(ctx, x - cw / 2, y - ch / 2, cw, ch, 20)
    ctx.fillStyle = pal.cardBg
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.shadowOffsetY = 0
    ctx.lineWidth = 1.5
    ctx.strokeStyle = pal.ok
    ctx.stroke()

    ctx.fillStyle = pal.ok
    ctx.font = '700 11px "JetBrains Mono", monospace'
    ctx.fillText('TARGET · REVIEW PLAN', x - cw / 2 + 18, y - ch / 2 + 28)

    const items = [
      { name: 'git', state: 'APPROVED', color: pal.ok },
      { name: 'neovim', state: 'APPROVED', color: pal.ok },
      { name: 'ripgrep', state: 'APPROVED', color: pal.ok },
      { name: 'custom-app', state: 'REVIEW', color: pal.warn },
    ]
    const checkProg = smoothstep(0.78, 0.94, p)
    items.forEach((item, idx) => {
      const rowY = y - ch / 2 + 46 + idx * 42
      const done = checkProg >= idx * 0.25
      roundRectPath(ctx, x - cw / 2 + 16, rowY, cw - 32, 34, 9)
      ctx.fillStyle = done ? pal.rowActive : pal.rowBg
      ctx.fill()
      ctx.strokeStyle = done ? item.color : pal.rowBorder
      ctx.lineWidth = 1
      ctx.stroke()

      ctx.fillStyle = pal.textPrimary
      ctx.font = '600 12px "JetBrains Mono", monospace'
      ctx.fillText(item.name, x - cw / 2 + 26, rowY + 21)

      ctx.fillStyle = item.color
      ctx.font = '700 10px "JetBrains Mono", monospace'
      ctx.fillText(item.state, x + cw / 2 - 86, rowY + 21)
    })

    ctx.fillStyle = pal.ok
    ctx.font = '600 11px "JetBrains Mono", monospace'
    ctx.fillText('✓ Shell-free · Zero silent installs', x - cw / 2 + 18, y + ch / 2 - 16)
    ctx.restore()
  }
}

export function CinematicScrollStory() {
  const { lang, t } = useLang()
  const { theme, season } = useTheme()
  const isDark = theme === 'dark'
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const progressRef = useRef(0)
  const [progress, setProgress] = useState(0)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [manifest, setManifest] = useState<FrameSequenceManifest | null>(null)
  const playerRef = useRef<FrameSequencePlayer | null>(null)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    let active = true
    fetch('/scroll-story/manifest.json')
      .then((res) => (res.ok ? (res.json() as Promise<FrameSequenceManifest>) : null))
      .then((data) => {
        if (!active || !data) return
        setManifest(data)
      })
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (reducedMotion) return
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    let rafId = 0
    const render = () => {
      rafId = 0
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas.getBoundingClientRect()
      const w = Math.max(1, Math.round(rect.width))
      const h = Math.max(1, Math.round(rect.height))
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr
        canvas.height = h * dpr
      }
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.save()
      ctx.scale(dpr, dpr)

      const p = progressRef.current
      if (manifest && manifest.frameCount > 0 && playerRef.current) {
        const frameIdx = mapProgressToFrame(p, manifest)
        playerRef.current.requestAround(frameIdx)
        const bmp = playerRef.current.getBestAvailable(frameIdx)
        if (bmp) {
          const scale = Math.max(w / bmp.width, h / bmp.height)
          const dw = bmp.width * scale
          const dh = bmp.height * scale
          ctx.drawImage(bmp, (w - dw) / 2, (h - dh) / 2, dw, dh)
          ctx.restore()
          return
        }
      }

      drawProceduralStory(ctx, w, h, p, isDark, season)
      ctx.restore()
    }

    if (manifest && manifest.frameCount > 0) {
      playerRef.current?.destroy()
      playerRef.current = new FrameSequencePlayer(manifest, () => {
        if (!rafId) rafId = window.requestAnimationFrame(render)
      })
    }

    const onScroll = () => {
      const rect = container.getBoundingClientRect()
      const stageHeight = window.innerHeight
      const travel = Math.max(1, rect.height - stageHeight)
      const scrolled = clamp(-rect.top, 0, travel)
      const next = scrolled / travel
      progressRef.current = next
      setProgress((prev) => (Math.abs(prev - next) > 0.002 ? next : prev))
      if (!rafId) rafId = window.requestAnimationFrame(render)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (rafId) window.cancelAnimationFrame(rafId)
      playerRef.current?.destroy()
      playerRef.current = null
    }
  }, [manifest, reducedMotion, isDark, season])

  const activeBeat =
    BEATS.find((b) => progress >= b.start && progress < b.end)?.id ??
    (progress >= 0.74 ? 'resolution' : 'opening')

  const chapters = {
    opening: {
      eyebrow: t('01 · Scan', '၀၁ · Scan'),
      title: t('Move apps between Windows & Linux.', 'Windows နဲ့ Linux ကြား App တွေ ပြောင်းရွှေ့ပါ။'),
      body: t('Scan 14+ package managers in one click.', 'Package manager ၁၄ ခုကျော်ကို တစ်ချက်တည်း Scan လုပ်ပါ။'),
    },
    development: {
      eyebrow: t('03 · Backup', '၀၃ · Backup'),
      title: t('One readable .md file.', 'ဖတ်ရလွယ်တဲ့ .md ဖိုင်တစ်ခုတည်း။'),
      body: t('SHA-256 verified. Zero cloud accounts.', 'SHA-256 စစ်ဆေးပြီး။ အကောင့် မလိုပါ။'),
    },
    resolution: {
      eyebrow: t('05 · Restore', '၀၅ · Restore'),
      title: t('Review before you install.', 'မထည့်ခင် ကိုယ်တိုင် စစ်ဆေးပါ။'),
      body: t('Preview every command. Shell-free & safe.', 'Command တိုင်းကို ကြိုမြင်ရပြီး လုံခြုံစွာ ထည့်သွင်းပါ။'),
    },
  }

  const headlineClass =
    lang === 'my'
      ? 'mt-3 font-display text-[clamp(1.6rem,2.7vw,2.5rem)] leading-[1.38] font-bold text-ink'
      : 'mt-3 font-display text-[clamp(2.1rem,3.9vw,3.4rem)] leading-[1.06] font-bold tracking-[-0.03em] text-ink'

  if (reducedMotion) {
    return (
      <section className="border-b border-ink/10 bg-paper py-14 text-ink">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center gap-2 font-mono text-[0.75rem] text-accent">
            <Sparkles className="size-3.5" aria-hidden="true" />
            {t('DistroMigrator · Migration Flow', 'DistroMigrator · လုပ်ဆောင်ပုံ')}
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {(['opening', 'development', 'resolution'] as const).map((key) => (
              <article key={key} className="rounded-[var(--radius-lg)] border border-ink/10 bg-card p-6 shadow-[var(--shadow-offset)]">
                <p className="font-mono text-[0.7rem] font-semibold text-accent uppercase">{chapters[key].eyebrow}</p>
                <h2 className="mt-2 font-display text-[1.35rem] leading-snug font-bold">{chapters[key].title}</h2>
                <p className="mt-2 text-[0.9rem] text-graphite">{chapters[key].body}</p>
              </article>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink to="/downloads" size="md" icon={<ArrowRight className="size-4" strokeWidth={2.2} />}>
              {t('Download', 'ဒေါင်းလုဒ်')}
            </ButtonLink>
            <ButtonLink to="/walkthrough" variant="paper" size="md">
              {t('Walkthrough', 'လမ်းညွှန်')}
            </ButtonLink>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section
      ref={containerRef}
      aria-label={t('DistroMigrator visual story', 'DistroMigrator အမြင်ဇာတ်လမ်း')}
      className="relative h-[520svh] border-b border-ink/10 bg-page text-ink"
    >
      <div className="sticky top-16 flex h-[calc(100svh-4rem)] w-full flex-col overflow-hidden">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />

        {/* Adaptive light/dark gradient scrim for crisp text legibility */}
        <div
          aria-hidden="true"
          className={cx(
            'pointer-events-none absolute inset-0',
            isDark
              ? 'bg-gradient-to-r from-[#070d16]/92 via-[#070d16]/62 to-transparent max-lg:bg-gradient-to-b max-lg:from-[#070d16]/92 max-lg:via-[#070d16]/68 max-lg:to-transparent'
              : 'bg-gradient-to-r from-[#e9eef5]/94 via-[#e9eef5]/68 to-transparent max-lg:bg-gradient-to-b max-lg:from-[#e9eef5]/94 max-lg:via-[#e9eef5]/72 max-lg:to-transparent',
          )}
        />

        {/* Top status row */}
        <div className="relative z-20 mx-auto flex w-full max-w-[1200px] shrink-0 items-center justify-between gap-4 px-4 pt-4 pb-2 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-ink/12 bg-card/80 px-3 py-1 backdrop-blur-md">
            <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
            <span className="whitespace-nowrap font-mono text-[0.72rem] font-medium text-ink">
              {BEATS.find((b) => b.id === activeBeat)?.[lang === 'my' ? 'labelMy' : 'labelEn']}
            </span>
            <span className="font-mono text-[0.68rem] text-graphite">· {Math.round(progress * 100)}%</span>
          </div>

          <a
            href="#after-story"
            className="round inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full border border-ink/12 bg-card/80 px-3 text-[0.75rem] font-medium text-graphite backdrop-blur-md transition-colors hover:border-ink/25 hover:text-ink"
          >
            <SkipForward className="size-3.5" aria-hidden="true" />
            {t('Skip', 'ကျော်ရန်')}
          </a>
        </div>

        {/* Chapters */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-1 items-center px-4 sm:px-6 lg:px-8 max-lg:items-start max-lg:pt-4">
          {/* 01 — Opening */}
          <div
            aria-hidden={activeBeat !== 'opening'}
            className={cx(
              'max-w-[29rem] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
              activeBeat === 'opening' ? 'translate-y-0 opacity-100' : 'pointer-events-none invisible absolute -translate-y-4 opacity-0',
            )}
          >
            <p className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent-soft px-3 py-1 font-mono text-[0.7rem] font-semibold tracking-wide text-accent uppercase">
              {chapters.opening.eyebrow}
            </p>
            <h1 className={headlineClass}>{chapters.opening.title}</h1>
            <p className="mt-3 text-[1rem] leading-relaxed text-graphite">{chapters.opening.body}</p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <ButtonLink to="/downloads" size="md" icon={<ArrowRight className="size-4" strokeWidth={2.2} />}>
                {t('Download', 'ဒေါင်းလုဒ်')}
              </ButtonLink>
              <ButtonLink to="/walkthrough" variant="paper" size="md">
                {t('Walkthrough', 'လမ်းညွှန်')}
              </ButtonLink>
            </div>
            <p className="mt-5 inline-flex items-center gap-2 font-mono text-[0.72rem] text-graphite">
              <ArrowDown className="size-3.5 animate-bounce text-accent" aria-hidden="true" />
              {t('Scroll to explore', 'အောက်သို့ ဆွဲကြည့်ပါ')}
            </p>
          </div>

          {/* 03 — Development */}
          <div
            aria-hidden={activeBeat !== 'development'}
            className={cx(
              'max-w-[29rem] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
              activeBeat === 'development' ? 'translate-y-0 opacity-100' : 'pointer-events-none invisible absolute translate-y-4 opacity-0',
            )}
          >
            <p className="inline-flex items-center gap-2 rounded-full border border-accent-2/30 bg-accent-2/10 px-3 py-1 font-mono text-[0.7rem] font-semibold tracking-wide text-accent-2 uppercase">
              <FileCode2 className="size-3.5" aria-hidden="true" />
              {chapters.development.eyebrow}
            </p>
            <h2 className={headlineClass}>{chapters.development.title}</h2>
            <p className="mt-3 text-[1rem] leading-relaxed text-graphite">{chapters.development.body}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full border border-ink/12 bg-card/80 px-2.5 py-1 font-mono text-[0.72rem] text-accent">Schema v2</span>
              <span className="rounded-full border border-ink/12 bg-card/80 px-2.5 py-1 font-mono text-[0.72rem] text-ok">SHA-256</span>
              <span className="rounded-full border border-ink/12 bg-card/80 px-2.5 py-1 font-mono text-[0.72rem] text-graphite">0 Accounts</span>
            </div>
            <div className="mt-5">
              <Link to="/docs/backup-format" className="inline-flex items-center gap-1.5 text-[0.875rem] font-semibold text-accent hover:underline">
                {t('Backup spec', 'Backup အသေးစိတ်')}
                <ArrowRight className="size-4" strokeWidth={2.2} aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* 05 — Resolution */}
          <div
            aria-hidden={activeBeat !== 'resolution'}
            className={cx(
              'max-w-[29rem] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
              activeBeat === 'resolution' ? 'translate-y-0 opacity-100' : 'pointer-events-none invisible absolute translate-y-4 opacity-0',
            )}
          >
            <p className="inline-flex items-center gap-2 rounded-full border border-ok/30 bg-ok/10 px-3 py-1 font-mono text-[0.7rem] font-semibold tracking-wide text-ok uppercase">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              {chapters.resolution.eyebrow}
            </p>
            <h2 className={headlineClass}>{chapters.resolution.title}</h2>
            <p className="mt-3 text-[1rem] leading-relaxed text-graphite">{chapters.resolution.body}</p>
            <ul className="mt-4 space-y-1.5 text-[0.875rem] text-ink">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 shrink-0 text-ok" aria-hidden="true" />
                {t('Live Dynamic Island progress', 'Dynamic Island တိုက်ရိုက် ပြကွက်')}
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 shrink-0 text-ok" aria-hidden="true" />
                {t('Shell-free native installs', 'Shell-free လုံခြုံသော ထည့်သွင်းမှု')}
              </li>
            </ul>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <ButtonLink to="/downloads" size="md" icon={<ArrowRight className="size-4" strokeWidth={2.2} />}>
                {t('Get Installers', 'Installer များ ယူရန်')}
              </ButtonLink>
              <ButtonLink to="/docs" variant="paper" size="md">
                {t('Read Docs', 'လမ်းညွှန် ဖတ်ရန်')}
              </ButtonLink>
            </div>
          </div>
        </div>

        {/* Bottom piecewise timeline rail */}
        <div className="pointer-events-none relative z-20 mx-auto w-full max-w-[1200px] shrink-0 px-4 pt-2 pb-5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1.5">
            {BEATS.map((beat) => {
              const span = beat.end - beat.start
              const fill = clamp((progress - beat.start) / span, 0, 1)
              return (
                <div key={beat.id} className="h-1 flex-1 overflow-hidden rounded-full bg-ink/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-accent to-accent-3 transition-transform duration-75"
                    style={{ transform: `scaleX(${fill})`, transformOrigin: 'left center' }}
                  />
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
