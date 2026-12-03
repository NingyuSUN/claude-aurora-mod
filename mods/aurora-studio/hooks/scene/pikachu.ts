// Interactive Bongo-Cat & Anime Companion renderer perched on the lower-right focal crest:
// - Bongo Cat (Steam-inspired desk-slapping cat with alternating left/right paws & happy tap face)
// - Pikachu (sculpted seated profile + faceted lightning tail & electric sparks)
// - Umbreon (sleek fox-cat silhouette + glowing champagne-gold lunar rings)
// - Gengar (spiky shadow-mist silhouette + hypnotic crescent grin)
// - Eevee (expressive anime silhouette + flowing pastel silk ribbons)
// Every companion responds to mouse taps (and live coding beats) with squash-and-stretch bounce,
// alternating paw impact ripples, floating +1 star sparks, and a pure-vector 7-segment LED counter.

import type { BuddyTapState, CompanionStyle } from '../../types'
import { buddyMilestoneFor } from '../config.js'
import { AMBER, CRIMSON, dur, EMPTY_PART, fourPointStar, GOLD, GOLD_HOT, type Part, type SceneContext } from './layout.js'

// Pure-vector 7-segment LED digit masks (bit order: a=top, b=tr, c=br, d=bot, e=bl, f=tl, g=mid)
const DIGIT_SEGMENTS: readonly number[] = [
  0b0111111, // 0
  0b0000110, // 1
  0b1011011, // 2
  0b1001111, // 3
  0b1100110, // 4
  0b1101101, // 5
  0b1111101, // 6
  0b0000111, // 7
  0b1111111, // 8
  0b1101111, // 9
]

function renderLedDigit(d: number, x: number, y: number, color: string): string {
  const mask = DIGIT_SEGMENTS[d] ?? 0
  const w = 7.2
  const h = 6.2
  const segs: string[] = []
  if (mask & 0b0000001) segs.push(`M${x + 1.2},${y} H${x + w - 1.2}`) // a
  if (mask & 0b0000010) segs.push(`M${x + w},${y + 1.1} V${y + h - 0.8}`) // b
  if (mask & 0b0000100) segs.push(`M${x + w},${y + h + 0.8} V${y + h * 2 - 1.1}`) // c
  if (mask & 0b0001000) segs.push(`M${x + 1.2},${y + h * 2} H${x + w - 1.2}`) // d
  if (mask & 0b0010000) segs.push(`M${x},${y + h + 0.8} V${y + h * 2 - 1.1}`) // e
  if (mask & 0b0100000) segs.push(`M${x},${y + 1.1} V${y + h - 0.8}`) // f
  if (mask & 0b1000000) segs.push(`M${x + 1.2},${y + h} H${x + w - 1.2}`) // g
  return `<path d="${segs.join(' ')}" fill="none" stroke="${color}" stroke-width="1.65" stroke-linecap="round"/>`
}

function renderTapCounterPill(ctx: SceneContext, tap: BuddyTapState): string {
  const p = ctx.palette
  const isLight = p.mode === 'light'
  const count = Math.max(0, Math.min(999999, Math.floor(tap.count)))
  const pillY = 60

  // When wrapped by buddy-tap-shader.ts, embed a crisp 15-bit monochrome sync bar centered at y=72.5
  // (bits 0..13 = persisted tap count, bit 14 = sidebar running glow active).
  if (ctx.shaderSync) {
    const clamped = Math.min(16383, count) | (ctx.shaderSidebarActive ? 1 << 14 : 0)
    let bits = ''
    for (let b = 0; b < 15; b++) {
      const on = (clamped >> b) & 1
      const bx = -28 + b * 4 - 1.5
      bits += `<rect x="${bx}" y="71" width="3" height="3" fill="${on ? '#ffffff' : '#000000'}"/>`
    }
    return `<g id="buddy-counter"><rect x="-43" y="${pillY}" width="86" height="25" rx="12.5" fill="#000000"/>${bits}</g>`
  }

  const digits = String(count).padStart(4, '0')
  const digitPitch = 11.4
  const totalDigitW = digits.length * digitPitch - 3.6
  const pillW = Math.max(82, totalDigitW + 34)
  const pillX = -pillW / 2
  const bg = isLight ? '#ffffff' : '#080c19'
  const tier = buddyMilestoneFor(count).tier
  const baseBorder = tap.seq > 0 ? (ctx.mode === 'waiting' ? p.waitMain : p.beamA) : p.beamB
  const border =
    tier >= 4 ? 'url(#bt-rainbow-grad)' : tier === 3 || tier === 1 ? GOLD : tier === 2 ? '#38bdf8' : baseBorder
  const pawFill = tier >= 3 || tier === 1 ? GOLD : tier === 2 ? '#38bdf8' : baseBorder
  const ledColor = isLight ? p.inkDark : tier >= 3 ? GOLD_HOT : tap.seq > 0 ? p.beamBright : p.beamA
  const startX = pillX + 24

  let digitsSvg = ''
  for (let i = 0; i < digits.length; i++) {
    digitsSvg += renderLedDigit(Number(digits[i]), startX + i * digitPitch, pillY + 6.5, ledColor)
  }

  // Mini vector paw emblem on the left of the LED counter
  const px = pillX + 12.5
  const py = pillY + 13.5
  const pawIcon =
    `<circle cx="${px}" cy="${py + 1.4}" r="2.8" fill="${pawFill}"/>` +
    `<circle cx="${px - 3.2}" cy="${py - 2.3}" r="1.25" fill="${pawFill}"/>` +
    `<circle cx="${px}" cy="${py - 3.6}" r="1.25" fill="${pawFill}"/>` +
    `<circle cx="${px + 3.2}" cy="${py - 2.3}" r="1.25" fill="${pawFill}"/>`

  const tierRim =
    tier >= 4
      ? `<rect id="buddy-tier-4-pill-glow" x="${(pillX - 3.8).toFixed(1)}" y="${pillY - 3.8}" width="${(pillW + 7.6).toFixed(1)}" height="32.6" rx="16.3" fill="none" stroke="url(#bt-rainbow-grad)" stroke-opacity="0.78" stroke-width="1.8"/>` +
        `<rect id="buddy-tier-1-rim" x="${(pillX - 1.8).toFixed(1)}" y="${pillY - 1.8}" width="${(pillW + 3.6).toFixed(1)}" height="28.6" rx="14.3" fill="none" stroke="${GOLD_HOT}" stroke-opacity="0.55" stroke-width="0.9"/>`
      : tier >= 1
        ? `<rect id="buddy-tier-1-rim" x="${(pillX - 2.0).toFixed(1)}" y="${pillY - 2.0}" width="${(pillW + 4.0).toFixed(1)}" height="29" rx="14.5" fill="none" stroke="${tier === 2 ? 'url(#bt-prism-grad)' : GOLD_HOT}" stroke-opacity="0.62" stroke-width="1.1"/>`
        : ''

  return (
    `<g id="buddy-counter">` +
    tierRim +
    `<rect x="${pillX.toFixed(1)}" y="${pillY}" width="${pillW.toFixed(1)}" height="25" rx="12.5" fill="${bg}" fill-opacity="${isLight ? 0.86 : 0.76}" stroke="${border}" stroke-opacity="${tier >= 1 ? 0.88 : 0.62}" stroke-width="${tier >= 1 ? 1.5 : 1.2}"/>` +
    pawIcon +
    digitsSvg +
    `</g>`
  )
}

