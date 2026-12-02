// Anime companion silhouettes perched on the lower-right hillside crest:
// Pikachu (lightning tail + cheeks), Umbreon (glowing moon rings),
// Gengar (floating phantom grin), Eevee (fluffy collar + ears), or None.

import type { CompanionStyle } from '../../types'
import { AMBER, CRIMSON, dur, EMPTY_PART, GOLD, GOLD_HOT, type Part, type SceneContext } from './layout.js'

function bodyColors(ctx: SceneContext): { top: string; bot: string; darkTip: string } {
  if (ctx.palette.mode === 'light') {
    return { top: '#533b6e', bot: '#322147', darkTip: '#1e132d' }
  }
  return { top: '#17203a', bot: '#090e1d', darkTip: '#050812' }
}

function drawPikachu(ctx: SceneContext): Part {
  const p = ctx.palette
  const live = ctx.mode === 'working' || ctx.mode === 'tool'
  const still = ctx.speedScale === 0
  const body = bodyColors(ctx)
  const rim = ctx.mode === 'waiting' ? p.waitHot : ctx.mode === 'error' ? p.errHot : p.beamA
  const tailStroke = live ? GOLD : GOLD_HOT
  const cheekFill = ctx.mode === 'error' ? p.errMain : live ? CRIMSON : '#ff4d4d'

  const defs =
    `<linearGradient id="pika-body" x1="0%" y1="0%" x2="100%" y2="100%">` +
    `<stop offset="0" stop-color="${body.top}"/>` +
    `<stop offset="1" stop-color="${body.bot}"/>` +
    `</linearGradient>` +
    `<radialGradient id="pika-cheek" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${cheekFill}" stop-opacity="0.95"/>` +
    `<stop offset="0.55" stop-color="${AMBER}" stop-opacity="0.45"/>` +
    `<stop offset="1" stop-color="${cheekFill}" stop-opacity="0"/>` +
    `</radialGradient>` +
    `<radialGradient id="pika-tail-halo" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${GOLD}" stop-opacity="${live ? 0.25 : 0.48}"/>` +
    `<stop offset="1" stop-color="${GOLD}" stop-opacity="0"/>` +
    `</radialGradient>`

  const css = still
    ? ''
    : `@keyframes pika-ear{0%{transform:rotate(0deg)}74%{transform:rotate(0deg)}80%{transform:rotate(10deg)}86%{transform:rotate(-3deg)}92%{transform:rotate(0deg)}100%{transform:rotate(0deg)}}` +
      `@keyframes pika-tail{0%{opacity:0.45}50%{opacity:1}100%{opacity:0.45}}` +
      `@keyframes pika-cheek{0%{opacity:${live ? 0.35 : 0.6}}50%{opacity:${live ? 0.72 : 1}}100%{opacity:${live ? 0.35 : 0.6}}}` +
      `.pk-ear{animation:pika-ear ${dur(live ? 6.5 : 3.2, ctx.speedScale)} ease-in-out infinite}` +
      `.pk-tail{animation:pika-tail ${dur(live ? 3.2 : 1.3, ctx.speedScale)} ease-in-out infinite}` +
      `.pk-cheek{animation:pika-cheek ${dur(live ? 3.6 : 1.1, ctx.speedScale)} ease-in-out infinite}`

  const svg =
    `<circle class="pk-tail" cx="54" cy="-24" r="56" fill="url(#pika-tail-halo)"/>` +
    `<g class="pk-tail">` +
    `<path d="M18,22 L38,6 L30,-4 L58,-22 L47,-34 L82,-64 L76,-30 L92,-24 L56,-2 L64,10 L26,32 Z" ` +
    `fill="url(#pika-body)" stroke="${tailStroke}" stroke-width="2.2" stroke-linejoin="round"/>` +
    `</g>` +
    `<path d="M-28,48 C-34,18 -26,-6 -10,-16 L14,-16 C28,-4 34,20 26,48 Z" ` +
    `fill="url(#pika-body)" stroke="${rim}" stroke-opacity="0.55" stroke-width="1.8"/>` +
    `<path d="M-18,-48 C-28,-74 -34,-94 -28,-104 C-18,-96 -10,-76 -6,-52 Z" ` +
    `fill="url(#pika-body)" stroke="${rim}" stroke-opacity="0.6" stroke-width="1.8" stroke-linejoin="round"/>` +
    `<path d="M-24,-80 C-28,-91 -31,-99 -28,-104 C-22,-99 -17,-89 -14,-79 Z" fill="${body.darkTip}"/>` +
    `<g transform="translate(10 -50)"><g class="pk-ear">` +
    `<path d="M-4,0 C8,-24 24,-40 36,-42 C32,-28 20,-10 4,6 Z" ` +
    `fill="url(#pika-body)" stroke="${rim}" stroke-opacity="0.6" stroke-width="1.8" stroke-linejoin="round"/>` +
    `<path d="M16,-24 C24,-33 31,-40 36,-42 C34,-34 29,-24 23,-17 Z" fill="${body.darkTip}"/>` +
    `</g></g>` +
    `<ellipse cx="-2" cy="-34" rx="28" ry="24" fill="url(#pika-body)" stroke="${rim}" stroke-opacity="0.6" stroke-width="1.8"/>` +
    `<circle cx="-13" cy="-38" r="3.4" fill="${body.darkTip}"/>` +
    `<circle cx="-14.2" cy="-39.2" r="1.4" fill="#ffffff" opacity="0.9"/>` +
    `<circle cx="6" cy="-38" r="3.1" fill="${body.darkTip}"/>` +
    `<circle cx="4.9" cy="-39.1" r="1.2" fill="#ffffff" opacity="0.85"/>` +
    `<circle class="pk-cheek" cx="-20" cy="-28" r="9.5" fill="url(#pika-cheek)"/>` +
    `<circle class="pk-cheek" cx="12" cy="-28" r="8.5" fill="url(#pika-cheek)"/>`

  return {
    defs,
    css,
    animated: still ? [] : ['.pk-ear', '.pk-tail', '.pk-cheek'],
    still: '.pk-tail{opacity:0.7}.pk-cheek{opacity:0.55}',
    svg,
  }
}

