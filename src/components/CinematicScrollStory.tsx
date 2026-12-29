import { ArrowDown, ArrowRight, CheckCircle2, FileCode2, ShieldCheck, SkipForward, Sparkles } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'

import { ButtonLink } from './Button'
import { HeroStage3D } from './HeroStage3D'
import { cx } from '../lib/cx'
import { clamp, FrameSequencePlayer, mapProgressToFrame, type FrameSequenceManifest } from '../lib/frameSequence'
import { useLang } from '../lib/i18n'
import { SEASONS, type Season } from '../lib/season'
import { useTheme } from '../lib/theme'

type BeatId = 'opening' | 'transition-1' | 'development' | 'transition-2' | 'resolution'

const BEATS: Array<{ id: BeatId; start: number; end: number; anchor: number; labelEn: string; labelMy: string }> = [
  { id: 'opening', start: 0.0, end: 0.22, anchor: 0.04, labelEn: '01 · Capture', labelMy: '၀၁ · စုစည်းခြင်း' },
  { id: 'transition-1', start: 0.22, end: 0.36, anchor: 0.29, labelEn: '02 · Seal', labelMy: '၀၂ · ချိတ်ပိတ်ခြင်း' },
  { id: 'development', start: 0.36, end: 0.60, anchor: 0.48, labelEn: '03 · Blueprint', labelMy: '၀၃ · Blueprint' },
  { id: 'transition-2', start: 0.60, end: 0.74, anchor: 0.67, labelEn: '04 · Bridge', labelMy: '၀၄ · ကူးပြောင်းခြင်း' },
  { id: 'resolution', start: 0.74, end: 1.0, anchor: 0.90, labelEn: '05 · Restore', labelMy: '၀၅ · ပြန်ထည့်ခြင်း' },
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

/**
 * Advanced 3D-perspective cinematic canvas stage with volumetric light shafts,
 * orbital package-manager telemetry rings, particle convergence, isolated
 * monolith transition beats, and exploded blueprint layers.
 * Adapts seamlessly to Light/Dark mode + current Season + pointer parallax.
 */
function drawCinematicStage(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  progress: number,
  time: number,
  pointerX: number,
  pointerY: number,
  isDark: boolean,
  season: Season,
) {
  const isCompact = width < 820
  const p = clamp(progress, 0, 1)
  const sm = SEASONS[season]

  const pal = isDark
    ? {
        bg0: '#050811',
        bg1: '#0a1222',
        bg2: '#070b15',
        orb1: sm.orbDark[0],
        orb2: sm.orbDark[1],
        grid: 'rgba(148, 163, 184, 0.055)',
        ring: 'rgba(56, 189, 248, 0.16)',
        ring2: 'rgba(129, 140, 248, 0.14)',
        particleA: sm.particleDark,
        particleB: 'rgba(129, 140, 248, 0.35)',
        cardBg: 'rgba(11, 18, 32, 0.88)',
        cardSurface: 'rgba(18, 28, 48, 0.72)',
        cardBorder: 'rgba(56, 189, 248, 0.34)',
        rowBg: 'rgba(255, 255, 255, 0.03)',
        rowActive: 'rgba(56, 189, 248, 0.14)',
        rowBorder: 'rgba(255, 255, 255, 0.09)',
        textPrimary: '#f8fafc',
        textMuted: '#94a3b8',
        accent: '#38bdf8',
        indigo: '#a5b4fc',
        ok: '#34d399',
        warn: '#fbbf24',
        beam: 'rgba(56, 189, 248, 0.14)',
      }
    : {
        bg0: '#e7edf5',
        bg1: '#dce5f2',
        bg2: '#eaf0f8',
        orb1: sm.orbLight[0],
        orb2: sm.orbLight[1],
        grid: 'rgba(15, 23, 42, 0.055)',
        ring: 'rgba(3, 105, 161, 0.16)',
        ring2: 'rgba(79, 70, 229, 0.14)',
        particleA: sm.particleLight,
        particleB: 'rgba(79, 70, 229, 0.25)',
        cardBg: 'rgba(255, 255, 255, 0.92)',
        cardSurface: 'rgba(241, 245, 249, 0.9)',
        cardBorder: 'rgba(15, 23, 42, 0.16)',
        rowBg: 'rgba(15, 23, 42, 0.035)',
        rowActive: 'rgba(3, 105, 161, 0.11)',
        rowBorder: 'rgba(15, 23, 42, 0.10)',
        textPrimary: '#0b1220',
        textMuted: '#3f4e66',
        accent: '#0369a1',
        indigo: '#4f46e5',
        ok: '#047857',
        warn: '#b45309',
        beam: 'rgba(3, 105, 161, 0.10)',
      }

  // 1. Deep atmospheric gradient backdrop
  const bg = ctx.createLinearGradient(0, 0, width, height)
  bg.addColorStop(0, pal.bg0)
  bg.addColorStop(0.5, pal.bg1)
  bg.addColorStop(1, pal.bg2)
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, width, height)

  const px = pointerX * 22
  const py = pointerY * 14

  // 2. Volumetric aurora light pools
  const orb1X = width * (0.72 - p * 0.18 + Math.sin(p * Math.PI * 2 + time * 0.2) * 0.05) + px
  const orb1Y = height * (0.42 + Math.cos(p * Math.PI * 2) * 0.08) + py
  const glow1 = ctx.createRadialGradient(orb1X, orb1Y, 10, orb1X, orb1Y, Math.max(width, height) * 0.52)
  glow1.addColorStop(0, pal.orb1)
  glow1.addColorStop(0.5, pal.orb2)
  glow1.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = glow1
  ctx.fillRect(0, 0, width, height)

  const orb2X = width * (0.28 + p * 0.25) - px * 0.6
  const orb2Y = height * (0.78 - p * 0.35) - py * 0.6
  const glow2 = ctx.createRadialGradient(orb2X, orb2Y, 10, orb2X, orb2Y, Math.max(width, height) * 0.42)
  glow2.addColorStop(0, pal.orb2)
  glow2.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = glow2
  ctx.fillRect(0, 0, width, height)

  // 3. Perspective floor grid with vanishing depth
  ctx.save()
  ctx.strokeStyle = pal.grid
  ctx.lineWidth = 1
  const horizonY = height * 0.62
  for (let i = -8; i <= 8; i += 1) {
    const spread = i * (width * 0.12)
    ctx.beginPath()
    ctx.moveTo(width * 0.5 + spread * 0.25 + px * 0.3, horizonY)
    ctx.lineTo(width * 0.5 + spread * 1.45 - px * 0.5, height)
    ctx.stroke()
  }
  for (let r = 0; r < 7; r += 1) {
    const t = ((r / 7) + (p * 1.6) % (1 / 7))
    const y = horizonY + Math.pow(t, 1.7) * (height - horizonY)
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(width, y)
    ctx.stroke()
  }
  ctx.restore()

  // 4. Ambient drifting seasonal motes
  ctx.save()
  for (let i = 0; i < 34; i += 1) {
    const seed = i * 97.3
    const speed = 0.015 + (i % 4) * 0.006
    const x = (((seed * 4.7 - p * (360 + (i % 5) * 90) + time * (12 + (i % 4) * 5)) % (width + 60)) + (width + 60)) % (width + 60) - 30
    const y = (((seed * 2.3 + Math.sin(time * speed * 40 + i) * 18) % (height * 0.86)) + height * 0.07)
    const radius = 1 + (i % 3) * 0.85
    ctx.fillStyle = i % 3 === 0 ? pal.particleA : pal.particleB
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()

  // Anchor coordinates (keep left 46% clear on desktop for crisp editorial typography)
  const stageX = (isCompact ? width * 0.5 : width * 0.71) + px * 0.65
  const stageY = (isCompact ? height * 0.69 : height * 0.5) + py * 0.55

  // 5. Orbital telemetry rings behind the active centerpiece
  const ringRadius = isCompact ? Math.min(width * 0.34, 155) : Math.min(width * 0.21, 235)
  ctx.save()
  ctx.translate(stageX, stageY)
  ctx.strokeStyle = pal.ring
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.ellipse(0, 0, ringRadius * 1.15, ringRadius * 0.42, -0.22 + p * 0.4, 0, Math.PI * 2)
  ctx.stroke()

  ctx.strokeStyle = pal.ring2
  ctx.setLineDash([4, 8])
  ctx.beginPath()
  ctx.ellipse(0, 0, ringRadius * 0.92, ringRadius * 0.92, p * Math.PI, 0, Math.PI * 2)
  ctx.stroke()
  ctx.setLineDash([])

  // Orbiting ecosystem nodes around the ring
  const orbitLabels = ['WinGet', 'APT', 'Pacman', 'DNF', 'Flatpak', 'Cargo']
  orbitLabels.forEach((lbl, idx) => {
    const angle = (idx / orbitLabels.length) * Math.PI * 2 + time * 0.22 + p * Math.PI * 2.2
    const ox = Math.cos(angle) * ringRadius * 1.12
    const oy = Math.sin(angle) * ringRadius * 0.44
    const depth = (Math.sin(angle) + 1) / 2
    ctx.globalAlpha = 0.25 + depth * 0.55
    ctx.fillStyle = pal.cardBg
    roundRectPath(ctx, ox - 30, oy - 10, 60, 20, 10)
    ctx.fill()
    ctx.strokeStyle = pal.cardBorder
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.fillStyle = pal.textPrimary
    ctx.font = '600 9.5px "JetBrains Mono", monospace'
    ctx.textAlign = 'center'
    ctx.fillText(lbl, ox, oy + 3.5)
  })
  ctx.textAlign = 'left'
  ctx.restore()

  // =========================================================================
  // BEAT 01: SOURCE MACHINE — 3D GLASS TELEMETRY DECK (0.00 -> 0.28)
  // =========================================================================
  const sourceExit = smoothstep(0.19, 0.30, p)
  if (sourceExit < 0.99) {
    ctx.save()
    const x = stageX - sourceExit * width * 0.85
    const y = stageY + Math.sin(time * 1.3) * 4
    ctx.globalAlpha = 1 - sourceExit
    ctx.translate(x, y)
    const tilt = -0.03 + sourceExit * -0.14
    ctx.rotate(tilt)

    const w = isCompact ? Math.min(width - 44, 300) : 370
    const h = isCompact ? 196 : 254

    // Back depth layer (3D stacked parallax plate)
    roundRectPath(ctx, -w / 2 + 12, -h / 2 + 14, w, h, 22)
    ctx.fillStyle = pal.cardSurface
    ctx.fill()
    ctx.strokeStyle = pal.ring2
    ctx.lineWidth = 1
    ctx.stroke()

    // Main glass deck
    ctx.shadowColor = isDark ? 'rgba(0,0,0,0.55)' : 'rgba(15,23,42,0.14)'
    ctx.shadowBlur = 34
    ctx.shadowOffsetY = 16
    roundRectPath(ctx, -w / 2, -h / 2, w, h, 22)
    ctx.fillStyle = pal.cardBg
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.shadowOffsetY = 0
    ctx.lineWidth = 1.5
    ctx.strokeStyle = pal.cardBorder
    ctx.stroke()

    // Top chrome bar
    roundRectPath(ctx, -w / 2 + 14, -h / 2 + 14, w - 28, 28, 9)
    ctx.fillStyle = pal.rowBg
    ctx.fill()
    ;['#ef4444', '#f59e0b', '#10b981'].forEach((col, i) => {
      ctx.fillStyle = col
      ctx.beginPath()
      ctx.arc(-w / 2 + 28 + i * 13, -h / 2 + 28, 3.8, 0, Math.PI * 2)
      ctx.fill()
    })
    ctx.fillStyle = pal.accent
    ctx.font = '700 10.5px "JetBrains Mono", monospace'
    ctx.fillText('LIVE INVENTORY · 14+ MANAGERS', -w / 2 + 72, -h / 2 + 31.5)

    // Live scanning rows
    const rows = [
      { mgr: 'winget', pkg: 'Git.Git · 2.47', tag: 'WIN' },
      { mgr: 'pacman', pkg: 'neovim · 0.10', tag: 'ARCH' },
      { mgr: 'cargo', pkg: 'ripgrep · 14.1', tag: 'RUST' },
      { mgr: 'flatpak', pkg: 'md.obsidian', tag: 'APP' },
      { mgr: 'dotfiles', pkg: '.gitconfig · .zshrc', tag: 'CFG' },
    ]
    const scanProg = clamp(p / 0.2 + (Math.sin(time * 1.4) + 1) * 0.08, 0, 1)
    rows.forEach((row, idx) => {
      const ry = -h / 2 + 58 + idx * 35
      const active = scanProg >= idx / rows.length
      roundRectPath(ctx, -w / 2 + 16, ry, w - 32, 27, 9)
      ctx.fillStyle = active ? pal.rowActive : pal.rowBg
      ctx.fill()
      ctx.strokeStyle = active ? pal.accent : pal.rowBorder
      ctx.lineWidth = 1
      ctx.stroke()

      ctx.fillStyle = pal.accent
      ctx.font = '700 10px "JetBrains Mono", monospace'
      ctx.fillText(row.mgr, -w / 2 + 26, ry + 17)

      ctx.fillStyle = active ? pal.textPrimary : pal.textMuted
      ctx.font = '500 11px "JetBrains Mono", monospace'
      ctx.fillText(row.pkg, -w / 2 + 96, ry + 17)

      ctx.fillStyle = active ? pal.ok : pal.textMuted
      ctx.font = '700 9.5px "JetBrains Mono", monospace'
      ctx.fillText(active ? 'LOCKED ✓' : row.tag, w / 2 - 74, ry + 17)
    })

    // Volumetric scan laser sweep
    const beamY = -h / 2 + 54 + ((time * 0.35 + p * 3) % 1) * (h - 72)
    const laser = ctx.createLinearGradient(-w / 2, beamY - 14, -w / 2, beamY + 14)
    laser.addColorStop(0, 'rgba(56, 189, 248, 0)')
    laser.addColorStop(0.5, pal.beam)
    laser.addColorStop(1, 'rgba(56, 189, 248, 0)')
    ctx.fillStyle = laser
    ctx.fillRect(-w / 2 + 12, beamY - 14, w - 24, 28)
    ctx.restore()
  }

  // =========================================================================
  // BEATS 02 & 04: ISOLATED HOLOGRAPHIC MONOLITH TRANSITION
  // =========================================================================
  const t1Alpha = smoothstep(0.20, 0.26, p) * (1 - smoothstep(0.33, 0.39, p))
  const t2Alpha = smoothstep(0.58, 0.64, p) * (1 - smoothstep(0.71, 0.77, p))
  const monoAlpha = Math.max(t1Alpha, t2Alpha)
  if (monoAlpha > 0.01) {
    const isSecond = t2Alpha > t1Alpha
    const travel = isSecond ? smoothstep(0.58, 0.76, p) : smoothstep(0.20, 0.38, p)
    const mx = width * (0.20 + travel * 0.60)
    const my = height * 0.5 + Math.sin(travel * Math.PI) * -32

    ctx.save()
    ctx.globalAlpha = monoAlpha

    // Speed-of-light trail ribbon
    const ribbon = ctx.createLinearGradient(mx - 280, my, mx + 60, my)
    ribbon.addColorStop(0, 'rgba(56, 189, 248, 0)')
    ribbon.addColorStop(0.65, pal.accent)
    ribbon.addColorStop(1, 'rgba(129, 140, 248, 0)')
    ctx.strokeStyle = ribbon
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(mx - 280, my)
    ctx.lineTo(mx + 40, my)
    ctx.stroke()

    ctx.translate(mx, my)
    ctx.rotate((travel - 0.5) * 0.12)

    // Rotating cryptographic seal halo
    ctx.strokeStyle = pal.accent
    ctx.lineWidth = 1.5
    ctx.setLineDash([8, 6])
    ctx.beginPath()
    ctx.arc(0, 0, 92, time + travel * 4, time + travel * 4 + Math.PI * 1.6)
    ctx.stroke()
    ctx.setLineDash([])

    // Monolith capsule
    const bw = 236
    const bh = 128
    ctx.shadowColor = isDark ? 'rgba(56, 189, 248, 0.25)' : 'rgba(3, 105, 161, 0.18)'
    ctx.shadowBlur = 32
    roundRectPath(ctx, -bw / 2, -bh / 2, bw, bh, 20)
    ctx.fillStyle = pal.cardBg
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.lineWidth = 2
    ctx.strokeStyle = pal.accent
    ctx.stroke()

    ctx.fillStyle = pal.accent
    ctx.font = '700 10.5px "JetBrains Mono", monospace'
    ctx.fillText('SCHEMA V2 · SHA-256 SEALED', -bw / 2 + 18, -bh / 2 + 30)

    ctx.fillStyle = pal.textPrimary
    ctx.font = '700 16px "JetBrains Mono", monospace'
    ctx.fillText('distromigrator.md', -bw / 2 + 18, -bh / 2 + 60)

    ctx.fillStyle = pal.textMuted
    ctx.font = '500 11px "JetBrains Mono", monospace'
    ctx.fillText(isSecond ? 'TRANSFERRING -> TARGET OS' : 'SEALING INVENTORY...', -bw / 2 + 18, -bh / 2 + 86)

    roundRectPath(ctx, -bw / 2 + 18, bh / 2 - 22, bw - 36, 5, 3)
    ctx.fillStyle = pal.rowBg
    ctx.fill()
    roundRectPath(ctx, -bw / 2 + 18, bh / 2 - 22, (bw - 36) * (0.35 + travel * 0.65), 5, 3)
    ctx.fillStyle = pal.ok
    ctx.fill()
    ctx.restore()
  }

  // =========================================================================
  // BEAT 03: EXPLODED 3D BLUEPRINT STACK (0.35 -> 0.63)
  // =========================================================================
  const bpIn = smoothstep(0.35, 0.42, p)
  const bpOut = smoothstep(0.56, 0.63, p)
  const bpAlpha = bpIn * (1 - bpOut)
  if (bpAlpha > 0.01) {
    ctx.save()
    ctx.globalAlpha = bpAlpha
    const fan = smoothstep(0.37, 0.54, p)
    const bw = isCompact ? Math.min(width - 42, 304) : 374
    const bh = isCompact ? 216 : 276

    ctx.translate(stageX, stageY)
    ctx.scale(0.95 + bpIn * 0.05 - bpOut * 0.05, 0.95 + bpIn * 0.05 - bpOut * 0.05)

    ctx.shadowColor = isDark ? 'rgba(0,0,0,0.5)' : 'rgba(15,23,42,0.12)'
    ctx.shadowBlur = 32
    ctx.shadowOffsetY = 14
    roundRectPath(ctx, -bw / 2, -bh / 2, bw, bh, 22)
    ctx.fillStyle = pal.cardBg
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.shadowOffsetY = 0
    ctx.lineWidth = 1.6
    ctx.strokeStyle = pal.indigo
    ctx.stroke()

    ctx.fillStyle = pal.indigo
    ctx.font = '700 11px "JetBrains Mono", monospace'
    ctx.fillText('BLUEPRINT · distromigrator-backup.md', -bw / 2 + 18, -bh / 2 + 28)

    const layers = [
      { tag: 'metadata', color: pal.accent, desc: 'Host OS · Architecture · Schema v2' },
      { tag: 'packages', color: pal.indigo, desc: 'Explicit user apps (zero bloat)' },
      { tag: 'tools', color: pal.ok, desc: 'Node · Rust · Go · Python · Docker' },
      { tag: 'dotfiles', color: pal.warn, desc: 'Allowlisted configs (< 2 MB cap)' },
      { tag: 'integrity', color: pal.ok, desc: 'SHA-256 digest verified on import' },
    ]
    layers.forEach((blk, idx) => {
      const y = -bh / 2 + 46 + idx * 42
      const lit = fan >= idx * 0.16
      const slideX = lit ? 0 : 12
      roundRectPath(ctx, -bw / 2 + 16 + slideX, y, bw - 32, 34, 10)
      ctx.fillStyle = lit ? pal.rowActive : pal.rowBg
      ctx.fill()
      ctx.strokeStyle = lit ? blk.color : pal.rowBorder
      ctx.lineWidth = 1.1
      ctx.stroke()

      ctx.fillStyle = blk.color
      ctx.font = '700 10.5px "JetBrains Mono", monospace'
      ctx.fillText(blk.tag, -bw / 2 + 26 + slideX, y + 21)

      ctx.fillStyle = pal.textMuted
      ctx.font = '500 11px "Inter", sans-serif'
      ctx.fillText(blk.desc, -bw / 2 + 106 + slideX, y + 21)
    })
    ctx.restore()
  }

  // =========================================================================
  // BEAT 05: TARGET WORKSTATION — REVIEWED RESTORE (0.72 -> 1.00)
  // =========================================================================
  const targetIn = smoothstep(0.72, 0.82, p)
  if (targetIn > 0.01) {
    ctx.save()
    const x = stageX + (1 - targetIn) * width * 0.44
    const y = stageY + Math.sin(time * 1.2) * 3
    ctx.globalAlpha = targetIn
    ctx.translate(x, y)

    const cw = isCompact ? Math.min(width - 44, 304) : 370
    const ch = isCompact ? 214 : 262

    ctx.shadowColor = isDark ? 'rgba(0,0,0,0.55)' : 'rgba(15,23,42,0.14)'
    ctx.shadowBlur = 34
    ctx.shadowOffsetY = 16
    roundRectPath(ctx, -cw / 2, -ch / 2, cw, ch, 22)
    ctx.fillStyle = pal.cardBg
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.shadowOffsetY = 0
    ctx.lineWidth = 1.6
    ctx.strokeStyle = pal.ok
    ctx.stroke()

    ctx.fillStyle = pal.ok
    ctx.font = '700 11px "JetBrains Mono", monospace'
    ctx.fillText('TARGET · APPROVED INSTALL PLAN', -cw / 2 + 18, -ch / 2 + 28)

    const items = [
      { name: 'git', cmd: 'apt / winget install', state: 'READY', color: pal.ok },
      { name: 'neovim', cmd: 'mapped cleanly', state: 'READY', color: pal.ok },
      { name: 'ripgrep', cmd: 'verified hash', state: 'READY', color: pal.ok },
      { name: 'custom-pkg', cmd: 'manual review', state: 'HOLD', color: pal.warn },
    ]
    const checkProg = smoothstep(0.78, 0.94, p)
    items.forEach((item, idx) => {
      const ry = -ch / 2 + 46 + idx * 44
      const done = checkProg >= idx * 0.24
      roundRectPath(ctx, -cw / 2 + 16, ry, cw - 32, 36, 10)
      ctx.fillStyle = done ? pal.rowActive : pal.rowBg
      ctx.fill()
      ctx.strokeStyle = done ? item.color : pal.rowBorder
      ctx.lineWidth = 1.1
      ctx.stroke()

      ctx.fillStyle = pal.textPrimary
      ctx.font = '700 12px "JetBrains Mono", monospace'
      ctx.fillText(item.name, -cw / 2 + 26, ry + 16)

      ctx.fillStyle = pal.textMuted
      ctx.font = '500 10.5px "Inter", sans-serif'
      ctx.fillText(item.cmd, -cw / 2 + 26, ry + 30)

      ctx.fillStyle = item.color
      ctx.font = '700 10px "JetBrains Mono", monospace'
      ctx.fillText(item.state, cw / 2 - 64, ry + 22)
    })

    ctx.fillStyle = pal.ok
    ctx.font = '600 11px "JetBrains Mono", monospace'
    ctx.fillText('✓ Shell-free pkexec · Zero silent installs', -cw / 2 + 18, ch / 2 - 16)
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
  const pointerRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 })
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
    const startTime = performance.now()

    const tick = (now: number) => {
      const elapsed = (now - startTime) / 1000
      const ptr = pointerRef.current
      ptr.x += (ptr.tx - ptr.x) * 0.08
      ptr.y += (ptr.ty - ptr.y) * 0.08

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas.getBoundingClientRect()
      const w = Math.max(1, Math.round(rect.width))
      const h = Math.max(1, Math.round(rect.height))
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr
        canvas.height = h * dpr
      }
      const ctx = canvas.getContext('2d')
      if (ctx) {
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
            rafId = window.requestAnimationFrame(tick)
            return
          }
        }

        drawCinematicStage(ctx, w, h, p, elapsed, ptr.x, ptr.y, isDark, season)
        ctx.restore()
      }
      rafId = window.requestAnimationFrame(tick)
    }

    if (manifest && manifest.frameCount > 0) {
      playerRef.current?.destroy()
      playerRef.current = new FrameSequencePlayer(manifest, () => undefined)
    }

    const onScroll = () => {
      const rect = container.getBoundingClientRect()
      const stageHeight = window.innerHeight
      const travel = Math.max(1, rect.height - stageHeight)
      const scrolled = clamp(-rect.top, 0, travel)
      const next = scrolled / travel
      progressRef.current = next
      setProgress((prev) => (Math.abs(prev - next) > 0.002 ? next : prev))
    }

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      pointerRef.current.tx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2
      pointerRef.current.ty = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2
    }

    onScroll()
    rafId = window.requestAnimationFrame(tick)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    window.addEventListener('pointermove', onPointer, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('pointermove', onPointer)
      window.cancelAnimationFrame(rafId)
      playerRef.current?.destroy()
      playerRef.current = null
    }
  }, [manifest, reducedMotion, isDark, season])

  const jumpToBeat = (anchor: number) => {
    const el = containerRef.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    const travel = Math.max(1, el.offsetHeight - window.innerHeight)
    window.scrollTo({ top: top + travel * anchor, behavior: 'smooth' })
  }

  const activeBeat =
    BEATS.find((b) => progress >= b.start && progress < b.end)?.id ??
    (progress >= 0.74 ? 'resolution' : 'opening')

  const chapters = {
    opening: {
      eyebrow: t('Cross-OS Migration Engine', 'OS ကူးပြောင်းရေး အင်ဂျင်'),
      titleA: t('Switch operating systems', 'OS ပြောင်းတိုင်း'),
      titleB: t('without starting over.', 'အစကနေ ပြန်မစပါနဲ့။'),
      body: t(
        'Capture your Windows or Linux apps, runtimes, and dotfiles into one verifiable blueprint.',
        'သင့် Windows သို့မဟုတ် Linux ထဲက App၊ Tool နဲ့ Config များကို ဖိုင်တစ်ခုတည်းမှာ စုစည်းပါ။',
      ),
    },
    development: {
      eyebrow: t('Verifiable Blueprint', 'SHA-256 အတည်ပြု ဖိုင်'),
      titleA: t('Human-readable Markdown.', 'လူဖတ်ရလွယ်တဲ့ Markdown။'),
      titleB: t('Cryptographically sealed.', 'SHA-256 နဲ့ အာမခံ။'),
      body: t(
        'Zero cloud accounts. Inspect every line, diff it in Git, and carry your setup anywhere.',
        'Cloud အကောင့် မလိုဘူး။ စာကြောင်းတိုင်းကို ကိုယ်တိုင်စစ်ပြီး ဘယ်စက်မဆို ယူသွားပါ။',
      ),
    },
    resolution: {
      eyebrow: t('Zero-Surprise Restore', 'စစ်ဆေးပြီးမှ ထည့်သွင်းခြင်း'),
      titleA: t('Preview every command.', 'Command တိုင်း ကြိုမြင်ပြီး'),
      titleB: t('Approve what lands.', 'စိတ်ချလက်ချ ထည့်သွင်းပါ။'),
      body: t(
        'Shell-free native installs with live progress. Nothing runs on your target machine without your click.',
        'Shell-free စနစ်နဲ့ တိုက်ရိုက်ပြကွက်။ သင်အတည်ပြုမှသာ ထည့်သွင်းပေးပါတယ်။',
      ),
    },
  }

  const headlineClass =
    lang === 'my'
      ? 'mt-2.5 font-display text-[clamp(1.35rem,4.6vw,2.55rem)] leading-[1.35] font-bold text-ink'
      : 'mt-2.5 font-display text-[clamp(1.7rem,4.2vw,3.5rem)] leading-[1.04] font-extrabold tracking-[-0.035em] text-ink'

  if (reducedMotion) {
    return (
      <section className="border-b border-ink/10 bg-paper py-14 text-ink">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center gap-2 font-mono text-[0.75rem] text-accent">
            <Sparkles className="size-3.5" aria-hidden="true" />
            {t('DistroMigrator · Cross-OS Migration Engine', 'DistroMigrator · OS ကူးပြောင်းရေး အင်ဂျင်')}
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {(['opening', 'development', 'resolution'] as const).map((key) => (
              <article key={key} className="rounded-[var(--radius-lg)] border border-ink/12 bg-card p-6 shadow-[var(--shadow-offset)]">
                <p className="font-mono text-[0.7rem] font-semibold text-accent uppercase">{chapters[key].eyebrow}</p>
                <h2 className="mt-2 font-display text-[1.3rem] leading-snug font-bold">
                  {chapters[key].titleA} {chapters[key].titleB}
                </h2>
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
      aria-label={t('DistroMigrator cinematic story', 'DistroMigrator အမြင်ဇာတ်လမ်း')}
      className="relative h-[540svh] border-b border-ink/12 bg-page text-ink"
    >
      <div className="sticky top-16 flex h-[calc(100svh-4rem)] w-full flex-col overflow-hidden">
        {/* Atmospheric backdrop gradient + real-time Three.js 3D WebGL sculpture */}
        <div
          aria-hidden="true"
          className={cx(
            'pointer-events-none absolute inset-0',
            isDark
              ? 'bg-[radial-gradient(60rem_40rem_at_72%_44%,rgba(56,189,248,0.16),transparent_62%),radial-gradient(46rem_32rem_at_24%_76%,rgba(129,140,248,0.12),transparent_60%),linear-gradient(160deg,#050811_0%,#0a1222_55%,#070b15_100%)]'
              : 'bg-[radial-gradient(60rem_40rem_at_72%_44%,rgba(3,105,161,0.13),transparent_62%),radial-gradient(46rem_32rem_at_24%_76%,rgba(79,70,229,0.09),transparent_60%),linear-gradient(160deg,#e7edf5_0%,#dde6f3_55%,#eaf0f8_100%)]',
          )}
        />
        <HeroStage3D progress={progress} isDark={isDark} season={season} />
        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 hidden h-full w-full" aria-hidden="true" />

        {/* Adaptive light/dark gradient scrim */}
        <div
          aria-hidden="true"
          className={cx(
            'pointer-events-none absolute inset-0',
            isDark
              ? 'bg-gradient-to-r from-[#050811]/92 via-[#050811]/60 to-transparent max-lg:bg-gradient-to-b max-lg:from-[#050811]/92 max-lg:via-[#050811]/68 max-lg:to-transparent'
              : 'bg-gradient-to-r from-[#e7edf5]/94 via-[#e7edf5]/68 to-transparent max-lg:bg-gradient-to-b max-lg:from-[#e7edf5]/94 max-lg:via-[#e7edf5]/72 max-lg:to-transparent',
          )}
        />

        {/* Top HUD row */}
        <div className="relative z-20 mx-auto flex w-full max-w-[1200px] shrink-0 items-center justify-between gap-4 px-4 pt-4 pb-2 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-card/80 px-3 py-1 backdrop-blur-md">
            <span className="size-1.5 animate-pulse rounded-full bg-accent" aria-hidden="true" />
            <span className="whitespace-nowrap font-mono text-[0.72rem] font-semibold text-ink">
              {BEATS.find((b) => b.id === activeBeat)?.[lang === 'my' ? 'labelMy' : 'labelEn']}
            </span>
            <span className="font-mono text-[0.68rem] text-graphite">· {Math.round(progress * 100)}%</span>
          </div>

          <a
            href="#after-story"
            className="round inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full border border-ink/15 bg-card/80 px-3 text-[0.75rem] font-medium text-graphite backdrop-blur-md transition-colors hover:border-ink/30 hover:text-ink"
          >
            <SkipForward className="size-3.5" aria-hidden="true" />
            {t('Skip', 'ကျော်ရန်')}
          </a>
        </div>

        {/* Semantic HTML chapters */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-1 items-center px-4 sm:px-6 lg:px-8 max-lg:items-start max-lg:pt-4">
          {/* 01 — Opening */}
          <div
            aria-hidden={activeBeat !== 'opening'}
            className={cx(
              'max-w-[31rem] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
              activeBeat === 'opening' ? 'translate-y-0 opacity-100' : 'pointer-events-none invisible absolute -translate-y-4 opacity-0',
            )}
          >
            <p className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent-soft px-3 py-1 font-mono text-[0.7rem] font-semibold tracking-wide text-accent uppercase">
              <Sparkles className="size-3" aria-hidden="true" />
              {chapters.opening.eyebrow}
            </p>
            <h1 className={headlineClass}>
              <span className="block">{chapters.opening.titleA}</span>
              <span className="text-gradient block">{chapters.opening.titleB}</span>
            </h1>
            <p className="mt-3.5 text-[0.95rem] leading-relaxed text-graphite sm:text-[1.02rem]">{chapters.opening.body}</p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <ButtonLink to="/downloads" size="md" icon={<ArrowRight className="size-4" strokeWidth={2.2} />}>
                {t('Get DistroMigrator', 'DistroMigrator ယူရန်')}
              </ButtonLink>
              <ButtonLink to="/walkthrough" variant="paper" size="md">
                {t('Interactive Guide', 'လမ်းညွှန် ကြည့်ရန်')}
              </ButtonLink>
            </div>
            <p className="mt-4 hidden items-center gap-2 font-mono text-[0.72rem] text-graphite sm:inline-flex">
              <ArrowDown className="size-3.5 animate-bounce text-accent" aria-hidden="true" />
              {t('Scroll to launch the migration sequence', 'Migration အဆင့်များကို ကြည့်ရန် အောက်သို့ ဆွဲပါ')}
            </p>
          </div>

          {/* 03 — Development */}
          <div
            aria-hidden={activeBeat !== 'development'}
            className={cx(
              'max-w-[31rem] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
              activeBeat === 'development' ? 'translate-y-0 opacity-100' : 'pointer-events-none invisible absolute translate-y-4 opacity-0',
            )}
          >
            <p className="inline-flex items-center gap-1.5 rounded-full border border-accent-2/35 bg-accent-2/12 px-3 py-1 font-mono text-[0.7rem] font-semibold tracking-wide text-accent-2 uppercase">
              <FileCode2 className="size-3.5" aria-hidden="true" />
              {chapters.development.eyebrow}
            </p>
            <h2 className={headlineClass}>
              <span className="block">{chapters.development.titleA}</span>
              <span className="text-gradient block">{chapters.development.titleB}</span>
            </h2>
            <p className="mt-3.5 text-[0.95rem] leading-relaxed text-graphite sm:text-[1.02rem]">{chapters.development.body}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full border border-ink/15 bg-card/85 px-2.5 py-1 font-mono text-[0.72rem] font-semibold text-accent">Schema v2</span>
              <span className="rounded-full border border-ink/15 bg-card/85 px-2.5 py-1 font-mono text-[0.72rem] font-semibold text-ok">SHA-256</span>
              <span className="rounded-full border border-ink/15 bg-card/85 px-2.5 py-1 font-mono text-[0.72rem] text-graphite">Git-Ready</span>
            </div>
            <div className="mt-5">
              <Link to="/docs/backup-format" className="inline-flex items-center gap-1.5 text-[0.875rem] font-semibold text-accent hover:underline">
                {t('Inspect the blueprint spec', 'Blueprint အသေးစိတ် ဖတ်ရန်')}
                <ArrowRight className="size-4" strokeWidth={2.2} aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* 05 — Resolution */}
          <div
            aria-hidden={activeBeat !== 'resolution'}
            className={cx(
              'max-w-[31rem] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
              activeBeat === 'resolution' ? 'translate-y-0 opacity-100' : 'pointer-events-none invisible absolute translate-y-4 opacity-0',
            )}
          >
            <p className="inline-flex items-center gap-1.5 rounded-full border border-ok/35 bg-ok/12 px-3 py-1 font-mono text-[0.7rem] font-semibold tracking-wide text-ok uppercase">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              {chapters.resolution.eyebrow}
            </p>
            <h2 className={headlineClass}>
              <span className="block">{chapters.resolution.titleA}</span>
              <span className="text-gradient block">{chapters.resolution.titleB}</span>
            </h2>
            <p className="mt-3.5 text-[0.95rem] leading-relaxed text-graphite sm:text-[1.02rem]">{chapters.resolution.body}</p>
            <ul className="mt-4 space-y-1.5 text-[0.875rem] text-ink">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 shrink-0 text-ok" aria-hidden="true" />
                {t('Live Dynamic Island progress stream', 'Dynamic Island တိုက်ရိုက် ပြကွက်')}
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 shrink-0 text-ok" aria-hidden="true" />
                {t('Shell-free native installs via pkexec & WinGet', 'pkexec နှင့် WinGet ဖြင့် လုံခြုံစွာ ထည့်သွင်းမှု')}
              </li>
            </ul>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <ButtonLink to="/downloads" size="md" icon={<ArrowRight className="size-4" strokeWidth={2.2} />}>
                {t('Download Now', 'အခု ဒေါင်းလုဒ်လုပ်ရန်')}
              </ButtonLink>
              <ButtonLink to="/docs" variant="paper" size="md">
                {t('Read Docs', 'လမ်းညွှန် ဖတ်ရန်')}
              </ButtonLink>
            </div>
          </div>
        </div>

        {/* Bottom interactive chapter rail (click any beat to jump smoothly) */}
        <div className="relative z-20 mx-auto w-full max-w-[1200px] shrink-0 px-4 pt-2 pb-5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            {BEATS.map((beat) => {
              const span = beat.end - beat.start
              const fill = clamp((progress - beat.start) / span, 0, 1)
              const active = beat.id === activeBeat
              return (
                <button
                  key={beat.id}
                  type="button"
                  onClick={() => jumpToBeat(beat.anchor)}
                  aria-label={lang === 'my' ? beat.labelMy : beat.labelEn}
                  className="group flex flex-1 flex-col gap-1.5 text-left"
                >
                  <span
                    className={cx(
                      'hidden font-mono text-[0.65rem] transition-colors sm:block',
                      active ? 'font-bold text-ink' : 'text-graphite/70 group-hover:text-ink',
                    )}
                  >
                    {lang === 'my' ? beat.labelMy : beat.labelEn}
                  </span>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink/12">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-accent to-accent-3 transition-transform duration-75"
                      style={{ transform: `scaleX(${fill})`, transformOrigin: 'left center' }}
                    />
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