function renderTierUnlocks(ctx: SceneContext, count: number): Part {
  if (ctx.shaderSync) return EMPTY_PART
  const tier = buddyMilestoneFor(count).tier
  if (tier < 2) return EMPTY_PART

  const still = ctx.speedScale === 0
  const defs =
    `<linearGradient id="bt-prism-grad" x1="0%" y1="0%" x2="100%" y2="100%">` +
    `<stop offset="0" stop-color="#38bdf8"/><stop offset="1" stop-color="#a855f7"/>` +
    `</linearGradient>` +
    `<radialGradient id="bt-prism-aura" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="#38bdf8" stop-opacity="0.26"/>` +
    `<stop offset="0.62" stop-color="#a855f7" stop-opacity="0.18"/>` +
    `<stop offset="1" stop-color="#a855f7" stop-opacity="0"/>` +
    `</radialGradient>` +
    (tier >= 3
      ? `<linearGradient id="bt-crown-gold" x1="0%" y1="0%" x2="100%" y2="100%">` +
        `<stop offset="0" stop-color="${GOLD_HOT}"/><stop offset="0.55" stop-color="${GOLD}"/><stop offset="1" stop-color="${AMBER}"/>` +
        `</linearGradient>`
      : '') +
    (tier >= 4
      ? `<linearGradient id="bt-rainbow-grad" x1="0%" y1="0%" x2="100%" y2="0%">` +
        `<stop offset="0" stop-color="#34d399"/><stop offset="0.28" stop-color="#38bdf8"/><stop offset="0.56" stop-color="#a855f7"/><stop offset="0.8" stop-color="#fb7185"/><stop offset="1" stop-color="${GOLD}"/>` +
        `</linearGradient>`
      : '')

  let css = ''
  let stillCss = ''
  const animated: string[] = []
  if (!still) {
    css += `@keyframes bt-aura-pulse{0%{opacity:0.55}50%{opacity:0.96}100%{opacity:0.55}}.bt-aura{animation:bt-aura-pulse ${dur(3.2, ctx.speedScale)} ease-in-out infinite}`
    animated.push('.bt-aura')
    stillCss += '.bt-aura{opacity:0.75}'
    if (tier >= 3) {
      css += `@keyframes bt-crown-bob{0%{transform:translate(0px,0px)}50%{transform:translate(0px,-3.5px)}100%{transform:translate(0px,0px)}}.bt-crown{animation:bt-crown-bob ${dur(2.4, ctx.speedScale)} ease-in-out infinite}`
      animated.push('.bt-crown')
    }
    if (tier >= 4) {
      css += `@keyframes bt-comet-spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}.bt-orbit{animation:bt-comet-spin ${dur(5.6, ctx.speedScale)} linear infinite}`
      animated.push('.bt-orbit')
      stillCss += '.bt-orbit{opacity:0.82}'
    }
  }

  const auraCls = still ? '' : ' class="bt-aura"'
  const auraSvg =
    `<g id="buddy-tier-aura">` +
    `<circle${auraCls} cx="0" cy="-8" r="78" fill="url(#bt-prism-aura)"/>` +
    `<circle${auraCls} cx="0" cy="-8" r="64" fill="none" stroke="${tier >= 4 ? 'url(#bt-rainbow-grad)' : 'url(#bt-prism-grad)'}" stroke-opacity="0.58" stroke-width="1.6" stroke-dasharray="10 6"/>` +
    `</g>`

  const crownSvg =
    tier >= 3
      ? `<g id="buddy-tier-crown" transform="translate(0 -76)"><g${still ? '' : ' class="bt-crown"'}>` +
        `<path d="M-12,5 L-13.5,-6 L-6,0.5 L0,-9.5 L6,0.5 L13.5,-6 L12,5 Z" fill="${tier >= 4 ? 'url(#bt-rainbow-grad)' : 'url(#bt-crown-gold)'}" stroke="${GOLD_HOT}" stroke-width="1.3" stroke-linejoin="round"/>` +
        `<rect x="-12" y="3.2" width="24" height="3.2" rx="1.2" fill="${tier >= 4 ? GOLD_HOT : AMBER}" opacity="0.92"/>` +
        `<circle cx="-13.5" cy="-7.4" r="1.8" fill="${GOLD_HOT}"/>` +
        `<circle cx="0" cy="-11.2" r="2.2" fill="#ffffff"/>` +
        `<circle cx="13.5" cy="-7.4" r="1.8" fill="${GOLD_HOT}"/>` +
        `<circle cx="0" cy="1.2" r="1.8" fill="${tier >= 4 ? '#38bdf8' : '#fb7185'}"/>` +
        `</g></g>`
      : ''

  const supernovaSvg =
    tier >= 4
      ? `<g id="buddy-tier-supernova" transform="translate(0 -10)"><g${still ? ' opacity="0.82"' : ' class="bt-orbit"'}>` +
        `<circle cx="-68" cy="0" r="3.2" fill="#34d399"/>` +
        `<path d="M-68,0 A68,68 0 0,1 -48,-48" fill="none" stroke="url(#bt-rainbow-grad)" stroke-width="2" stroke-linecap="round" opacity="0.78"/>` +
        `<circle cx="68" cy="0" r="3.2" fill="${GOLD}"/>` +
        `<path d="M68,0 A68,68 0 0,1 48,48" fill="none" stroke="url(#bt-rainbow-grad)" stroke-width="2" stroke-linecap="round" opacity="0.78"/>` +
        `</g></g>`
      : ''

  return {
    defs,
    css,
    animated,
    still: stillCss,
    svg: `${auraSvg}${supernovaSvg}${crownSvg}`,
  }
}