function drawUmbreon(ctx: SceneContext): Part {
  const p = ctx.palette
  const still = ctx.speedScale === 0
  const body = bodyColors(ctx)
  const ringColor = ctx.mode === 'error' ? p.errHot : ctx.mode === 'waiting' ? p.waitHot : '#fde047'
  const eyeColor = ctx.mode === 'waiting' ? '#facc15' : '#fb7185'

  const defs =
    `<linearGradient id="umb-body" x1="0%" y1="0%" x2="100%" y2="100%">` +
    `<stop offset="0" stop-color="${body.top}"/>` +
    `<stop offset="1" stop-color="${body.bot}"/>` +
    `</linearGradient>` +
    `<radialGradient id="umb-glow" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${ringColor}" stop-opacity="0.42"/>` +
    `<stop offset="1" stop-color="${ringColor}" stop-opacity="0"/>` +
    `</radialGradient>`

  const css = still
    ? ''
    : `@keyframes umb-rings{0%{opacity:0.45}50%{opacity:1}100%{opacity:0.45}}` +
      `@keyframes umb-tail{0%{transform:rotate(-4deg)}50%{transform:rotate(6deg)}100%{transform:rotate(-4deg)}}` +
      `.pk-ring{animation:umb-rings ${dur(ctx.mode === 'working' ? 3.4 : 1.4, ctx.speedScale)} ease-in-out infinite}` +
      `.pk-tail{animation:umb-tail ${dur(ctx.mode === 'working' ? 5.2 : 2.2, ctx.speedScale)} ease-in-out infinite}`

  const svg =
    `<circle class="pk-ring" cx="0" cy="-28" r="76" fill="url(#umb-glow)"/>` +
    `<g transform="translate(22 24)"><g class="pk-tail">` +
    `<path d="M0,12 C28,2 56,-22 64,-54 C50,-46 28,-22 4,-2 Z" fill="url(#umb-body)" stroke="${ringColor}" stroke-opacity="0.65" stroke-width="1.8"/>` +
    `<ellipse class="pk-ring" cx="42" cy="-26" rx="10" ry="4" transform="rotate(-38 42 -26)" fill="none" stroke="${ringColor}" stroke-width="2.4"/>` +
    `</g></g>` +
    `<path d="M-26,48 C-30,14 -20,-10 -6,-20 L14,-18 C26,-2 30,22 24,48 Z" fill="url(#umb-body)" stroke="${ringColor}" stroke-opacity="0.45" stroke-width="1.6"/>` +
    // Tall slender ears
    `<path d="M-16,-48 C-26,-84 -30,-108 -22,-116 C-12,-102 -6,-74 -4,-50 Z" fill="url(#umb-body)" stroke="${ringColor}" stroke-opacity="0.55" stroke-width="1.6"/>` +
    `<path d="M8,-50 C18,-84 30,-106 38,-110 C34,-92 22,-66 14,-46 Z" fill="url(#umb-body)" stroke="${ringColor}" stroke-opacity="0.55" stroke-width="1.6"/>` +
    `<line class="pk-ring" x1="-22" y1="-84" x2="-11" y2="-80" stroke="${ringColor}" stroke-width="3.2" stroke-linecap="round"/>` +
    `<line class="pk-ring" x1="17" y1="-82" x2="28" y2="-77" stroke="${ringColor}" stroke-width="3.2" stroke-linecap="round"/>` +
    // Head + forehead golden ring
    `<ellipse cx="-2" cy="-34" rx="25" ry="22" fill="url(#umb-body)" stroke="${ringColor}" stroke-opacity="0.55" stroke-width="1.8"/>` +
    `<circle class="pk-ring" cx="-3" cy="-42" r="7" fill="none" stroke="${ringColor}" stroke-width="2.6"/>` +
    // Crimson anime feline eyes
    `<ellipse cx="-13" cy="-32" rx="4.2" ry="2.8" fill="${eyeColor}"/>` +
    `<ellipse cx="7" cy="-32" rx="4.2" ry="2.8" fill="${eyeColor}"/>` +
    `<circle cx="-14" cy="-33" r="1.1" fill="#ffffff"/>` +
    `<circle cx="6" cy="-33" r="1.1" fill="#ffffff"/>`

  return {
    defs,
    css,
    animated: still ? [] : ['.pk-ring', '.pk-tail'],
    still: '.pk-ring{opacity:0.85}',
    svg,
  }
}

