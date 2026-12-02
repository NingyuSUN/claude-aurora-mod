// Refined anime companion silhouettes perched gracefully on the lower-right hillside crest:
// Pikachu (sculpted seated profile + faceted lightning tail & electric sparks),
// Umbreon (sleek fox-cat silhouette + glowing champagne-gold lunar rings),
// Gengar (spiky shadow-mist silhouette + hypnotic crescent grin),
// Eevee (expressive anime silhouette + flowing pastel silk ribbons), or None.

import type { CompanionStyle } from '../../types'
import { AMBER, CRIMSON, dur, EMPTY_PART, GOLD, GOLD_HOT, type Part, type SceneContext } from './layout.js'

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

  // Sculpted anime 3/4 seated Pikachu profile looking gracefully up-left toward the sky & energy core
  const svg =
    `<circle class="pk-tail" cx="62" cy="-28" r="64" fill="url(#pika-tail-halo)"/>` +
    // Faceted anime lightning-bolt tail + subtle electric arc
    `<g class="pk-tail">` +
    `<path d="M16,24 L36,10 L28,0 L56,-20 L45,-34 L88,-72 L78,-30 L98,-24 L56,2 L64,14 L22,36 Z" fill="url(#pika-tail-grad)" stroke="${tailStroke}" stroke-width="2" stroke-linejoin="round"/>` +
    `<path d="M62,-44 L72,-54 L68,-44 L78,-52" fill="none" stroke="${GOLD_HOT}" stroke-width="1.3" stroke-linecap="round" opacity="0.8"/>` +
    `</g>` +
    // Left upright tapered ear with crisp dark tip
    `<path d="M-20,-48 C-30,-74 -36,-98 -28,-112 C-17,-100 -8,-78 -5,-52 Z" fill="url(#pika-body)" stroke="${rim}" stroke-opacity="0.58" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<path d="M-25,-84 C-30,-96 -32,-106 -28,-112 C-21,-105 -15,-93 -12,-81 Z" fill="${body.darkTip}"/>` +
    // Right swept anime ear with subtle twitch
    `<g transform="translate(8 -52)"><g class="pk-ear">` +
    `<path d="M-2,2 C10,-22 28,-40 44,-42 C38,-25 22,-8 5,8 Z" fill="url(#pika-body)" stroke="${rim}" stroke-opacity="0.58" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<path d="M21,-24 C30,-34 38,-40 44,-42 C41,-32 34,-21 26,-14 Z" fill="${body.darkTip}"/>` +
    `</g></g>` +
    // Fluid unified head + arched seated body + tucked front paws silhouette (no blocky join!)
    `<path d="M-26,48 C-34,36 -34,14 -24,-6 C-31,-14 -33,-26 -29,-38 C-25,-51 -13,-58 0,-57 C14,-56 24,-47 26,-34 C28,-22 23,-12 18,-6 C29,8 34,28 24,48 C16,51 6,50 -2,49 C-10,50 -20,51 -26,48 Z" fill="url(#pika-body)" stroke="${rim}" stroke-opacity="0.58" stroke-width="1.7" stroke-linejoin="round"/>` +
    // Soft moonlight specular rim highlight along brow & shoulder
    `<path d="M-24,-34 C-22,-47 -12,-54 0,-54" fill="none" stroke="${rim}" stroke-opacity="0.82" stroke-width="1.6" stroke-linecap="round"/>` +
    // Subtle anime eyes looking up-left
    `<circle cx="-14" cy="-35" r="3.4" fill="${body.darkTip}"/>` +
    `<circle cx="-15.2" cy="-36.3" r="1.35" fill="#ffffff" opacity="0.92"/>` +
    `<circle cx="4" cy="-35" r="3.1" fill="${body.darkTip}"/>` +
    `<circle cx="2.9" cy="-36.2" r="1.2" fill="#ffffff" opacity="0.88"/>` +
    // Rosy glowing electric cheeks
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

  // Elegant, poised seated Umbreon fox-cat silhouette with high-arched glowing tail & lunar rings
  const svg =
    `<circle class="umb-ring" cx="0" cy="-16" r="88" fill="url(#umb-aura)"/>` +
    // Graceful high-arched tail with luminous gold band
    `<g transform="translate(24 22)"><g class="umb-tail">` +
    `<path d="M0,14 C28,4 44,-22 46,-54 C48,-72 36,-80 28,-66 C22,-54 22,-28 8,-8 L-4,8 Z" fill="url(#umb-body)" stroke="${ring}" stroke-opacity="0.5" stroke-width="1.5"/>` +
    `<path d="M29,-48 C34,-50 40,-48 44,-43" fill="none" class="umb-ring" stroke="${ring}" stroke-width="3.4" stroke-linecap="round"/>` +
    `</g></g>` +
    // Sleek long swept-back ears with luminous bands
    `<path d="M-16,-54 C-28,-86 -32,-112 -22,-124 C-10,-110 -4,-84 -3,-58 Z" fill="url(#umb-body)" stroke="${ring}" stroke-opacity="0.48" stroke-width="1.5"/>` +
    `<path d="M-23,-96 L-11,-91" class="umb-ring" stroke="${ring}" stroke-width="3.2" stroke-linecap="round"/>` +
    `<path d="M6,-56 C20,-84 36,-104 46,-106 C42,-88 28,-66 13,-48 Z" fill="url(#umb-body)" stroke="${ring}" stroke-opacity="0.48" stroke-width="1.5"/>` +
    `<path d="M24,-84 L36,-79" class="umb-ring" stroke="${ring}" stroke-width="3.2" stroke-linecap="round"/>` +
    // Slender feline seated neck, chest, haunch & paws
    `<path d="M-24,48 C-28,28 -22,6 -16,-14 C-24,-22 -27,-34 -23,-46 C-18,-58 -6,-62 7,-58 C18,-54 22,-42 18,-30 C16,-22 14,-16 16,-8 C28,8 32,28 24,48 Z" fill="url(#umb-body)" stroke="${ring}" stroke-opacity="0.48" stroke-width="1.6" stroke-linejoin="round"/>` +
    // Signature glowing forehead & flank lunar rings
    `<circle class="umb-ring" cx="-6" cy="-46" r="5.5" fill="none" stroke="${ring}" stroke-width="2.4"/>` +
    `<ellipse class="umb-ring" cx="12" cy="18" rx="9" ry="12" fill="none" stroke="${ring}" stroke-width="2.2" opacity="0.88"/>` +
    // Piercing anime crescent eye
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

  // Expressive floating shadow-phantom silhouette emerging from violet mist
  const svg =
    `<g class="gen-body">` +
    `<circle cx="0" cy="-16" r="88" fill="url(#gen-mist)"/>` +
    // Iconic spiked ears + crown spikes + rounded shadow torso with tapered wisps
    `<path d="M-44,-22 L-56,-76 L-24,-54 L-12,-68 L0,-54 L12,-68 L24,-54 L56,-76 L44,-22 C54,4 48,30 32,42 C22,36 16,44 0,44 C-16,44 -22,36 -32,42 C-48,30 -54,4 -44,-22 Z" fill="url(#gen-body)" stroke="${aura}" stroke-opacity="0.62" stroke-width="1.8" stroke-linejoin="round"/>` +
    // Hypnotic slanted glowing eyes
    `<path class="gen-eye" d="M-30,-22 L-8,-12 Q-20,-2 -30,-22 Z" fill="${eyeColor}"/>` +
    `<path class="gen-eye" d="M30,-22 L8,-12 Q20,-2 30,-22 Z" fill="${eyeColor}"/>` +
    `<circle cx="-17" cy="-13" r="2" fill="#090412"/>` +
    `<circle cx="17" cy="-13" r="2" fill="#090412"/>` +
    // Signature mischievous crescent grin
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

  // Graceful seated Eevee/Sylveon anime silhouette with sweeping pastel silk ribbons
  const svg =
    // Flowing Sylveon-inspired silk ribbons drifting softly in the breeze
    `<g class="eev-rib">` +
    `<path d="M-24,-18 C-62,-32 -84,-10 -114,-24 C-92,-4 -66,-18 -26,-8 Z" fill="url(#eev-ribbon)"/>` +
    `<path d="M18,-22 C54,-46 82,-26 112,-46 C92,-16 58,-30 22,-12 Z" fill="url(#eev-ribbon)"/>` +
    `</g>` +
    // Sweeping fluffy anime tail
    `<path d="M18,34 C46,24 68,-2 74,-34 C56,-26 38,-10 24,10 L14,24 Z" fill="url(#eev-body)" stroke="${rim}" stroke-opacity="0.52" stroke-width="1.5"/>` +
    `<path d="M52,-18 C62,-24 70,-30 74,-34 C68,-20 60,-8 52,-2 Z" fill="${maneColor}" opacity="0.88"/>` +
    // Expressive long anime ears
    `<path d="M-16,-48 C-30,-78 -36,-102 -26,-114 C-14,-100 -6,-76 -4,-50 Z" fill="url(#eev-body)" stroke="${rim}" stroke-opacity="0.55" stroke-width="1.5"/>` +
    `<g transform="translate(8 -50)"><g class="eev-ear">` +
    `<path d="M-2,2 C14,-24 32,-42 46,-46 C42,-28 24,-6 6,8 Z" fill="url(#eev-body)" stroke="${rim}" stroke-opacity="0.55" stroke-width="1.5"/>` +
    `</g></g>` +
    // Fluid seated silhouette (head + slender torso + haunch)
    `<path d="M-22,48 C-28,30 -24,6 -16,-14 C-24,-22 -26,-34 -22,-44 C-16,-56 -4,-60 8,-56 C20,-52 24,-40 20,-28 C18,-20 15,-14 18,-6 C28,10 30,30 22,48 Z" fill="url(#eev-body)" stroke="${rim}" stroke-opacity="0.55" stroke-width="1.6" stroke-linejoin="round"/>` +
    // Sculpted layered fluffy neck ruff
    `<path d="M-24,-10 C-14,-20 -4,-12 0,-18 C6,-12 16,-18 24,-8 C18,4 8,0 0,8 C-8,0 -18,4 -24,-10 Z" fill="${maneColor}" opacity="0.92"/>` +
    // Soft anime eyes with sparkle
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

export function companion(ctx: SceneContext, style: CompanionStyle): Part {
  switch (style) {
    case 'none':
      return EMPTY_PART
    case 'umbreon':
      return drawUmbreon(ctx)
    case 'gengar':
      return drawGengar(ctx)
    case 'eevee':
      return drawEevee(ctx)
    default:
      return drawPikachu(ctx)
  }
}