function wrapWithTapFx(part: Part, ctx: SceneContext, tap?: BuddyTapState): Part {
  const safeTap: BuddyTapState = tap ?? { count: 0, seq: 0, paw: 'left' }
  const still = ctx.speedScale === 0
  const unlocks = renderTierUnlocks(ctx, safeTap.count)
  const counterSvg = renderTapCounterPill(ctx, safeTap)

  if (safeTap.seq <= 0 || still) {
    return {
      defs: `${part.defs}${unlocks.defs}`,
      css: `${part.css}${unlocks.css}`,
      animated: [...part.animated, ...unlocks.animated],
      still: `${part.still ?? ''}${unlocks.still ?? ''}`,
      svg: `${unlocks.svg}${part.svg}${counterSvg}`,
    }
  }

  const p = ctx.palette
  const tag = (safeTap.seq % 997).toString(36)
  const isLeft = safeTap.paw === 'left'
  const impactX = isLeft ? -34 : 34
  const impactY = 26
  const sparkColor = ctx.mode === 'error' ? p.errHot : ctx.mode === 'waiting' ? p.waitHot : p.beamBright
  const ringColor = ctx.mode === 'error' ? p.errMain : ctx.mode === 'waiting' ? p.waitMain : p.beamA
  const isMilestoneHit =
    !ctx.shaderSync &&
    (safeTap.count === 10 ||
      safeTap.count === 100 ||
      safeTap.count === 200 ||
      (safeTap.count >= 500 && safeTap.count % 500 === 0))
  const mTier = buddyMilestoneFor(safeTap.count).tier

  const tapCss =
    `@keyframes btap-hop-${tag}{0%{transform:translate(0px,0px) scale(1)}24%{transform:translate(${isLeft ? -3 : 3}px,-14px) scale(1.08,0.92)}56%{transform:translate(0px,3px) scale(0.95,1.05)}100%{transform:translate(0px,0px) scale(1)}}` +
    `@keyframes btap-ring-${tag}{0%{opacity:0.9;transform:scale(0.45)}75%{opacity:0.35;transform:scale(1.55)}100%{opacity:0;transform:scale(1.85)}}` +
    `@keyframes btap-pop-${tag}{0%{opacity:0;transform:translate(0px,0px)}18%{opacity:1;transform:translate(0px,-8px)}82%{opacity:0.92;transform:translate(0px,-30px)}100%{opacity:0;transform:translate(0px,-38px)}}` +
    (isMilestoneHit
      ? `@keyframes btap-mburst-${tag}{0%{opacity:0.98;transform:scale(0.35)}65%{opacity:0.62;transform:scale(1.45)}100%{opacity:0;transform:scale(1.9)}}.bt-mburst{animation:btap-mburst-${tag} 2.4s ease-out 1}`
      : '') +
    `.bt-hop{animation:btap-hop-${tag} 0.36s ease-out 1}` +
    `.bt-ring{animation:btap-ring-${tag} 0.42s ease-out 1}` +
    `.bt-pop{animation:btap-pop-${tag} 0.55s ease-out 1}`

  // Floating vector "+1" + star burst positioned over the tapped side (base opacity="0" so it rests invisible without `forwards`)
  const popX = isLeft ? -48 : 34
  const popY = -58
  const burstCol = mTier >= 4 ? '#34d399' : mTier === 2 ? '#a855f7' : GOLD
  const milestoneBurstSvg = isMilestoneHit
    ? `<g id="buddy-milestone-burst" transform="translate(0 -12)"><g class="bt-mburst" opacity="0">` +
      `<circle cx="0" cy="0" r="64" fill="none" stroke="${burstCol}" stroke-width="3"/>` +
      `<circle cx="0" cy="0" r="46" fill="none" stroke="${GOLD_HOT}" stroke-width="2"/>` +
      `<path d="${fourPointStar(22, 6)}" fill="${GOLD_HOT}"/>` +
      `</g></g>`
    : ''
  const plusOneSvg =
    milestoneBurstSvg +
    `<g transform="translate(${impactX} ${impactY})"><circle class="bt-ring" cx="0" cy="0" r="20" fill="none" stroke="${ringColor}" stroke-width="2.2" opacity="0"/></g>` +
    `<g transform="translate(${popX} ${popY})"><g class="bt-pop" opacity="0">` +
    `<path d="${fourPointStar(8, 2.8)}" fill="${sparkColor}"/>` +
    `<path d="M12,0 H20 M16,-4 V4 M25,-4 L28,-6 V5 M25,5 H31" fill="none" stroke="${sparkColor}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>` +
    `</g></g>`

  return {
    defs: `${part.defs}${unlocks.defs}`,
    css: `${part.css}${unlocks.css}${tapCss}`,
    animated: [...part.animated, ...unlocks.animated, '.bt-hop', '.bt-ring', '.bt-pop', ...(isMilestoneHit ? ['.bt-mburst'] : [])],
    still: `${part.still ?? ''}${unlocks.still ?? ''}.bt-ring,.bt-pop${isMilestoneHit ? ',.bt-mburst' : ''}{opacity:0}`,
    svg: `${unlocks.svg}<g class="bt-hop">${part.svg}</g>${plusOneSvg}${counterSvg}`,
  }
}