function drawGengar(ctx: SceneContext): Part {
  const p = ctx.palette
  const still = ctx.speedScale === 0
  const eyeColor = ctx.mode === 'waiting' ? p.waitHot : '#f43f5e'
  const auraColor = ctx.mode === 'waiting' ? p.waitMain : ctx.mode === 'error' ? p.errMain : p.beamB

  const defs =
    `<linearGradient id="gen-body" x1="0%" y1="0%" x2="100%" y2="100%">` +
    `<stop offset="0" stop-color="#3b1d63"/>` +
    `<stop offset="1" stop-color="#170a2e"/>` +
    `</linearGradient>` +
    `<radialGradient id="gen-aura" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="${auraColor}" stop-opacity="0.38"/>` +
    `<stop offset="1" stop-color="${auraColor}" stop-opacity="0"/>` +
    `</radialGradient>`

  const css = still
    ? ''
    : `@keyframes gen-hover{0%{transform:translate(0px,0px)}50%{transform:translate(0px,-11px)}100%{transform:translate(0px,0px)}}` +
      `@keyframes gen-eyes{0%{opacity:0.7}50%{opacity:1}100%{opacity:0.7}}` +
      `.pk-hover{animation:gen-hover ${dur(ctx.mode === 'working' ? 4.4 : 2.1, ctx.speedScale)} ease-in-out infinite}` +
      `.pk-eyes{animation:gen-eyes ${dur(ctx.mode === 'working' ? 2.8 : 1.0, ctx.speedScale)} ease-in-out infinite}`

  const svg =
    `<g class="pk-hover">` +
    `<circle cx="0" cy="-14" r="78" fill="url(#gen-aura)"/>` +
    // Iconic rounded-spiky Gengar phantom silhouette
    `<path d="M-46,-22 L-58,-68 L-26,-48 L-10,-64 L0,-50 L12,-66 L26,-48 L58,-68 L46,-22 ` +
    `C54,10 42,38 22,44 L8,34 L-8,34 L-22,44 C-42,38 -54,10 -46,-22 Z" ` +
    `fill="url(#gen-body)" stroke="${auraColor}" stroke-opacity="0.65" stroke-width="2" stroke-linejoin="round"/>` +
    // Slanted glowing anime eyes
    `<g class="pk-eyes">` +
    `<path d="M-28,-22 L-8,-12 C-12,-4 -24,-6 -28,-22 Z" fill="${eyeColor}"/>` +
    `<path d="M28,-22 L8,-12 C12,-4 24,-6 28,-22 Z" fill="${eyeColor}"/>` +
    `<circle cx="-18" cy="-13" r="1.8" fill="#ffffff"/>` +
    `<circle cx="18" cy="-13" r="1.8" fill="#ffffff"/>` +
    `</g>` +
    // Iconic mischievous crescent grin
    `<path d="M-30,6 Q0,24 30,6 Q18,22 0,22 Q-18,22 -30,6 Z" fill="#f8fafc" opacity="0.92"/>` +
    `<line x1="-14" y1="12" x2="-14" y2="20" stroke="#1e1b4b" stroke-width="1.6"/>` +
    `<line x1="0" y1="14" x2="0" y2="22" stroke="#1e1b4b" stroke-width="1.6"/>` +
    `<line x1="14" y1="12" x2="14" y2="20" stroke="#1e1b4b" stroke-width="1.6"/>` +
    `</g>`

  return {
    defs,
    css,
    animated: still ? [] : ['.pk-hover', '.pk-eyes'],
    still: '.pk-eyes{opacity:0.9}',
    svg,
  }
}