function drawBongoCat(ctx: SceneContext): Part {
  const p = ctx.palette
  const isLight = p.mode === 'light'
  const still = ctx.speedScale === 0
  const tap = ctx.buddyTap
  const tapped = (tap?.seq ?? 0) > 0
  const leftDown = tapped && tap?.paw === 'left'
  const rightDown = tapped && tap?.paw === 'right'
  const rim = ctx.mode === 'error' ? p.errMain : ctx.mode === 'waiting' ? p.waitMain : p.beamA
  const deskTop = isLight ? '#e9eef6' : '#161f36'
  const deskSide = isLight ? '#cbd5e1' : '#0b1121'
  const fur = isLight ? '#ffffff' : '#f4f7ff'
  const outline = isLight ? '#1e293b' : '#0f172a'
  const blush = ctx.mode === 'error' ? p.errMain : '#fb7185'

  const defs =
    `<radialGradient id="bc-halo" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${rim}" stop-opacity="${tapped ? 0.34 : 0.2}"/>` +
    `<stop offset="1" stop-color="${rim}" stop-opacity="0"/>` +
    `</radialGradient>`

  const idleCss = still
    ? ''
    : `@keyframes bc-bob{0%{transform:translate(0px,0px)}50%{transform:translate(0px,-3px)}100%{transform:translate(0px,0px)}}` +
      `.bc-idle{animation:bc-bob ${dur(ctx.mode === 'tool' ? 1.2 : 2.8, ctx.speedScale)} ease-in-out infinite}`

  // Alternating left/right paws: down = slapping the desk surface; up = cute raised paw!
  const leftPaw = leftDown
    ? `<ellipse cx="-32" cy="24" rx="13" ry="8.5" fill="${fur}" stroke="${outline}" stroke-width="2.4"/>` +
      `<path d="M-46,32 Q-32,37 -18,32" fill="none" stroke="${rim}" stroke-width="2" stroke-linecap="round"/>`
    : `<path d="M-44,8 C-52,-6 -42,-20 -28,-12 C-20,-7 -22,8 -30,14 Z" fill="${fur}" stroke="${outline}" stroke-width="2.4" stroke-linejoin="round"/>`

  const rightPaw = rightDown
    ? `<ellipse cx="32" cy="18" rx="13" ry="8.5" fill="${fur}" stroke="${outline}" stroke-width="2.4"/>` +
      `<path d="M18,26 Q32,31 46,26" fill="none" stroke="${rim}" stroke-width="2" stroke-linecap="round"/>`
    : `<path d="M44,2 C52,-12 42,-26 28,-18 C20,-13 22,2 30,8 Z" fill="${fur}" stroke="${outline}" stroke-width="2.4" stroke-linejoin="round"/>`

  // Happy squinted ^ ^ eyes when freshly tapped, classic cute round eyes at rest
  const eyes = tapped
    ? `<path d="M-21,-17 Q-16,-23 -11,-17 M11,-19 Q16,-25 21,-19" fill="none" stroke="${outline}" stroke-width="2.4" stroke-linecap="round"/>`
    : `<circle cx="-16" cy="-18" r="3.2" fill="${outline}"/><circle cx="16" cy="-20" r="3.2" fill="${outline}"/>`

  const svg =
    `<circle cx="0" cy="-6" r="88" fill="url(#bc-halo)"/>` +
    `<g class="bc-idle">` +
    // Cat body + iconic rounded ears perched behind the desk
    `<path d="M-44,24 C-46,-2 -40,-24 -30,-36 L-36,-62 L-12,-46 C-4,-48 6,-48 16,-45 L38,-60 L34,-34 C44,-22 48,0 44,20 Z" fill="${fur}" stroke="${outline}" stroke-width="2.6" stroke-linejoin="round"/>` +
    // Subtle pink inner ears
    `<path d="M-31,-54 L-19,-45 L-28,-38 Z M33,-52 L22,-43 L30,-36 Z" fill="${blush}" opacity="0.45"/>` +
    // Expressive face (eyes, cheeks, iconic ω mouth)
    eyes +
    `<ellipse cx="-25" cy="-10" rx="5.2" ry="3" fill="${blush}" opacity="0.55"/>` +
    `<ellipse cx="25" cy="-12" rx="5.2" ry="3" fill="${blush}" opacity="0.55"/>` +
    `<path d="M-7,-12 Q-3.5,-7 0,-11 Q3.5,-7 7,-12" fill="none" stroke="${outline}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>` +
    `</g>` +
    // Tilted Bongo Cat desk slab with glowing accent edge
    `<path d="M-78,24 L78,10 L82,24 L-74,38 Z" fill="${deskTop}" stroke="${rim}" stroke-opacity="0.72" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<path d="M-74,38 L82,24 L80,33 L-72,47 Z" fill="${deskSide}"/>` +
    // Paws layered over the desk!
    leftPaw +
    rightPaw

  return {
    defs,
    css: idleCss,
    animated: still ? [] : ['.bc-idle'],
    svg,
  }
}

function bodyColors(ctx: SceneContext): { top: string; bot: string; darkTip: string } {
  if (ctx.palette.mode === 'light') {
    return { top: '#4a3566', bot: '#281a3d', darkTip: '#180f26' }
  }
  return { top: '#141c33', bot: '#070b17', darkTip: '#03050c' }
}

function drawPikachu(ctx: SceneContext): Part {
  const p = ctx.palette
  const live = ctx.mode === 'working' || ctx.mode === 'tool'
  const still = ctx.speedScale === 0
  const body = bodyColors(ctx)
  const rim = ctx.mode === 'waiting' ? p.waitHot : ctx.mode === 'error' ? p.errHot : p.beamBright
  const tailStroke = ctx.mode === 'error' ? p.errMain : live ? GOLD : GOLD_HOT
  const cheekFill = ctx.mode === 'error' ? p.errMain : live ? CRIMSON : '#fb7185'

  const defs =
    `<linearGradient id="pika-body" x1="15%" y1="0%" x2="85%" y2="100%">` +
    `<stop offset="0" stop-color="${body.top}"/>` +
    `<stop offset="1" stop-color="${body.bot}"/>` +
    `</linearGradient>` +
    `<linearGradient id="pika-tail-grad" x1="0%" y1="100%" x2="100%" y2="0%">` +
    `<stop offset="0" stop-color="${AMBER}" stop-opacity="0.35"/>` +
    `<stop offset="0.55" stop-color="${GOLD}" stop-opacity="0.55"/>` +
    `<stop offset="1" stop-color="${GOLD_HOT}" stop-opacity="0.85"/>` +
    `</linearGradient>` +
    `<radialGradient id="pika-cheek" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${cheekFill}" stop-opacity="0.92"/>` +
    `<stop offset="0.55" stop-color="${AMBER}" stop-opacity="0.38"/>` +
    `<stop offset="1" stop-color="${cheekFill}" stop-opacity="0"/>` +
    `</radialGradient>` +
    `<radialGradient id="pika-tail-halo" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${tailStroke}" stop-opacity="${live ? 0.28 : 0.48}"/>` +
    `<stop offset="1" stop-color="${tailStroke}" stop-opacity="0"/>` +
    `</radialGradient>`

  const earDur = ctx.mode === 'tool' ? 3.0 : live ? 6.4 : 2.8
  const tailDur = ctx.mode === 'tool' ? 1.4 : live ? 3.2 : 1.2
  const cheekDur = ctx.mode === 'tool' ? 1.5 : live ? 3.8 : 1.1

  const css = still
    ? ''
    : `@keyframes pika-ear{0%{transform:rotate(0deg)}74%{transform:rotate(0deg)}80%{transform:rotate(9deg)}86%{transform:rotate(-3deg)}92%{transform:rotate(0deg)}100%{transform:rotate(0deg)}}` +
      `@keyframes pika-tail{0%{opacity:0.5}50%{opacity:1}100%{opacity:0.5}}` +
      `@keyframes pika-cheek{0%{opacity:${live ? 0.35 : 0.62}}50%{opacity:${live ? 0.78 : 1}}100%{opacity:${live ? 0.35 : 0.62}}}` +
      `.pk-ear{animation:pika-ear ${dur(earDur, ctx.speedScale)} ease-in-out infinite}` +
      `.pk-tail{animation:pika-tail ${dur(tailDur, ctx.speedScale)} ease-in-out infinite}` +
      `.pk-cheek{animation:pika-cheek ${dur(cheekDur, ctx.speedScale)} ease-in-out infinite}`

  const svg =
    `<circle class="pk-tail" cx="62" cy="-28" r="64" fill="url(#pika-tail-halo)"/>` +
    `<g class="pk-tail">` +
    `<path d="M16,24 L36,10 L28,0 L56,-20 L45,-34 L88,-72 L78,-30 L98,-24 L56,2 L64,14 L22,36 Z" fill="url(#pika-tail-grad)" stroke="${tailStroke}" stroke-width="2" stroke-linejoin="round"/>` +
    `<path d="M62,-44 L72,-54 L68,-44 L78,-52" fill="none" stroke="${GOLD_HOT}" stroke-width="1.3" stroke-linecap="round" opacity="0.8"/>` +
    `</g>` +
    `<path d="M-20,-48 C-30,-74 -36,-98 -28,-112 C-17,-100 -8,-78 -5,-52 Z" fill="url(#pika-body)" stroke="${rim}" stroke-opacity="0.58" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<path d="M-25,-84 C-30,-96 -32,-106 -28,-112 C-21,-105 -15,-93 -12,-81 Z" fill="${body.darkTip}"/>` +
    `<g transform="translate(8 -52)"><g class="pk-ear">` +
    `<path d="M-2,2 C10,-22 28,-40 44,-42 C38,-25 22,-8 5,8 Z" fill="url(#pika-body)" stroke="${rim}" stroke-opacity="0.58" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<path d="M21,-24 C30,-34 38,-40 44,-42 C41,-32 34,-21 26,-14 Z" fill="${body.darkTip}"/>` +
    `</g></g>` +
    `<path d="M-26,48 C-34,36 -34,14 -24,-6 C-31,-14 -33,-26 -29,-38 C-25,-51 -13,-58 0,-57 C14,-56 24,-47 26,-34 C28,-22 23,-12 18,-6 C29,8 34,28 24,48 C16,51 6,50 -2,49 C-10,50 -20,51 -26,48 Z" fill="url(#pika-body)" stroke="${rim}" stroke-opacity="0.58" stroke-width="1.7" stroke-linejoin="round"/>` +
    `<path d="M-24,-34 C-22,-47 -12,-54 0,-54" fill="none" stroke="${rim}" stroke-opacity="0.82" stroke-width="1.6" stroke-linecap="round"/>` +
    `<circle cx="-14" cy="-35" r="3.4" fill="${body.darkTip}"/>` +
    `<circle cx="-15.2" cy="-36.3" r="1.35" fill="#ffffff" opacity="0.92"/>` +
    `<circle cx="4" cy="-35" r="3.1" fill="${body.darkTip}"/>` +
    `<circle cx="2.9" cy="-36.2" r="1.2" fill="#ffffff" opacity="0.88"/>` +
    `<circle class="pk-cheek" cx="-21" cy="-24" r="9" fill="url(#pika-cheek)"/>` +
    `<circle class="pk-cheek" cx="11" cy="-24" r="8" fill="url(#pika-cheek)"/>`

  return {
    defs,
    css,
    animated: still ? [] : ['.pk-ear', '.pk-tail', '.pk-cheek'],
    still: '.pk-tail{opacity:0.75}.pk-cheek{opacity:0.55}',
    svg,
  }
}