function drawEevee(ctx: SceneContext): Part {
  const p = ctx.palette
  const still = ctx.speedScale === 0
  const body = bodyColors(ctx)
  const rim = ctx.mode === 'waiting' ? p.waitMain : ctx.mode === 'error' ? p.errMain : p.beamA
  const fluff = p.mode === 'light' ? '#fff7ed' : '#fef3c7'

  const defs =
    `<linearGradient id="eev-body" x1="0%" y1="0%" x2="100%" y2="100%">` +
    `<stop offset="0" stop-color="${p.mode === 'light' ? '#8c5a3c' : '#2a1f33'}"/>` +
    `<stop offset="1" stop-color="${body.bot}"/>` +
    `</linearGradient>`

  const css = still
    ? ''
    : `@keyframes eev-ear{0%{transform:rotate(0deg)}76%{transform:rotate(0deg)}82%{transform:rotate(9deg)}90%{transform:rotate(-2deg)}100%{transform:rotate(0deg)}}` +
      `@keyframes eev-tail{0%{transform:rotate(-4deg)}50%{transform:rotate(5deg)}100%{transform:rotate(-4deg)}}` +
      `.pk-ear{animation:eev-ear ${dur(ctx.mode === 'working' ? 5.8 : 2.6, ctx.speedScale)} ease-in-out infinite}` +
      `.pk-tail{animation:eev-tail ${dur(ctx.mode === 'working' ? 4.2 : 1.9, ctx.speedScale)} ease-in-out infinite}`

  const svg =
    // Bushy Eevee tail
    `<g transform="translate(22 20)"><g class="pk-tail">` +
    `<path d="M0,12 C24,-8 58,-26 68,-52 C52,-54 34,-42 26,-34 C14,-24 4,-6 0,12 Z" fill="url(#eev-body)" stroke="${rim}" stroke-opacity="0.6" stroke-width="1.8"/>` +
    `<path d="M44,-34 C54,-42 62,-48 68,-52 C60,-40 50,-32 42,-28 Z" fill="${fluff}" opacity="0.85"/>` +
    `</g></g>` +
    // Seated body + fluffy cream mane collar
    `<path d="M-26,48 C-30,18 -20,-6 -6,-14 L14,-14 C26,-2 30,20 24,48 Z" fill="url(#eev-body)" stroke="${rim}" stroke-opacity="0.55" stroke-width="1.6"/>` +
    `<path d="M-24,-8 Q-12,8 0,2 Q12,10 24,-6 Q14,-22 0,-18 Q-14,-22 -24,-8 Z" fill="${fluff}" opacity="0.82"/>` +
    // Big cute bunny-fox ears
    `<path d="M-16,-44 C-34,-74 -40,-98 -30,-106 C-16,-96 -6,-72 -4,-48 Z" fill="url(#eev-body)" stroke="${rim}" stroke-opacity="0.6" stroke-width="1.8"/>` +
    `<g transform="translate(10 -46)"><g class="pk-ear">` +
    `<path d="M-2,0 C12,-28 28,-46 42,-48 C38,-30 24,-10 4,6 Z" fill="url(#eev-body)" stroke="${rim}" stroke-opacity="0.6" stroke-width="1.8"/>` +
    `</g></g>` +
    `<ellipse cx="-2" cy="-32" rx="25" ry="22" fill="url(#eev-body)" stroke="${rim}" stroke-opacity="0.6" stroke-width="1.8"/>` +
    `<circle cx="-12" cy="-34" r="3.6" fill="${body.darkTip}"/>` +
    `<circle cx="-13.2" cy="-35.2" r="1.5" fill="#ffffff"/>` +
    `<circle cx="7" cy="-34" r="3.3" fill="${body.darkTip}"/>` +
    `<circle cx="5.8" cy="-35.2" r="1.4" fill="#ffffff"/>`

  return {
    defs,
    css,
    animated: still ? [] : ['.pk-ear', '.pk-tail'],
    still: '',
    svg,
  }
}