function drawUmbreon(ctx: SceneContext): Part {
  const p = ctx.palette
  const live = ctx.mode === 'working' || ctx.mode === 'tool'
  const still = ctx.speedScale === 0
  const body = bodyColors(ctx)
  const ring = ctx.mode === 'error' ? p.errMain : ctx.mode === 'waiting' ? p.waitHot : p.beamA
  const eyeColor = ctx.mode === 'error' ? p.errHot : '#f43f5e'

  const defs =
    `<linearGradient id="umb-body" x1="10%" y1="0%" x2="90%" y2="100%">` +
    `<stop offset="0" stop-color="${body.top}"/>` +
    `<stop offset="1" stop-color="${body.bot}"/>` +
    `</linearGradient>` +
    `<radialGradient id="umb-aura" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${ring}" stop-opacity="${live ? 0.24 : 0.44}"/>` +
    `<stop offset="1" stop-color="${ring}" stop-opacity="0"/>` +
    `</radialGradient>`

  const ringDur = ctx.mode === 'tool' ? 1.5 : live ? 3.8 : 1.3
  const css = still
    ? ''
    : `@keyframes umb-glow{0%{opacity:${live ? 0.45 : 0.65}}50%{opacity:1}100%{opacity:${live ? 0.45 : 0.65}}}` +
      `@keyframes umb-tail{0%{transform:rotate(0deg)}50%{transform:rotate(5deg)}100%{transform:rotate(0deg)}}` +
      `.umb-ring{animation:umb-glow ${dur(ringDur, ctx.speedScale)} ease-in-out infinite}` +
      `.umb-tail{animation:umb-tail ${dur(live ? 5.6 : 2.6, ctx.speedScale)} ease-in-out infinite}`

  const svg =
    `<circle class="umb-ring" cx="0" cy="-16" r="88" fill="url(#umb-aura)"/>` +
    `<g transform="translate(24 22)"><g class="umb-tail">` +
    `<path d="M0,14 C28,4 44,-22 46,-54 C48,-72 36,-80 28,-66 C22,-54 22,-28 8,-8 L-4,8 Z" fill="url(#umb-body)" stroke="${ring}" stroke-opacity="0.5" stroke-width="1.5"/>` +
    `<path d="M29,-48 C34,-50 40,-48 44,-43" fill="none" class="umb-ring" stroke="${ring}" stroke-width="3.4" stroke-linecap="round"/>` +
    `</g></g>` +
    `<path d="M-16,-54 C-28,-86 -32,-112 -22,-124 C-10,-110 -4,-84 -3,-58 Z" fill="url(#umb-body)" stroke="${ring}" stroke-opacity="0.48" stroke-width="1.5"/>` +
    `<path d="M-23,-96 L-11,-91" class="umb-ring" stroke="${ring}" stroke-width="3.2" stroke-linecap="round"/>` +
    `<path d="M6,-56 C20,-84 36,-104 46,-106 C42,-88 28,-66 13,-48 Z" fill="url(#umb-body)" stroke="${ring}" stroke-opacity="0.48" stroke-width="1.5"/>` +
    `<path d="M24,-84 L36,-79" class="umb-ring" stroke="${ring}" stroke-width="3.2" stroke-linecap="round"/>` +
    `<path d="M-24,48 C-28,28 -22,6 -16,-14 C-24,-22 -27,-34 -23,-46 C-18,-58 -6,-62 7,-58 C18,-54 22,-42 18,-30 C16,-22 14,-16 16,-8 C28,8 32,28 24,48 Z" fill="url(#umb-body)" stroke="${ring}" stroke-opacity="0.48" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<circle class="umb-ring" cx="-6" cy="-46" r="5.5" fill="none" stroke="${ring}" stroke-width="2.4"/>` +
    `<ellipse class="umb-ring" cx="12" cy="18" rx="9" ry="12" fill="none" stroke="${ring}" stroke-width="2.2" opacity="0.88"/>` +
    `<path d="M-17,-36 Q-12,-40 -7,-35 Q-12,-33 -17,-36 Z" fill="${eyeColor}"/>` +
    `<circle cx="-12.5" cy="-36.2" r="1.2" fill="#ffffff"/>`

  return {
    defs,
    css,
    animated: still ? [] : ['.umb-ring', '.umb-tail'],
    still: '.umb-ring{opacity:0.8}',
    svg,
  }
}

function drawGengar(ctx: SceneContext): Part {
  const p = ctx.palette
  const live = ctx.mode === 'working' || ctx.mode === 'tool'
  const still = ctx.speedScale === 0
  const aura = ctx.mode === 'error' ? p.errMain : ctx.mode === 'waiting' ? p.waitMain : p.beamA
  const eyeColor = ctx.mode === 'waiting' ? p.waitHot : '#fb7185'

  const defs =
    `<linearGradient id="gen-body" x1="20%" y1="0%" x2="80%" y2="100%">` +
    `<stop offset="0" stop-color="${p.mode === 'light' ? '#583780' : '#261447'}"/>` +
    `<stop offset="1" stop-color="${p.mode === 'light' ? '#2e1a4a' : '#0b0518'}"/>` +
    `</linearGradient>` +
    `<radialGradient id="gen-mist" cx="50%" cy="55%" r="50%">` +
    `<stop offset="0" stop-color="${aura}" stop-opacity="${live ? 0.34 : 0.52}"/>` +
    `<stop offset="1" stop-color="${aura}" stop-opacity="0"/>` +
    `</radialGradient>`

  const floatDur = ctx.mode === 'tool' ? 1.9 : live ? 4.4 : 2.1
  const css = still
    ? ''
    : `@keyframes gen-float{0%{transform:translate(0px,0px)}50%{transform:translate(0px,-10px)}100%{transform:translate(0px,0px)}}` +
      `@keyframes gen-eye{0%{opacity:0.7}50%{opacity:1}100%{opacity:0.7}}` +
      `.gen-body{animation:gen-float ${dur(floatDur, ctx.speedScale)} ease-in-out infinite}` +
      `.gen-eye{animation:gen-eye ${dur(live ? 3.0 : 1.1, ctx.speedScale)} ease-in-out infinite}`

  const svg =
    `<g class="gen-body">` +
    `<circle cx="0" cy="-16" r="88" fill="url(#gen-mist)"/>` +
    `<path d="M-44,-22 L-56,-76 L-24,-54 L-12,-68 L0,-54 L12,-68 L24,-54 L56,-76 L44,-22 C54,4 48,30 32,42 C22,36 16,44 0,44 C-16,44 -22,36 -32,42 C-48,30 -54,4 -44,-22 Z" fill="url(#gen-body)" stroke="${aura}" stroke-opacity="0.62" stroke-width="1.8" stroke-linejoin="round"/>` +
    `<path class="gen-eye" d="M-30,-22 L-8,-12 Q-20,-2 -30,-22 Z" fill="${eyeColor}"/>` +
    `<path class="gen-eye" d="M30,-22 L8,-12 Q20,-2 30,-22 Z" fill="${eyeColor}"/>` +
    `<circle cx="-17" cy="-13" r="2" fill="#090412"/>` +
    `<circle cx="17" cy="-13" r="2" fill="#090412"/>` +
    `<path d="M-28,6 Q0,24 28,6 Q0,31 -28,6 Z" fill="#f8fafc" opacity="0.92"/>` +
    `<line x1="-14" y1="12" x2="-14" y2="20" stroke="#1e1035" stroke-width="1.4"/>` +
    `<line x1="0" y1="15" x2="0" y2="23" stroke="#1e1035" stroke-width="1.4"/>` +
    `<line x1="14" y1="12" x2="14" y2="20" stroke="#1e1035" stroke-width="1.4"/>` +
    `</g>`

  return {
    defs,
    css,
    animated: still ? [] : ['.gen-body', '.gen-eye'],
    still: '.gen-eye{opacity:0.9}',
    svg,
  }
}