export function companion(ctx: SceneContext, style: CompanionStyle = 'pikachu'): Part {
  switch (style) {
    case 'none':
      return EMPTY_PART
    case 'umbreon':
      return drawUmbreon(ctx)
    case 'gengar':
      return drawGengar(ctx)
    case 'eevee':
      return drawEevee(ctx)
    case 'pikachu':
    default:
      return drawPikachu(ctx)
  }
}

// Backward-compatible export
export function pikachu(live: boolean): Part {
  return drawPikachu({
    mode: live ? 'working' : 'waiting',
    palette: {
      mode: 'dark',
      skyCenter: '#13244a',
      skyMid: '#0a1126',
      skyEdge: '#050814',
      skyWaitCenter: '#241c38',
      skyErrCenter: '#2d1020',
      beamA: '#38bdf8',
      beamB: '#a855f7',
      beamC: '#ef4444',
      beamD: '#facc15',
      beamBright: '#67e8f9',
      waitMain: '#facc15',
      waitHot: '#fef08a',
      waitSub: '#f59e0b',
      errMain: '#f43f5e',
      errHot: '#fda4af',
      hillFarTop: '#141e3c',
      hillFarBot: '#070b17',
      hillNearTop: '#101830',
      hillNearBot: '#050812',
      starColors: ['#e0f2fe', '#ffffff', '#38bdf8', '#fef08a', '#ddd6fe'],
      moteColors: ['#67e8f9', '#a855f7', '#34d399', '#fef08a'],
      inkDark: '#0b1120',
      glassTint: '#080c18',
    },
    speedScale: 1,
  })
}