function drawEevee(ctx: SceneContext): Part {
  const p = ctx.palette
  const live = ctx.mode === 'working' || ctx.mode === 'tool'
  const still = ctx.speedScale === 0
  const isLight = p.mode === 'light'
  const rim = ctx.mode === 'waiting' ? p.waitMain : ctx.mode === 'error' ? p.errMain : p.beamA
  const ribbonColor = ctx.mode === 'waiting' ? p.waitHot : p.beamB
  const fillTop = isLight ? '#5c4166' : '#241a33'
  const fillBot = isLight ? '#362340' : '#0d0917'
  const maneColor = isLight ? '#fff1f7' : '#e2d8f0'

  const defs =
    `<linearGradient id="eev-body" x1="15%" y1="0%" x2="85%" y2="100%">` +
    `<stop offset="0" stop-color="${fillTop}"/>` +
    `<stop offset="1" stop-color="${fillBot}"/>` +
    `</linearGradient>` +
    `<linearGradient id="eev-ribbon" x1="0%" y1="0%" x2="100%" y2="100%">` +
    `<stop offset="0" stop-color="${rim}" stop-opacity="0.72"/>` +
    `<stop offset="0.55" stop-color="${ribbonColor}" stop-opacity="0.55"/>` +
    `<stop offset="1" stop-color="${ribbonColor}" stop-opacity="0"/>` +
    `</linearGradient>`

  const earDur = ctx.mode === 'tool' ? 2.4 : live ? 5.4 : 2.2
  const css = still
    ? ''
    : `@keyframes eev-ear{0%{transform:rotate(0deg)}70%{transform:rotate(0deg)}78%{transform:rotate(8deg)}88%{transform:rotate(-2deg)}100%{transform:rotate(0deg)}}` +
      `@keyframes eev-rib{0%{transform:translate(0px,0px);opacity:0.55}50%{transform:translate(-8px,-6px);opacity:0.95}100%{transform:translate(0px,0px);opacity:0.55}}` +
      `.eev-ear{animation:eev-ear ${dur(earDur, ctx.speedScale)} ease-in-out infinite}` +
      `.eev-rib{animation:eev-rib ${dur(live ? 4.8 : 2.2, ctx.speedScale)} ease-in-out infinite}`

  const svg =
    `<g class="eev-rib">` +
    `<path d="M-24,-18 C-62,-32 -84,-10 -114,-24 C-92,-4 -66,-18 -26,-8 Z" fill="url(#eev-ribbon)"/>` +
    `<path d="M18,-22 C54,-46 82,-26 112,-46 C92,-16 58,-30 22,-12 Z" fill="url(#eev-ribbon)"/>` +
    `</g>` +
    `<path d="M18,34 C46,24 68,-2 74,-34 C56,-26 38,-10 24,10 L14,24 Z" fill="url(#eev-body)" stroke="${rim}" stroke-opacity="0.52" stroke-width="1.5"/>` +
    `<path d="M52,-18 C62,-24 70,-30 74,-34 C68,-20 60,-8 52,-2 Z" fill="${maneColor}" opacity="0.88"/>` +
    `<path d="M-16,-48 C-30,-78 -36,-102 -26,-114 C-14,-100 -6,-76 -4,-50 Z" fill="url(#eev-body)" stroke="${rim}" stroke-opacity="0.55" stroke-width="1.5"/>` +
    `<g transform="translate(8 -50)"><g class="eev-ear">` +
    `<path d="M-2,2 C14,-24 32,-42 46,-46 C42,-28 24,-6 6,8 Z" fill="url(#eev-body)" stroke="${rim}" stroke-opacity="0.55" stroke-width="1.5"/>` +
    `</g></g>` +
    `<path d="M-22,48 C-28,30 -24,6 -16,-14 C-24,-22 -26,-34 -22,-44 C-16,-56 -4,-60 8,-56 C20,-52 24,-40 20,-28 C18,-20 15,-14 18,-6 C28,10 30,30 22,48 Z" fill="url(#eev-body)" stroke="${rim}" stroke-opacity="0.55" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<path d="M-24,-10 C-14,-20 -4,-12 0,-18 C6,-12 16,-18 24,-8 C18,4 8,0 0,8 C-8,0 -18,4 -24,-10 Z" fill="${maneColor}" opacity="0.92"/>` +
    `<circle cx="-11" cy="-36" r="3.2" fill="#140c1f"/>` +
    `<circle cx="-12" cy="-37.2" r="1.3" fill="#ffffff"/>` +
    `<circle cx="6" cy="-36" r="3.0" fill="#140c1f"/>` +
    `<circle cx="5" cy="-37.2" r="1.2" fill="#ffffff"/>`

  return {
    defs,
    css,
    animated: still ? [] : ['.eev-ear', '.eev-rib'],
    still: '.eev-rib{opacity:0.7}',
    svg,
  }
}

function drawCustomBuddy(ctx: SceneContext): Part {
  const custom = ctx.customBuddy
  if (!custom?.svg) return drawBongoCat(ctx)
  const tapped = (ctx.buddyTap?.seq ?? 0) > 0 && ctx.buddyTap?.paw === 'left'
  const artwork = tapped && custom.tapSvg ? custom.tapSvg : custom.svg
  return {
    defs: '',
    css: '',
    animated: [],
    svg: `<g id="custom-buddy-art">${artwork}</g>`,
  }
}

export function companion(ctx: SceneContext, style: CompanionStyle): Part {
  if (style === 'none') return EMPTY_PART
  let base: Part
  switch (style) {
    case 'custom':
      base = drawCustomBuddy(ctx)
      break
    case 'bongocat':
      base = drawBongoCat(ctx)
      break
    case 'pikachu':
      base = drawPikachu(ctx)
      break
    case 'umbreon':
      base = drawUmbreon(ctx)
      break
    case 'gengar':
      base = drawGengar(ctx)
      break
    case 'eevee':
      base = drawEevee(ctx)
      break
    default:
      // Any standalone user buddy ID from ~/.claude/aurora-buddies/<id>.json renders via ctx.customBuddy
      base = ctx.customBuddy?.svg ? drawCustomBuddy(ctx) : drawBongoCat(ctx)
      break
  }
  return wrapWithTapFx(base, ctx, ctx.buddyTap)
}
