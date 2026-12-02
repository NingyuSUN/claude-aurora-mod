// Builds the self-contained interactive Visual Theme Studio (preview.html) with zero external deps.
// Runs directly under `node scripts/build-preview.mjs`.

import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const presetsTs = readFileSync(resolve(root, 'mods/pokemon-aurora/hooks/presets.ts'), 'utf8')

// Extract the BUILTIN_PRESETS array literal directly from hooks/presets.ts so the browser Studio
// stays 100% in sync with the mod's WCAG-verified presets (single source of truth).
const startMarker = 'export const BUILTIN_PRESETS: readonly ThemePreset[] = '
const endMarker = ' as const'
const sIdx = presetsTs.indexOf(startMarker)
if (sIdx < 0) throw new Error('Could not locate BUILTIN_PRESETS in hooks/presets.ts')
const arrStart = sIdx + startMarker.length
const eIdx = presetsTs.indexOf(endMarker, arrStart)
if (eIdx < 0) throw new Error('Could not locate end of BUILTIN_PRESETS in hooks/presets.ts')
const presetsExpr = presetsTs.slice(arrStart, eIdx)
// Validate that the extracted expression evaluates cleanly to an array of 6 presets.
const presetsData = new Function(`return (${presetsExpr})`)()
if (!Array.isArray(presetsData) || presetsData.length === 0) {
  throw new Error('Failed to parse BUILTIN_PRESETS from hooks/presets.ts')
}

const studioScript = `
const PRESETS = ${JSON.stringify(presetsData)};
const PRESET_MAP = new Map(PRESETS.map(p => [p.id, p]));

const WIDTH = 1600, HEIGHT = 1000;
const BALL = { x: 1185, y: 455 }, PIKA = { x: 1385, y: 805 };

function seeded(seed) {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { next, pick: (a, b) => a + next() * (b - a) };
}

function polar(r, deg) {
  const rad = (deg * Math.PI) / 180;
  return (r * Math.cos(rad)).toFixed(1) + ',' + (r * Math.sin(rad)).toFixed(1);
}

function fourPointStar(rO, rI) {
  const pts = [];
  for (let i = 0; i < 8; i++) pts.push(polar(i % 2 === 0 ? rO : rI, i * 45 - 90));
  return 'M' + pts[0] + ' L' + pts.slice(1).join(' L') + ' Z';
}

function speedScaleOf(speed) {
  return speed === 'calm' ? 1.65 : speed === 'hyper' ? 0.6 : speed === 'still' ? 0 : 1.0;
}

function dur(base, scale) {
  return Math.max(0.35, base * (scale > 0 ? scale : 1)).toFixed(2) + 's';
}

function ticks(r, count, len, w, color, op) {
  const gap = (2 * Math.PI * r) / count - w;
  return '<circle r="' + r + '" fill="none" stroke="' + color + '" stroke-opacity="' + op + '" stroke-width="' + len + '" stroke-dasharray="' + w + ' ' + gap.toFixed(2) + '"/>';
}

const STAR_SPEC = (() => {
  const r = seeded(251);
  const out = [];
  for (let i = 0; i < 34; i++) {
    const big = i < 9;
    out.push({
      x: Math.round(r.pick(40, 1560)),
      y: Math.round(r.pick(30, big ? 520 : 620)),
      s: big ? Number(r.pick(4.5, 8.5).toFixed(1)) : Number(r.pick(1.1, 2.3).toFixed(1)),
      big,
      dur: Number(r.pick(3.2, 6.8).toFixed(2)),
      delay: Number(r.pick(0, 4.5).toFixed(2)),
      colorIdx: Math.floor(r.next() * 5),
    });
  }
  return out;
})();

const METEORS = [
  { x: 1380, y: 70, len: 170, dur: 6.2, delay: 0.4 },
  { x: 1120, y: 40, len: 140, dur: 7.8, delay: 2.3 },
  { x: 1520, y: 210, len: 190, dur: 5.6, delay: 4.1 },
  { x: 890, y: 95, len: 130, dur: 8.4, delay: 1.5 },
];

function renderSky(ctx, atmosphere) {
  const p = ctx.palette, still = ctx.speedScale === 0;
  const isWaiting = ctx.mode === 'waiting', isError = ctx.mode === 'error', isLight = p.mode === 'light';
  const c1 = isWaiting ? p.waitHot : isError ? p.errHot : p.beamA;
  const c2 = isWaiting ? p.waitSub : isError ? p.errMain : p.beamB;
  const c3 = isWaiting ? p.waitMain : isError ? p.errHot : p.beamD;
  const defs =
    '<linearGradient id="aur1" x1="0%" y1="0%" x2="100%" y2="25%">' +
    '<stop offset="0" stop-color="' + c1 + '" stop-opacity="0"/>' +
    '<stop offset="0.32" stop-color="' + c1 + '" stop-opacity="' + (isLight ? 0.26 : 0.34) + '"/>' +
    '<stop offset="0.65" stop-color="' + c2 + '" stop-opacity="' + (isLight ? 0.22 : 0.28) + '"/>' +
    '<stop offset="1" stop-color="' + c3 + '" stop-opacity="0"/>' +
    '</linearGradient>' +
    '<linearGradient id="aur2" x1="0%" y1="15%" x2="100%" y2="0%">' +
    '<stop offset="0" stop-color="' + c3 + '" stop-opacity="0"/>' +
    '<stop offset="0.4" stop-color="' + c3 + '" stop-opacity="' + (isLight ? 0.2 : 0.24) + '"/>' +
    '<stop offset="0.72" stop-color="' + c1 + '" stop-opacity="' + (isLight ? 0.22 : 0.26) + '"/>' +
    '<stop offset="1" stop-color="' + c2 + '" stop-opacity="0"/>' +
    '</linearGradient>' +
    '<linearGradient id="hill-far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.hillFarTop + '"/><stop offset="1" stop-color="' + p.hillFarBot + '"/></linearGradient>' +
    '<linearGradient id="hill-near" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.hillNearTop + '"/><stop offset="1" stop-color="' + p.hillNearBot + '"/></linearGradient>' +
    '<linearGradient id="hill-rim" x1="0%" y1="0%" x2="100%" y2="0%">' +
    '<stop offset="0" stop-color="' + c1 + '" stop-opacity="0"/><stop offset="0.55" stop-color="' + c1 + '" stop-opacity="0.45"/>' +
    '<stop offset="0.85" stop-color="' + (isWaiting ? p.waitHot : p.beamD) + '" stop-opacity="0.65"/><stop offset="1" stop-color="' + c2 + '" stop-opacity="0.2"/></linearGradient>' +
    '<linearGradient id="meteor-grad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0" stop-color="' + c1 + '" stop-opacity="0"/><stop offset="0.7" stop-color="' + c1 + '" stop-opacity="0.75"/><stop offset="1" stop-color="#ffffff" stop-opacity="1"/></linearGradient>';

  const stars = atmosphere === 'calm' ? STAR_SPEC.slice(0, 14) : STAR_SPEC;
  const starsSvg = stars.map((s, i) => {
    const col = p.starColors[s.colorIdx % p.starColors.length];
    return s.big
      ? '<g transform="translate(' + s.x + ' ' + s.y + ')"><path class="star st' + i + '" d="' + fourPointStar(s.s, s.s * 0.28) + '" fill="' + col + '"/></g>'
      : '<circle class="star st' + i + '" cx="' + s.x + '" cy="' + s.y + '" r="' + s.s + '" fill="' + col + '"/>';
  }).join('');

  const hills =
    '<path d="M520,1000 Q760,845 1030,875 T1600,775 L1600,1000 Z" fill="url(#hill-far)" opacity="0.85"/>' +
    '<path d="M840,1000 Q1060,875 1275,850 T1600,815 L1600,1000 Z" fill="url(#hill-near)"/>' +
    '<path d="M840,1000 Q1060,875 1275,850 T1600,815" fill="none" stroke="url(#hill-rim)" stroke-width="2"/>';

  let extraSvg = '', extraCss = '';
  if (atmosphere === 'aurora') {
    if (!still) {
      extraCss +=
        '@keyframes aur-drift-a{0%{transform:translate(0px,0px);opacity:0.65}50%{transform:translate(-48px,14px);opacity:1}100%{transform:translate(0px,0px);opacity:0.65}}' +
        '@keyframes aur-drift-b{0%{transform:translate(0px,0px);opacity:0.5}50%{transform:translate(42px,-12px);opacity:0.92}100%{transform:translate(0px,0px);opacity:0.5}}' +
        '.aur-a{animation:aur-drift-a ' + dur(isWaiting ? 9 : 16, ctx.speedScale) + ' ease-in-out infinite}' +
        '.aur-b{animation:aur-drift-b ' + dur(isWaiting ? 11 : 21, ctx.speedScale) + ' ease-in-out infinite}';
    }
    extraSvg =
      '<g class="aur-a"><path d="M520,210 Q780,75 1060,155 T1580,95 L1580,255 Q1280,315 1010,245 T520,310 Z" fill="url(#aur1)"/>' +
      '<path d="M540,218 Q790,95 1060,170 T1560,118" fill="none" stroke="' + c1 + '" stroke-opacity="0.38" stroke-width="2.2"/></g>' +
      '<g class="aur-b"><path d="M680,320 Q960,185 1240,260 T1590,205 L1590,340 Q1290,395 1010,335 T680,400 Z" fill="url(#aur2)"/>' +
      '<path d="M710,328 Q970,210 1240,275 T1570,226" fill="none" stroke="' + c3 + '" stroke-opacity="0.3" stroke-width="1.6"/></g>';
  } else if (atmosphere === 'starfall') {
    if (!still) {
      extraCss += '@keyframes meteor-fall{0%{transform:translate(0px,0px);opacity:0}8%{opacity:0.95}35%{transform:translate(-340px,195px);opacity:0}100%{transform:translate(-340px,195px);opacity:0}}' +
        METEORS.map((m, idx) => '.met' + idx + '{animation:meteor-fall ' + dur(m.dur, ctx.speedScale) + ' ease-out ' + dur(m.delay, ctx.speedScale) + ' infinite}').join('');
    }
    extraSvg = METEORS.map((m, idx) =>
      '<g transform="translate(' + m.x + ' ' + m.y + ') rotate(150)"><g class="meteor met' + idx + '">' +
      '<rect x="0" y="-1.5" width="' + m.len + '" height="3" rx="1.5" fill="url(#meteor-grad)"/>' +
      '<circle cx="' + m.len + '" cy="0" r="3" fill="#ffffff"/></g></g>'
    ).join('');
  } else if (atmosphere === 'cybergrid') {
    if (!still) {
      extraCss += '@keyframes grid-pulse{0%{opacity:0.35}50%{opacity:0.75}100%{opacity:0.35}}.cg-glow{animation:grid-pulse ' + dur(isWaiting ? 2.4 : 5.2, ctx.speedScale) + ' ease-in-out infinite}';
    }
    const hLines = [760, 795, 838, 890, 952].map(y => '<line x1="480" y1="' + y + '" x2="1580" y2="' + y + '" stroke="' + c1 + '" stroke-opacity="0.22" stroke-width="1.2"/>').join('');
    const vLines = [560, 720, 880, 1040, 1200, 1360, 1520].map(x => '<line x1="' + Math.round(1040 + (x - 1040) * 0.45) + '" y1="740" x2="' + x + '" y2="990" stroke="' + c2 + '" stroke-opacity="0.2" stroke-width="1.2"/>').join('');
    extraSvg = '<g class="cg-glow"><circle cx="1410" cy="180" r="68" fill="' + c1 + '" opacity="0.16"/><circle cx="1410" cy="180" r="46" fill="none" stroke="' + c1 + '" stroke-opacity="0.55" stroke-width="2"/>' + hLines + vLines + '</g>';
  }

  const starCss = still ? '' : '@keyframes star-twk{0%{opacity:0.25}50%{opacity:0.95}100%{opacity:0.25}}' +
    stars.map((s, i) => '.st' + i + '{animation:star-twk ' + dur(s.dur, ctx.speedScale) + ' ease-in-out ' + s.delay + 's infinite}').join('');

  return { defs, css: extraCss + starCss, svg: extraSvg + '<g>' + starsSvg + '</g>' + hills };
}

function renderBeams(ctx, style) {
  if (style === 'off') return { defs: '', css: '', svg: '' };
  const p = ctx.palette, still = ctx.speedScale === 0;
  let stopsH, stopsV, halo1, halo2, track;
  if (ctx.mode === 'waiting') {
    stopsH = '<stop offset="0" stop-color="' + p.waitSub + '" stop-opacity="0"/><stop offset="0.25" stop-color="' + p.waitSub + '" stop-opacity="0.9"/><stop offset="0.52" stop-color="' + p.waitHot + '" stop-opacity="1"/><stop offset="0.78" stop-color="' + p.waitMain + '" stop-opacity="0.92"/><stop offset="1" stop-color="' + p.waitSub + '" stop-opacity="0"/>';
    stopsV = '<stop offset="0" stop-color="' + p.waitSub + '" stop-opacity="0"/><stop offset="0.3" stop-color="' + p.waitMain + '" stop-opacity="0.92"/><stop offset="0.55" stop-color="' + p.waitHot + '" stop-opacity="1"/><stop offset="0.8" stop-color="' + p.waitSub + '" stop-opacity="0.9"/><stop offset="1" stop-color="' + p.waitSub + '" stop-opacity="0"/>';
    halo1 = p.waitMain; halo2 = p.waitSub; track = p.waitMain;
  } else if (ctx.mode === 'error') {
    stopsH = '<stop offset="0" stop-color="' + p.errMain + '" stop-opacity="0"/><stop offset="0.25" stop-color="' + p.errMain + '" stop-opacity="0.95"/><stop offset="0.5" stop-color="' + p.errHot + '" stop-opacity="1"/><stop offset="0.75" stop-color="' + p.errMain + '" stop-opacity="0.95"/><stop offset="1" stop-color="' + p.errMain + '" stop-opacity="0"/>';
    stopsV = stopsH;
    halo1 = p.errMain; halo2 = p.errHot; track = p.errMain;
  } else {
    const b = ctx.mode === 'tool' ? 1 : 0.94;
    stopsH = '<stop offset="0" stop-color="' + p.beamA + '" stop-opacity="0"/><stop offset="0.18" stop-color="' + p.beamBright + '" stop-opacity="' + b + '"/><stop offset="0.45" stop-color="' + p.beamB + '" stop-opacity="' + b + '"/><stop offset="0.72" stop-color="' + p.beamC + '" stop-opacity="0.88"/><stop offset="0.88" stop-color="' + p.beamD + '" stop-opacity="' + b + '"/><stop offset="1" stop-color="' + p.beamD + '" stop-opacity="0"/>';
    stopsV = '<stop offset="0" stop-color="' + p.beamB + '" stop-opacity="0"/><stop offset="0.22" stop-color="' + p.beamD + '" stop-opacity="0.9"/><stop offset="0.55" stop-color="' + p.beamBright + '" stop-opacity="' + b + '"/><stop offset="0.82" stop-color="' + p.beamB + '" stop-opacity="0.9"/><stop offset="1" stop-color="' + p.beamC + '" stop-opacity="0"/>';
    halo1 = p.beamA; halo2 = p.beamB; track = ctx.mode === 'tool' ? p.beamBright : p.beamA;
  }
  const hb = ctx.mode === 'waiting' || ctx.mode === 'error' ? 0.44 : ctx.mode === 'tool' ? 0.42 : p.mode === 'light' ? 0.24 : 0.34;
  const defs =
    '<linearGradient id="beam-h" x1="0%" y1="0%" x2="100%" y2="0%">' + stopsH + '</linearGradient>' +
    '<linearGradient id="beam-v" x1="0%" y1="0%" x2="0%" y2="100%">' + stopsV + '</linearGradient>' +
    '<radialGradient id="corner-a" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="' + halo1 + '" stop-opacity="' + hb + '"/><stop offset="0.55" stop-color="' + halo2 + '" stop-opacity="' + (hb * 0.42).toFixed(2) + '"/><stop offset="1" stop-color="' + halo2 + '" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="corner-b" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="' + halo2 + '" stop-opacity="' + (hb * 0.9).toFixed(2) + '"/><stop offset="0.55" stop-color="' + halo1 + '" stop-opacity="' + (hb * 0.38).toFixed(2) + '"/><stop offset="1" stop-color="' + halo1 + '" stop-opacity="0"/></radialGradient>';

  const to = style === 'minimal' ? 0.16 : style === 'cyber' ? 0.32 : 0.22;
  const trackSvg =
    '<line x1="22" y1="7" x2="1578" y2="7" stroke="' + track + '" stroke-opacity="' + to + '" stroke-width="1.5"/>' +
    '<line x1="1593" y1="22" x2="1593" y2="978" stroke="' + track + '" stroke-opacity="' + to + '" stroke-width="1.5"/>' +
    '<line x1="22" y1="993" x2="1578" y2="993" stroke="' + track + '" stroke-opacity="' + to + '" stroke-width="1.5"/>' +
    '<line x1="7" y1="22" x2="7" y2="978" stroke="' + track + '" stroke-opacity="' + to + '" stroke-width="1.5"/>';

  if (style === 'minimal') {
    const css = still ? '' :
      '@keyframes composer-sweep{0%{transform:translate(-360px,0px);opacity:0}25%{opacity:0.65}75%{opacity:0.65}100%{transform:translate(1080px,0px);opacity:0}}' +
      '@keyframes corner-pulse{0%{opacity:0.32}50%{opacity:0.72}100%{opacity:0.32}}' +
      '.b-sweep{animation:composer-sweep ' + dur(ctx.mode === 'working' ? 6.8 : 3.8, ctx.speedScale) + ' ease-in-out infinite}' +
      '.b-corner{animation:corner-pulse ' + dur(ctx.mode === 'working' ? 6.2 : 2.6, ctx.speedScale) + ' ease-in-out infinite}';
    const svg = '<circle class="b-corner" cx="120" cy="80" r="190" fill="url(#corner-a)"/><circle class="b-corner" cx="1480" cy="910" r="210" fill="url(#corner-b)"/>' + trackSvg +
      '<g transform="translate(180 946)"><rect x="0" y="0" width="960" height="1.5" rx="0.75" fill="' + track + '" opacity="0.16"/><g class="b-sweep"><rect x="0" y="-4" width="320" height="9" rx="4.5" fill="url(#beam-h)" opacity="0.22"/><rect x="40" y="-1" width="240" height="2.6" rx="1.3" fill="url(#beam-h)"/></g></g>';
    return { defs, css, svg };
  }

  const baseCycle = ctx.mode === 'error' ? 2.8 : ctx.mode === 'waiting' ? 4.2 : ctx.mode === 'tool' ? 4.0 : style === 'cyber' ? 4.4 : 6.4;
  const cycleSec = Math.max(0.8, baseCycle * (ctx.speedScale > 0 ? ctx.speedScale : 1));
  const q1 = (cycleSec * 0.25).toFixed(2), q2 = (cycleSec * 0.5).toFixed(2), q3 = (cycleSec * 0.75).toFixed(2);
  const beamW = style === 'cyber' ? 380 : style === 'pulse' ? 620 : 520;
  const beamH = style === 'cyber' ? 280 : style === 'pulse' ? 440 : 380;
  const ct = style === 'cyber' ? 3.2 : style === 'pulse' ? 5.2 : 4.5;
  const at = style === 'cyber' ? 9 : style === 'pulse' ? 16 : 12;

  const sweepDur = dur(ctx.mode === 'working' ? (style === 'cyber' ? 3.8 : 5.2) : 3.2, ctx.speedScale);
  const css = still ? '' :
    '@keyframes flow-top{0%{transform:translate(-' + beamW + 'px,0px);opacity:0}12%{opacity:1}82%{opacity:1}100%{transform:translate(1640px,0px);opacity:0}}' +
    '@keyframes flow-right{0%{transform:translate(0px,-' + beamH + 'px);opacity:0}14%{opacity:1}82%{opacity:1}100%{transform:translate(0px,1040px);opacity:0}}' +
    '@keyframes flow-bottom{0%{transform:translate(1640px,0px);opacity:0}12%{opacity:1}82%{opacity:1}100%{transform:translate(-' + beamW + 'px,0px);opacity:0}}' +
    '@keyframes flow-left{0%{transform:translate(0px,1040px);opacity:0}14%{opacity:1}82%{opacity:1}100%{transform:translate(0px,-' + beamH + 'px);opacity:0}}' +
    '@keyframes composer-sweep{0%{transform:translate(-420px,0px);opacity:0}20%{opacity:' + (ctx.mode === 'working' ? 0.85 : 0.96) + '}80%{opacity:' + (ctx.mode === 'working' ? 0.85 : 0.96) + '}100%{transform:translate(1120px,0px);opacity:0}}' +
    '@keyframes corner-pulse{0%{opacity:0.45}50%{opacity:0.95}100%{opacity:0.45}}' +
    '.b-top{animation:flow-top ' + cycleSec.toFixed(2) + 's linear infinite}' +
    '.b-right{animation:flow-right ' + cycleSec.toFixed(2) + 's linear ' + (style === 'pulse' ? '0s' : q1 + 's') + ' infinite}' +
    '.b-bottom{animation:flow-bottom ' + cycleSec.toFixed(2) + 's linear ' + (style === 'pulse' ? '0s' : q2 + 's') + ' infinite}' +
    '.b-left{animation:flow-left ' + cycleSec.toFixed(2) + 's linear ' + (style === 'pulse' ? q2 + 's' : q3 + 's') + ' infinite}' +
    '.b-sweep{animation:composer-sweep ' + sweepDur + ' ease-in-out infinite}' +
    '.b-corner{animation:corner-pulse ' + dur(ctx.mode === 'working' ? 4.8 : 2.0, ctx.speedScale) + ' ease-in-out infinite}';

  const extra = style === 'cyber'
    ? '<g stroke="' + track + '" stroke-opacity="0.62" stroke-width="2.2" fill="none" stroke-linecap="square"><path d="M16,58 L16,16 L58,16"/><path d="M1542,16 L1584,16 L1584,58"/><path d="M1584,942 L1584,984 L1542,984"/><path d="M58,984 L16,984 L16,942"/></g>'
    : style === 'pulse'
      ? '<rect class="b-corner" x="2" y="280" width="8" height="440" rx="4" fill="url(#beam-v)" opacity="0.55"/><rect class="b-corner" x="1590" y="280" width="8" height="440" rx="4" fill="url(#beam-v)" opacity="0.55"/>'
      : '';

  const svg =
    '<circle class="b-corner" cx="110" cy="70" r="240" fill="url(#corner-a)"/><circle class="b-corner" cx="1490" cy="90" r="260" fill="url(#corner-b)"/><circle class="b-corner" cx="1480" cy="920" r="250" fill="url(#corner-a)"/><circle class="b-corner" cx="130" cy="920" r="230" fill="url(#corner-b)"/>' +
    trackSvg + extra +
    '<g class="b-top"><rect x="0" y="2" width="' + beamW + '" height="' + at + '" rx="' + (at / 2) + '" fill="url(#beam-h)" opacity="0.35"/><rect x="30" y="5" width="' + (beamW - 60) + '" height="' + ct + '" rx="' + (ct / 2) + '" fill="url(#beam-h)"/></g>' +
    '<g class="b-right"><rect x="' + (1598 - at) + '" y="0" width="' + at + '" height="' + beamH + '" rx="' + (at / 2) + '" fill="url(#beam-v)" opacity="0.35"/><rect x="' + (1595 - ct) + '" y="20" width="' + ct + '" height="' + (beamH - 40) + '" rx="' + (ct / 2) + '" fill="url(#beam-v)"/></g>' +
    '<g class="b-bottom"><rect x="0" y="' + (998 - at) + '" width="' + beamW + '" height="' + at + '" rx="' + (at / 2) + '" fill="url(#beam-h)" opacity="0.35"/><rect x="30" y="' + (995 - ct) + '" width="' + (beamW - 60) + '" height="' + ct + '" rx="' + (ct / 2) + '" fill="url(#beam-h)"/></g>' +
    '<g class="b-left"><rect x="2" y="0" width="' + at + '" height="' + beamH + '" rx="' + (at / 2) + '" fill="url(#beam-v)" opacity="0.35"/><rect x="5" y="20" width="' + ct + '" height="' + (beamH - 40) + '" rx="' + (ct / 2) + '" fill="url(#beam-v)"/></g>' +
    '<g transform="translate(180 946)"><rect x="0" y="0" width="960" height="2" rx="1" fill="' + track + '" opacity="0.16"/><g class="b-sweep"><rect x="0" y="-6" width="360" height="14" rx="7" fill="url(#beam-h)" opacity="0.28"/><rect x="35" y="-1.5" width="290" height="4" rx="2" fill="url(#beam-h)"/></g></g>';
  return { defs, css, svg };
}

function renderCore(ctx, style) {
  if (style === 'none') return { defs: '', css: '', svg: '' };
  const p = ctx.palette, still = ctx.speedScale === 0;
  const isWaiting = ctx.mode === 'waiting', isError = ctx.mode === 'error', isTool = ctx.mode === 'tool';
  const ringMain = isWaiting ? p.waitMain : isError ? p.errMain : p.beamA;
  const ringSub = isWaiting ? p.waitSub : isError ? p.errHot : p.beamB;
  const coreLight = isWaiting ? p.waitHot : isError ? p.errHot : p.beamBright;
  const coreMid = isWaiting ? p.waitSub : isError ? p.errMain : p.beamA;
  const tickColor = p.mode === 'light' ? p.inkDark : '#e0f2fe';

  let domeGrad, domeDetail = '';
  if (style === 'masterball') {
    domeGrad = '<linearGradient id="pb-top" x1="20%" y1="0%" x2="80%" y2="100%"><stop offset="0" stop-color="#a855f7"/><stop offset="0.48" stop-color="#7e22ce"/><stop offset="1" stop-color="#4c1d95"/></linearGradient>';
    domeDetail = '<ellipse cx="-44" cy="-42" rx="19" ry="15" transform="rotate(-24 -44 -42)" fill="#ec4899" opacity="0.92"/><ellipse cx="44" cy="-42" rx="19" ry="15" transform="rotate(24 44 -42)" fill="#ec4899" opacity="0.92"/><path d="M-21,-30 L-15,-56 L0,-38 L15,-56 L21,-30" fill="none" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.95"/>';
  } else if (style === 'greatball') {
    domeGrad = '<linearGradient id="pb-top" x1="20%" y1="0%" x2="80%" y2="100%"><stop offset="0" stop-color="#38bdf8"/><stop offset="0.48" stop-color="#2563eb"/><stop offset="1" stop-color="#1e3a8a"/></linearGradient>';
    domeDetail = '<path d="M-68,-38 L-34,-68 L-20,-54 L-54,-22 Z" fill="#ef4444" stroke="#991b1b" stroke-width="1.4"/><path d="M68,-38 L34,-68 L20,-54 L54,-22 Z" fill="#ef4444" stroke="#991b1b" stroke-width="1.4"/>';
  } else if (style === 'ultraball') {
    domeGrad = '<linearGradient id="pb-top" x1="20%" y1="0%" x2="80%" y2="100%"><stop offset="0" stop-color="#334155"/><stop offset="0.48" stop-color="#1e293b"/><stop offset="1" stop-color="#090d16"/></linearGradient>';
    domeDetail = '<path d="M-54,-8 L-54,-54 Q-44,-66 -32,-70 L-32,-8 Z" fill="#facc15" opacity="0.95"/><path d="M54,-8 L54,-54 Q44,-66 32,-70 L32,-8 Z" fill="#facc15" opacity="0.95"/><rect x="-34" y="-58" width="68" height="14" rx="4" fill="#facc15" opacity="0.95"/>';
  } else {
    domeGrad = '<linearGradient id="pb-top" x1="20%" y1="0%" x2="80%" y2="100%"><stop offset="0" stop-color="#ff6b6b"/><stop offset="0.42" stop-color="#ef4444"/><stop offset="1" stop-color="#b91c1c"/></linearGradient>';
  }

  const defs =
    '<radialGradient id="pb-aura" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="' + coreLight + '" stop-opacity="' + (isWaiting || isError ? 0.52 : isTool ? 0.48 : 0.36) + '"/><stop offset="0.45" stop-color="' + ringSub + '" stop-opacity="' + (isWaiting || isError ? 0.24 : 0.16) + '"/><stop offset="1" stop-color="' + ringSub + '" stop-opacity="0"/></radialGradient>' +
    domeGrad +
    '<linearGradient id="pb-bot" x1="25%" y1="0%" x2="75%" y2="100%"><stop offset="0" stop-color="#f8fafc"/><stop offset="0.6" stop-color="#cbd5e1"/><stop offset="1" stop-color="#7c8da6"/></linearGradient>' +
    '<radialGradient id="pb-btn" cx="42%" cy="38%" r="60%"><stop offset="0" stop-color="#ffffff"/><stop offset="0.45" stop-color="' + coreLight + '"/><stop offset="1" stop-color="' + coreMid + '"/></radialGradient>';

  const bodyAnim = isWaiting
    ? '.pb-body{animation:pb-wobble ' + dur(2.8, ctx.speedScale) + ' ease-in-out infinite}.pb-ping-a{animation:pb-ping ' + dur(2.4, ctx.speedScale) + ' ease-out infinite}.pb-ping-b{animation:pb-ping ' + dur(2.4, ctx.speedScale) + ' ease-out ' + dur(1.2, ctx.speedScale) + ' infinite}'
    : isError
      ? '.pb-body{animation:pb-shake ' + dur(1.4, ctx.speedScale) + ' ease-in-out infinite}.pb-err-a{animation:pb-ping ' + dur(1.6, ctx.speedScale) + ' ease-out infinite}.pb-err-b{animation:pb-ping ' + dur(1.6, ctx.speedScale) + ' ease-out ' + dur(0.8, ctx.speedScale) + ' infinite}'
      : '.pb-body{animation:pb-float ' + dur(isTool ? 2.6 : 5.2, ctx.speedScale) + ' ease-in-out infinite}';

  const css = still ? '' :
    '@keyframes pb-spin-cw{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}' +
    '@keyframes pb-spin-ccw{0%{transform:rotate(0deg)}100%{transform:rotate(-360deg)}}' +
    '@keyframes pb-breathe{0%{opacity:0.55}50%{opacity:1}100%{opacity:0.55}}' +
    '@keyframes pb-float{0%{transform:translate(0px,0px)}50%{transform:translate(0px,-8px)}100%{transform:translate(0px,0px)}}' +
    '@keyframes pb-wobble{0%{transform:rotate(0deg)}14%{transform:rotate(-13deg)}28%{transform:rotate(11deg)}42%{transform:rotate(-7deg)}56%{transform:rotate(4deg)}68%{transform:rotate(0deg)}100%{transform:rotate(0deg)}}' +
    '@keyframes pb-shake{0%{transform:translate(0px,0px)}12%{transform:translate(-7px,2px)}24%{transform:translate(7px,-2px)}36%{transform:translate(-5px,-1px)}48%{transform:translate(5px,1px)}60%{transform:translate(0px,0px)}100%{transform:translate(0px,0px)}}' +
    '@keyframes pb-ping{0%{transform:scale(0.65);opacity:0.9}100%{transform:scale(1.65);opacity:0}}' +
    '.pb-ring-a{animation:pb-spin-cw ' + dur(isWaiting ? 42 : isTool ? 12 : isError ? 18 : 26, ctx.speedScale) + ' linear infinite}' +
    '.pb-ring-b{animation:pb-spin-ccw ' + dur(isWaiting ? 30 : isTool ? 7.5 : isError ? 11 : 16, ctx.speedScale) + ' linear infinite}' +
    '.pb-ring-c{animation:pb-spin-cw ' + dur(isWaiting ? 20 : isTool ? 4.8 : isError ? 7 : 10, ctx.speedScale) + ' linear infinite}' +
    '.pb-aura{animation:pb-breathe ' + dur(isWaiting || isError ? 1.9 : isTool ? 1.6 : 3.8, ctx.speedScale) + ' ease-in-out infinite}' +
    '.pb-btn-glow{animation:pb-breathe ' + dur(isWaiting || isError ? 1.1 : isTool ? 0.9 : 2.4, ctx.speedScale) + ' ease-in-out infinite}' + bodyAnim;

  const rings =
    '<g class="pb-ring-a"><circle r="196" fill="none" stroke="' + ringMain + '" stroke-opacity="0.22" stroke-width="1.2" stroke-dasharray="72 18 10 18"/><circle r="184" fill="none" stroke="' + ringSub + '" stroke-opacity="0.58" stroke-width="3" stroke-dasharray="145 144 65 144" stroke-linecap="round"/>' + ticks(170, 60, 6, 1.4, tickColor, 0.35) + '</g>' +
    '<g class="pb-ring-b"><circle r="152" fill="none" stroke="' + ringMain + '" stroke-opacity="0.72" stroke-width="2.6" stroke-dasharray="110 81 36 81" stroke-linecap="round"/><circle r="142" fill="none" stroke="' + tickColor + '" stroke-opacity="0.28" stroke-width="1" stroke-dasharray="4 10"/></g>' +
    '<g class="pb-ring-c"><circle r="118" fill="none" stroke="' + coreLight + '" stroke-opacity="0.55" stroke-width="2" stroke-dasharray="58 65 24 65" stroke-linecap="round"/><circle cx="118" cy="0" r="4.5" fill="' + coreLight + '"/><circle cx="-118" cy="0" r="3.5" fill="' + ringSub + '"/></g>';

  const ping = isWaiting
    ? '<circle class="pb-ping-a" r="128" fill="none" stroke="' + p.waitHot + '" stroke-width="2.6"/><circle class="pb-ping-b" r="128" fill="none" stroke="' + p.waitSub + '" stroke-width="2"/>'
    : isError
      ? '<circle class="pb-err-a" r="124" fill="none" stroke="' + p.errHot + '" stroke-width="2.8" stroke-dasharray="18 12"/><circle class="pb-err-b" r="124" fill="none" stroke="' + p.errMain + '" stroke-width="2.2"/>'
      : '';

  const ball =
    '<g class="pb-body"><circle r="86" fill="none" stroke="' + coreLight + '" stroke-opacity="0.45" stroke-width="2.4"/>' +
    '<path d="M-84,0 A84,84 0 0,1 84,0 L-84,0 Z" fill="url(#pb-top)"/>' + domeDetail +
    '<path d="M-58,-34 A64,64 0 0,1 -6,-68 A56,56 0 0,0 -46,-26 Z" fill="#ffffff" opacity="0.42"/>' +
    '<ellipse cx="-44" cy="-42" rx="12" ry="6" transform="rotate(-38 -44 -42)" fill="#ffffff" opacity="0.55"/>' +
    '<path d="M-84,0 A84,84 0 0,0 84,0 L-84,0 Z" fill="url(#pb-bot)"/>' +
    '<path d="M-74,28 A78,78 0 0,0 74,28 A84,84 0 0,1 -74,28 Z" fill="#334155" opacity="0.32"/>' +
    '<circle r="84" fill="none" stroke="' + p.inkDark + '" stroke-width="4.5"/>' +
    '<rect x="-84" y="-8" width="168" height="16" fill="' + p.inkDark + '"/>' +
    '<line x1="-82" y1="-8" x2="82" y2="-8" stroke="#334155" stroke-width="1"/>' +
    '<circle r="27" fill="' + p.inkDark + '"/><circle r="21" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5"/>' +
    '<circle class="pb-btn-glow" r="14.5" fill="url(#pb-btn)"/><circle cx="-4" cy="-4" r="3.5" fill="#ffffff" opacity="0.85"/></g>';

  return { defs, css, svg: '<circle class="pb-aura" r="245" fill="url(#pb-aura)"/>' + rings + ping + ball };
}

function renderCompanion(ctx, style) {
  if (style === 'none') return { defs: '', css: '', svg: '' };
  const p = ctx.palette, still = ctx.speedScale === 0;
  const live = ctx.mode === 'working' || ctx.mode === 'tool';
  const bodyTop = p.mode === 'light' ? '#533b6e' : '#17203a';
  const bodyBot = p.mode === 'light' ? '#322147' : '#090e1d';
  const tip = p.mode === 'light' ? '#1e132d' : '#050812';
  const rim = ctx.mode === 'waiting' ? p.waitHot : ctx.mode === 'error' ? p.errHot : p.beamA;

  if (style === 'umbreon') {
    const ring = ctx.mode === 'error' ? p.errHot : ctx.mode === 'waiting' ? p.waitHot : '#fde047';
    const eye = ctx.mode === 'waiting' ? '#facc15' : '#fb7185';
    const defs = '<linearGradient id="umb-body" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0" stop-color="' + bodyTop + '"/><stop offset="1" stop-color="' + bodyBot + '"/></linearGradient>' +
      '<radialGradient id="umb-glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="' + ring + '" stop-opacity="0.42"/><stop offset="1" stop-color="' + ring + '" stop-opacity="0"/></radialGradient>';
    const css = still ? '' : '@keyframes umb-rings{0%{opacity:0.45}50%{opacity:1}100%{opacity:0.45}}@keyframes umb-tail{0%{transform:rotate(-4deg)}50%{transform:rotate(6deg)}100%{transform:rotate(-4deg)}}.pk-ring{animation:umb-rings ' + dur(ctx.mode === 'working' ? 3.4 : 1.4, ctx.speedScale) + ' ease-in-out infinite}.pk-tail{animation:umb-tail ' + dur(ctx.mode === 'working' ? 5.2 : 2.2, ctx.speedScale) + ' ease-in-out infinite}';
    const svg = '<circle class="pk-ring" cx="0" cy="-28" r="76" fill="url(#umb-glow)"/><g transform="translate(22 24)"><g class="pk-tail"><path d="M0,12 C28,2 56,-22 64,-54 C50,-46 28,-22 4,-2 Z" fill="url(#umb-body)" stroke="' + ring + '" stroke-opacity="0.65" stroke-width="1.8"/><ellipse class="pk-ring" cx="42" cy="-26" rx="10" ry="4" transform="rotate(-38 42 -26)" fill="none" stroke="' + ring + '" stroke-width="2.4"/></g></g>' +
      '<path d="M-26,48 C-30,14 -20,-10 -6,-20 L14,-18 C26,-2 30,22 24,48 Z" fill="url(#umb-body)" stroke="' + ring + '" stroke-opacity="0.45" stroke-width="1.6"/>' +
      '<path d="M-16,-48 C-26,-84 -30,-108 -22,-116 C-12,-102 -6,-74 -4,-50 Z" fill="url(#umb-body)" stroke="' + ring + '" stroke-opacity="0.55" stroke-width="1.6"/>' +
      '<path d="M8,-50 C18,-84 30,-106 38,-110 C34,-92 22,-66 14,-46 Z" fill="url(#umb-body)" stroke="' + ring + '" stroke-opacity="0.55" stroke-width="1.6"/>' +
      '<line class="pk-ring" x1="-22" y1="-84" x2="-11" y2="-80" stroke="' + ring + '" stroke-width="3.2" stroke-linecap="round"/><line class="pk-ring" x1="17" y1="-82" x2="28" y2="-77" stroke="' + ring + '" stroke-width="3.2" stroke-linecap="round"/>' +
      '<ellipse cx="-2" cy="-34" rx="25" ry="22" fill="url(#umb-body)" stroke="' + ring + '" stroke-opacity="0.55" stroke-width="1.8"/><circle class="pk-ring" cx="-3" cy="-42" r="7" fill="none" stroke="' + ring + '" stroke-width="2.6"/>' +
      '<ellipse cx="-13" cy="-32" rx="4.2" ry="2.8" fill="' + eye + '"/><ellipse cx="7" cy="-32" rx="4.2" ry="2.8" fill="' + eye + '"/><circle cx="-14" cy="-33" r="1.1" fill="#ffffff"/><circle cx="6" cy="-33" r="1.1" fill="#ffffff"/>';
    return { defs, css, svg };
  }
  if (style === 'gengar') {
    const eye = ctx.mode === 'waiting' ? p.waitHot : '#f43f5e';
    const aura = ctx.mode === 'waiting' ? p.waitMain : ctx.mode === 'error' ? p.errMain : p.beamB;
    const defs = '<linearGradient id="gen-body" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0" stop-color="#3b1d63"/><stop offset="1" stop-color="#170a2e"/></linearGradient>' +
      '<radialGradient id="gen-aura" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="' + aura + '" stop-opacity="0.38"/><stop offset="1" stop-color="' + aura + '" stop-opacity="0"/></radialGradient>';
    const css = still ? '' : '@keyframes gen-hover{0%{transform:translate(0px,0px)}50%{transform:translate(0px,-11px)}100%{transform:translate(0px,0px)}}@keyframes gen-eyes{0%{opacity:0.7}50%{opacity:1}100%{opacity:0.7}}.pk-hover{animation:gen-hover ' + dur(ctx.mode === 'working' ? 4.4 : 2.1, ctx.speedScale) + ' ease-in-out infinite}.pk-eyes{animation:gen-eyes ' + dur(ctx.mode === 'working' ? 2.8 : 1.0, ctx.speedScale) + ' ease-in-out infinite}';
    const svg = '<g class="pk-hover"><circle cx="0" cy="-14" r="78" fill="url(#gen-aura)"/>' +
      '<path d="M-46,-22 L-58,-68 L-26,-48 L-10,-64 L0,-50 L12,-66 L26,-48 L58,-68 L46,-22 C54,10 42,38 22,44 L8,34 L-8,34 L-22,44 C-42,38 -54,10 -46,-22 Z" fill="url(#gen-body)" stroke="' + aura + '" stroke-opacity="0.65" stroke-width="2" stroke-linejoin="round"/>' +
      '<g class="pk-eyes"><path d="M-28,-22 L-8,-12 C-12,-4 -24,-6 -28,-22 Z" fill="' + eye + '"/><path d="M28,-22 L8,-12 C12,-4 24,-6 28,-22 Z" fill="' + eye + '"/><circle cx="-18" cy="-13" r="1.8" fill="#ffffff"/><circle cx="18" cy="-13" r="1.8" fill="#ffffff"/></g>' +
      '<path d="M-30,6 Q0,24 30,6 Q18,22 0,22 Q-18,22 -30,6 Z" fill="#f8fafc" opacity="0.92"/><line x1="-14" y1="12" x2="-14" y2="20" stroke="#1e1b4b" stroke-width="1.6"/><line x1="0" y1="14" x2="0" y2="22" stroke="#1e1b4b" stroke-width="1.6"/><line x1="14" y1="12" x2="14" y2="20" stroke="#1e1b4b" stroke-width="1.6"/></g>';
    return { defs, css, svg };
  }
  if (style === 'eevee') {
    const fluff = p.mode === 'light' ? '#fff7ed' : '#fef3c7';
    const defs = '<linearGradient id="eev-body" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0" stop-color="' + (p.mode === 'light' ? '#8c5a3c' : '#2a1f33') + '"/><stop offset="1" stop-color="' + bodyBot + '"/></linearGradient>';
    const css = still ? '' : '@keyframes eev-ear{0%{transform:rotate(0deg)}76%{transform:rotate(0deg)}82%{transform:rotate(9deg)}90%{transform:rotate(-2deg)}100%{transform:rotate(0deg)}}@keyframes eev-tail{0%{transform:rotate(-4deg)}50%{transform:rotate(5deg)}100%{transform:rotate(-4deg)}}.pk-ear{animation:eev-ear ' + dur(ctx.mode === 'working' ? 5.8 : 2.6, ctx.speedScale) + ' ease-in-out infinite}.pk-tail{animation:eev-tail ' + dur(ctx.mode === 'working' ? 4.2 : 1.9, ctx.speedScale) + ' ease-in-out infinite}';
    const svg = '<g transform="translate(22 20)"><g class="pk-tail"><path d="M0,12 C24,-8 58,-26 68,-52 C52,-54 34,-42 26,-34 C14,-24 4,-6 0,12 Z" fill="url(#eev-body)" stroke="' + rim + '" stroke-opacity="0.6" stroke-width="1.8"/><path d="M44,-34 C54,-42 62,-48 68,-52 C60,-40 50,-32 42,-28 Z" fill="' + fluff + '" opacity="0.85"/></g></g>' +
      '<path d="M-26,48 C-30,18 -20,-6 -6,-14 L14,-14 C26,-2 30,20 24,48 Z" fill="url(#eev-body)" stroke="' + rim + '" stroke-opacity="0.55" stroke-width="1.6"/>' +
      '<path d="M-24,-8 Q-12,8 0,2 Q12,10 24,-6 Q14,-22 0,-18 Q-14,-22 -24,-8 Z" fill="' + fluff + '" opacity="0.82"/>' +
      '<path d="M-16,-44 C-34,-74 -40,-98 -30,-106 C-16,-96 -6,-72 -4,-48 Z" fill="url(#eev-body)" stroke="' + rim + '" stroke-opacity="0.6" stroke-width="1.8"/>' +
      '<g transform="translate(10 -46)"><g class="pk-ear"><path d="M-2,0 C12,-28 28,-46 42,-48 C38,-30 24,-10 4,6 Z" fill="url(#eev-body)" stroke="' + rim + '" stroke-opacity="0.6" stroke-width="1.8"/></g></g>' +
      '<ellipse cx="-2" cy="-32" rx="25" ry="22" fill="url(#eev-body)" stroke="' + rim + '" stroke-opacity="0.6" stroke-width="1.8"/><circle cx="-12" cy="-34" r="3.6" fill="' + tip + '"/><circle cx="-13.2" cy="-35.2" r="1.5" fill="#ffffff"/><circle cx="7" cy="-34" r="3.3" fill="' + tip + '"/><circle cx="5.8" cy="-35.2" r="1.4" fill="#ffffff"/>';
    return { defs, css, svg };
  }
  const cheek = ctx.mode === 'error' ? p.errMain : live ? '#ef4444' : '#ff4d4d';
  const defs = '<linearGradient id="pika-body" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0" stop-color="' + bodyTop + '"/><stop offset="1" stop-color="' + bodyBot + '"/></linearGradient>' +
    '<radialGradient id="pika-cheek" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="' + cheek + '" stop-opacity="0.95"/><stop offset="0.55" stop-color="#f59e0b" stop-opacity="0.45"/><stop offset="1" stop-color="' + cheek + '" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="pika-tail-halo" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#facc15" stop-opacity="' + (live ? 0.25 : 0.48) + '"/><stop offset="1" stop-color="#facc15" stop-opacity="0"/></radialGradient>';
  const css = still ? '' : '@keyframes pika-ear{0%{transform:rotate(0deg)}74%{transform:rotate(0deg)}80%{transform:rotate(10deg)}86%{transform:rotate(-3deg)}92%{transform:rotate(0deg)}100%{transform:rotate(0deg)}}@keyframes pika-tail{0%{opacity:0.45}50%{opacity:1}100%{opacity:0.45}}@keyframes pika-cheek{0%{opacity:' + (live ? 0.35 : 0.6) + '}50%{opacity:' + (live ? 0.72 : 1) + '}100%{opacity:' + (live ? 0.35 : 0.6) + '}}.pk-ear{animation:pika-ear ' + dur(live ? 6.5 : 3.2, ctx.speedScale) + ' ease-in-out infinite}.pk-tail{animation:pika-tail ' + dur(live ? 3.2 : 1.3, ctx.speedScale) + ' ease-in-out infinite}.pk-cheek{animation:pika-cheek ' + dur(live ? 3.6 : 1.1, ctx.speedScale) + ' ease-in-out infinite}';
  const svg = '<circle class="pk-tail" cx="54" cy="-24" r="56" fill="url(#pika-tail-halo)"/><g class="pk-tail"><path d="M18,22 L38,6 L30,-4 L58,-22 L47,-34 L82,-64 L76,-30 L92,-24 L56,-2 L64,10 L26,32 Z" fill="url(#pika-body)" stroke="' + (live ? '#facc15' : '#fef08a') + '" stroke-width="2.2" stroke-linejoin="round"/></g>' +
    '<path d="M-28,48 C-34,18 -26,-6 -10,-16 L14,-16 C28,-4 34,20 26,48 Z" fill="url(#pika-body)" stroke="' + rim + '" stroke-opacity="0.55" stroke-width="1.8"/>' +
    '<path d="M-18,-48 C-28,-74 -34,-94 -28,-104 C-18,-96 -10,-76 -6,-52 Z" fill="url(#pika-body)" stroke="' + rim + '" stroke-opacity="0.6" stroke-width="1.8" stroke-linejoin="round"/>' +
    '<path d="M-24,-80 C-28,-91 -31,-99 -28,-104 C-22,-99 -17,-89 -14,-79 Z" fill="' + tip + '"/>' +
    '<g transform="translate(10 -50)"><g class="pk-ear"><path d="M-4,0 C8,-24 24,-40 36,-42 C32,-28 20,-10 4,6 Z" fill="url(#pika-body)" stroke="' + rim + '" stroke-opacity="0.6" stroke-width="1.8" stroke-linejoin="round"/><path d="M16,-24 C24,-33 31,-40 36,-42 C34,-34 29,-24 23,-17 Z" fill="' + tip + '"/></g></g>' +
    '<ellipse cx="-2" cy="-34" rx="28" ry="24" fill="url(#pika-body)" stroke="' + rim + '" stroke-opacity="0.6" stroke-width="1.8"/>' +
    '<circle cx="-13" cy="-38" r="3.4" fill="' + tip + '"/><circle cx="-14.2" cy="-39.2" r="1.4" fill="#ffffff" opacity="0.9"/><circle cx="6" cy="-38" r="3.1" fill="' + tip + '"/><circle cx="4.9" cy="-39.1" r="1.2" fill="#ffffff" opacity="0.85"/>' +
    '<circle class="pk-cheek" cx="-20" cy="-28" r="9.5" fill="url(#pika-cheek)"/><circle class="pk-cheek" cx="12" cy="-28" r="8.5" fill="url(#pika-cheek)"/>';
  return { defs, css, svg };
}

function renderMotes(count, p, scale) {
  const still = scale === 0, r = seeded(151);
  let css = '', svg = '';
  for (let i = 0; i < count; i++) {
    const x = Math.round(r.pick(780, 1540)), y = Math.round(r.pick(180, 900)), rad = Number(r.pick(1.6, 3.8).toFixed(1));
    const rise = Math.round(r.pick(42, 115)), drift = Math.round(r.pick(-28, 28));
    const bd = Number(r.pick(6.5, 13.5).toFixed(2)), dl = Number(r.pick(0, 6).toFixed(2));
    const col = p.moteColors[i % p.moteColors.length], nm = 'mt' + i;
    if (!still) css += '@keyframes ' + nm + '{0%{transform:translate(0px,0px);opacity:0}20%{opacity:0.85}80%{opacity:0.7}100%{transform:translate(' + drift + 'px,' + (-rise) + 'px);opacity:0}}.' + nm + '{animation:' + nm + ' ' + dur(bd, scale) + ' ease-in-out ' + dl + 's infinite}';
    svg += '<g transform="translate(' + x + ' ' + y + ')"><circle class="mote ' + nm + '" r="' + rad + '" fill="' + col + '"' + (still ? ' opacity="0.48"' : '') + '/></g>';
  }
  return { css, svg: '<g>' + svg + '</g>' };
}

function renderBurst(seed, p, scale, variant) {
  const still = scale === 0, r = seeded(seed), k = (variant === 'error' ? 'pe' : 'pk') + (seed >>> 0).toString(36);
  const cols = variant === 'error' ? [p.errHot, p.errMain, '#fb923c', '#ffffff'] : [p.waitHot, p.waitMain, p.waitSub, p.beamBright];
  const sf = variant === 'error' ? p.errHot : p.waitHot, ss = variant === 'error' ? p.errMain : p.waitSub;
  let css = still ? '.pk-spark{opacity:0.7}' : '.pk-spark{opacity:0}', svg = '';
  [-128, -90, -52].forEach((deg, idx) => {
    const rad = (deg * Math.PI) / 180, dist = r.pick(135, 185);
    const tx = Math.round(Math.cos(rad) * dist), ty = Math.round(Math.sin(rad) * dist), sz = idx === 1 ? 15 : 11.5, nm = k + 'st' + idx;
    if (!still) css += '@keyframes ' + nm + '{0%{transform:translate(0px,-40px) scale(0.3);opacity:0}20%{opacity:1}75%{opacity:0.95}100%{transform:translate(' + tx + 'px,' + ty + 'px) scale(1.1);opacity:0}}.' + nm + '{animation:' + nm + ' ' + dur(1.5 + idx * 0.15, scale) + ' ease-out ' + (0.12 * idx).toFixed(2) + 's 1}';
    svg += '<g class="pk-spark ' + nm + '"' + (still ? ' transform="translate(' + tx + ' ' + ty + ')"' : '') + '><path d="' + fourPointStar(sz, sz * 0.34) + '" fill="' + sf + '" stroke="' + ss + '" stroke-width="1.2"/></g>';
  });
  const cnt = Math.round(r.pick(18, 24));
  for (let i = 0; i < cnt; i++) {
    const a = r.pick(0, Math.PI * 2), c = Math.cos(a), s = Math.sin(a), near = r.pick(78, 102), far = r.pick(190, 340), len = r.pick(12, 26), nm = k + 'sp' + i;
    const bd = r.pick(1.1, 2.0), dl = r.pick(0.05, 0.35).toFixed(2), col = cols[Math.floor(r.next() * cols.length)];
    if (!still) css += '@keyframes ' + nm + '{0%{transform:translate(' + Math.round(c * near) + 'px,' + Math.round(s * near) + 'px);opacity:0}12%{opacity:1}100%{transform:translate(' + Math.round(c * far) + 'px,' + Math.round(s * far) + 'px);opacity:0}}.' + nm + '{animation:' + nm + ' ' + dur(bd, scale) + ' ease-out ' + dl + 's 1}';
    svg += '<g class="pk-spark ' + nm + '"' + (still ? ' transform="translate(' + Math.round(c * near) + ' ' + Math.round(s * near) + ')"' : '') + '><line x2="' + (c * len).toFixed(1) + '" y2="' + (s * len).toFixed(1) + '" stroke="' + col + '" stroke-width="2.4" stroke-linecap="round"/></g>';
  }
  return { css, svg: '<g>' + svg + '</g>' };
}

function buildStudioSvg(cfg, mode, burstSeed) {
  const preset = PRESET_MAP.get(cfg.preset) || PRESETS[0];
  const cc = cfg.customColors || {};
  const palette = Object.assign({}, preset.scene,
    cc.beamPrimary ? { beamA: cc.beamPrimary, beamBright: cc.beamPrimary } : {},
    cc.beamSecondary ? { beamB: cc.beamSecondary } : {},
    cc.waitingColor ? { waitMain: cc.waitingColor, waitHot: cc.waitingColor } : {},
    cc.accent && !cc.beamPrimary ? { beamA: cc.accent } : {}
  );
  const ctx = { mode: cfg.reactive ? mode : 'working', palette, speedScale: speedScaleOf(cfg.speed) };
  const skyP = renderSky(ctx, cfg.atmosphere);
  const beamP = renderBeams(ctx, cfg.beamStyle);
  const coreP = renderCore(ctx, cfg.core);
  const compP = renderCompanion(ctx, cfg.companion);
  const moteP = renderMotes(cfg.atmosphere === 'calm' ? 8 : 16, palette, ctx.speedScale);
  const burstP = (ctx.mode === 'waiting' || ctx.mode === 'error') ? renderBurst(burstSeed, palette, ctx.speedScale, ctx.mode) : { css: '', svg: '' };
  const skyCenter = ctx.mode === 'waiting' ? palette.skyWaitCenter : ctx.mode === 'error' ? palette.skyErrCenter : palette.skyCenter;

  const combinedCss = skyP.css + beamP.css + coreP.css + compP.css + moteP.css + burstP.css;
  const animMatches = [...combinedCss.matchAll(/(\.[a-z0-9-]+)\{animation:/g)].map(m => m[1]);
  const uniqueAnim = [...new Set(animMatches)];
  const reduced = uniqueAnim.length > 0
    ? '@media (prefers-reduced-motion: reduce) { ' + uniqueAnim.join(', ') + ' { animation: none; } }'
    : '@media (prefers-reduced-motion: reduce) { .still-noop { opacity: 1; } }';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">' +
    '<defs><radialGradient id="night-sky" gradientUnits="userSpaceOnUse" cx="1185" cy="420" r="1280">' +
    '<stop offset="0" stop-color="' + skyCenter + '"/><stop offset="0.45" stop-color="' + palette.skyMid + '"/><stop offset="1" stop-color="' + palette.skyEdge + '"/></radialGradient>' +
    skyP.defs + beamP.defs + coreP.defs + compP.defs + '</defs>' +
    '<style>' + combinedCss + reduced + '</style>' +
    '<rect width="1600" height="1000" fill="url(#night-sky)"/>' +
    skyP.svg + moteP.svg +
    '<g transform="translate(' + BALL.x + ' ' + BALL.y + ')">' + coreP.svg + burstP.svg + '</g>' +
    '<g transform="translate(' + PIKA.x + ' ' + PIKA.y + ')">' + compP.svg + '</g>' +
    beamP.svg + '</svg>';
}
`

const html = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Pokémon Aurora Studio — Interactive Claude Desktop Theme Builder</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    :root {
      --accent: #38bdf8;
      --surface0: #080b15;
      --surface1: #0e1321;
      --text1: #f2f6ff;
      --text2: #c2d0ea;
      --glass-tint: 8, 12, 24;
      --glass-blur: 16px;
      --glass-opacity: 0.60;
    }
    html, body { width: 100%; height: 100%; overflow: hidden; background: var(--surface0); color: var(--text1); font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    .stage { position: fixed; inset: 0; }
    .stage svg { width: 100%; height: 100%; display: block; }
    .glass {
      position: fixed; inset: 14px; border-radius: 16px;
      background: rgba(var(--glass-tint), var(--glass-opacity));
      backdrop-filter: blur(var(--glass-blur)); -webkit-backdrop-filter: blur(var(--glass-blur));
      border: 1px solid color-mix(in srgb, var(--accent) 32%, transparent);
      display: grid; grid-template-columns: 230px 1fr; overflow: hidden;
      transition: opacity 0.25s ease, border-color 0.3s ease;
    }
    body.waiting .glass { border-color: rgba(250, 204, 21, 0.55); }
    body.error .glass { border-color: rgba(244, 63, 94, 0.6); }
    body.no-glass .glass { opacity: 0; pointer-events: none; }
    .sidebar { border-right: 1px solid color-mix(in srgb, var(--text1) 12%, transparent); padding: 18px 14px; display: flex; flex-direction: column; gap: 10px; background: color-mix(in srgb, var(--surface1) 52%, transparent); }
    .brand { font-size: 13px; font-weight: 700; letter-spacing: 0.3px; color: var(--accent); display: flex; align-items: center; gap: 8px; }
    body.waiting .brand { color: #f59e0b; }
    body.error .brand { color: #f43f5e; }
    .dot { width: 8px; height: 8px; border-radius: 50%; background: currentColor; box-shadow: 0 0 10px currentColor; }
    .nav-item { font-size: 12.5px; padding: 8px 10px; border-radius: 8px; color: var(--text2); background: color-mix(in srgb, var(--text1) 5%, transparent); }
    .nav-item.active { background: color-mix(in srgb, var(--accent) 18%, transparent); color: var(--text1); border: 1px solid color-mix(in srgb, var(--accent) 36%, transparent); }
    .main { display: flex; flex-direction: column; justify-content: space-between; padding: 26px 32px; max-width: 720px; }
    .chat { display: flex; flex-direction: column; gap: 14px; }
    .msg { padding: 14px 16px; border-radius: 12px; font-size: 13.5px; line-height: 1.6; }
    .msg.user { background: color-mix(in srgb, var(--accent) 16%, transparent); border: 1px solid color-mix(in srgb, var(--accent) 30%, transparent); align-self: flex-end; max-width: 84%; }
    .msg.ai { background: color-mix(in srgb, var(--surface1) 70%, transparent); border: 1px solid color-mix(in srgb, var(--text1) 12%, transparent); }
    .composer {
      border-radius: 14px; padding: 12px 16px; background: color-mix(in srgb, var(--surface1) 82%, transparent);
      border: 1px solid color-mix(in srgb, var(--accent) 42%, transparent);
      box-shadow: 0 0 24px color-mix(in srgb, var(--accent) 16%, transparent);
      font-size: 12.5px; color: var(--text2); display: flex; justify-content: space-between; align-items: center;
    }
    .studio {
      position: fixed; top: 16px; right: 16px; z-index: 30; width: 340px; max-height: calc(100vh - 32px); overflow-y: auto;
      padding: 11px 12px; border-radius: 14px; display: flex; flex-direction: column; gap: 7px;
      background: rgba(9, 13, 26, 0.92); color: #f2f6ff; border: 1px solid rgba(186, 200, 228, 0.22);
      backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); box-shadow: 0 12px 34px rgba(0,0,0,0.45);
      transition: transform 0.22s ease;
    }
    body.studio-collapsed .studio { transform: translateX(calc(100% + 26px)); }
    .studio-fab {
      position: fixed; top: 20px; right: 20px; z-index: 29; display: none;
    }
    body.studio-collapsed .studio-fab { display: inline-flex; }
    .studio-head-btns { display: flex; gap: 5px; }
    .studio h2 { font-size: 13px; font-weight: 700; display: flex; justify-content: space-between; align-items: center; color: #e0f2fe; }
    .studio-sec { display: flex; flex-direction: column; gap: 5px; }
    .studio-label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.6px; color: #94a3b8; display: flex; justify-content: space-between; align-items: center; }
    .pill-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; }
    .pill-row { display: flex; flex-wrap: wrap; gap: 5px; }
    .btn {
      cursor: pointer; border: 1px solid rgba(186, 200, 228, 0.22); border-radius: 8px;
      padding: 6px 9px; font-size: 11.5px; font-weight: 600;
      background: rgba(24, 34, 58, 0.78); color: #e2e8f0; transition: all 0.15s ease;
    }
    .btn:hover { border-color: rgba(103, 232, 249, 0.55); }
    .btn.active { background: #38bdf8; color: #050814; border-color: #38bdf8; }
    .btn.wait.active { background: #facc15; color: #050814; border-color: #facc15; }
    .btn.err.active { background: #f43f5e; color: #ffffff; border-color: #f43f5e; }
    .btn.primary { background: linear-gradient(135deg, #38bdf8, #818cf8); color: #050814; border: none; padding: 8px 10px; }
    .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    select, input[type="range"] { width: 100%; accent-color: #38bdf8; }
    select, .imp-input {
      background: rgba(17, 25, 44, 0.95); color: #f1f5f9; border: 1px solid rgba(148, 163, 184, 0.3);
      border-radius: 7px; padding: 5px 7px; font-size: 12px; width: 100%;
    }
    .color-row { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; }
    .color-box { display: flex; flex-direction: column; gap: 3px; font-size: 10px; color: #cbd5e1; text-align: center; }
    .color-box input[type="color"] { width: 100%; height: 24px; border: 1px solid rgba(148,163,184,0.3); border-radius: 6px; background: transparent; cursor: pointer; }
    .cmd-out {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 10.5px;
      background: rgba(5, 8, 20, 0.85); color: #67e8f9; padding: 7px 8px; border-radius: 8px;
      border: 1px solid rgba(56, 189, 248, 0.25); word-break: break-all; max-height: 58px; overflow-y: auto;
    }
    .toast { font-size: 11px; color: #4ade80; min-height: 15px; }
    .imp-row { display: flex; gap: 6px; }
    @media (max-width: 1120px) {
      .glass { grid-template-columns: 185px 1fr; }
      .main { padding: 18px 20px; padding-right: 360px; max-width: none; }
      body.studio-collapsed .main { padding-right: 24px; }
    }
    @media (max-width: 820px) {
      .glass { grid-template-columns: 1fr; }
      .sidebar { display: none; }
      .main { padding-right: 20px; }
      .studio { width: calc(100vw - 32px); max-height: 70vh; }
    }
  </style>
</head>
<body>
  <div id="stage" class="stage"></div>
  <div class="glass">
    <aside class="sidebar">
      <div class="brand"><span class="dot"></span><span id="brand-name">Pokémon Aurora</span></div>
      <div class="nav-item active" id="status-pill">⚡ Working · 极光流光运行中</div>
      <div class="nav-item">/aurora — 打开内嵌 Studio</div>
      <div class="nav-item">/aurora set companion umbreon</div>
      <div class="nav-item">~/.claude/aurora-themes/</div>
    </aside>
    <main class="main">
      <div class="chat">
        <div class="msg user">想要一个比 claude-desktop-themes 自由度更高、更好用的动态流光动漫画风主题！</div>
        <div class="msg ai">
          欢迎体验 <strong>Pokémon Aurora Studio v1.0</strong>：<br/>
          • <strong>6 套暗/亮色预设</strong>（皮卡丘极光 / 耿鬼霓虹 / 裂空座苍穹 / 喷火龙余烬 / 月伊布日食 / 仙子伊布樱花亮色），全部通过 WCAG AA 对比度校验。<br/>
          • <strong>7 大维度自由混搭</strong>：流光样式 × 精灵球核心 × 动漫伙伴 × 天空氛围 × 磨砂模糊/透明度 × 速度 × 自定义 Hex 配色。<br/>
          • <strong>在右侧调好后点「复制 /aurora import 命令」</strong>，直接粘贴到 Claude Desktop 即可一键同步生效！
        </div>
      </div>
      <div class="composer">
        <span id="composer-hint">提示：右侧可实时混搭所有图层，或隐藏毛玻璃欣赏完整动态场景</span>
        <span>Claude Desktop Code</span>
      </div>
    </main>
  </div>

  <button id="btn-expand" class="btn primary studio-fab">✦ 打开调色台</button>

  <aside class="studio">
    <h2>
      <span>✦ Aurora Visual Studio</span>
      <span class="studio-head-btns">
        <button id="btn-glass" class="btn">◫ 毛玻璃</button>
        <button id="btn-collapse" class="btn">✕ 收起</button>
      </span>
    </h2>

    <div class="studio-sec">
      <div class="studio-label"><span>Presets · 主题预设 (Dark / Light)</span></div>
      <div class="pill-grid" id="preset-grid"></div>
    </div>

    <div class="studio-sec">
      <div class="studio-label"><span>Reactive State · 四态实时预览</span></div>
      <div class="pill-row">
        <button class="btn active" data-mode="working">⚡ Working</button>
        <button class="btn" data-mode="tool">⚙ Tool</button>
        <button class="btn wait" data-mode="waiting">★ Waiting</button>
        <button class="btn err" data-mode="error">▲ Error</button>
      </div>
    </div>

    <div class="row2">
      <div class="studio-sec">
        <div class="studio-label"><span>Flowing Beams</span></div>
        <select id="sel-beam">
          <option value="aurora">aurora (经典极光)</option>
          <option value="pulse">pulse (双向脉冲)</option>
          <option value="cyber">cyber (赛博角标)</option>
          <option value="minimal">minimal (极简微光)</option>
          <option value="off">off (关闭)</option>
        </select>
      </div>
      <div class="studio-sec">
        <div class="studio-label"><span>Energy Core</span></div>
        <select id="sel-core">
          <option value="pokeball">pokeball (精灵球)</option>
          <option value="masterball">masterball (大师球)</option>
          <option value="greatball">greatball (超级球)</option>
          <option value="ultraball">ultraball (高级球)</option>
          <option value="none">none (无核心)</option>
        </select>
      </div>
    </div>

    <div class="row2">
      <div class="studio-sec">
        <div class="studio-label"><span>Companion</span></div>
        <select id="sel-companion">
          <option value="pikachu">pikachu (皮卡丘)</option>
          <option value="umbreon">umbreon (月亮伊布)</option>
          <option value="gengar">gengar (耿鬼)</option>
          <option value="eevee">eevee (伊布)</option>
          <option value="none">none (纯风景)</option>
        </select>
      </div>
      <div class="studio-sec">
        <div class="studio-label"><span>Atmosphere</span></div>
        <select id="sel-sky">
          <option value="aurora">aurora (极光星夜)</option>
          <option value="starfall">starfall (流星许愿)</option>
          <option value="cybergrid">cybergrid (赛博地平线)</option>
          <option value="calm">calm (静谧星空)</option>
        </select>
      </div>
    </div>

    <div class="row2">
      <div class="studio-sec">
        <div class="studio-label"><span>Blur</span><span id="lbl-blur">16px</span></div>
        <input id="rng-blur" type="range" min="0" max="32" step="1" value="16" />
      </div>
      <div class="studio-sec">
        <div class="studio-label"><span>Glass Opacity</span><span id="lbl-op">60%</span></div>
        <input id="rng-op" type="range" min="20" max="88" step="2" value="60" />
      </div>
    </div>

    <div class="row2">
      <div class="studio-sec">
        <div class="studio-label"><span>Speed</span></div>
        <select id="sel-speed">
          <option value="calm">calm (舒缓)</option>
          <option value="normal" selected>normal (标准)</option>
          <option value="hyper">hyper (高能)</option>
          <option value="still">still (静止省电)</option>
        </select>
      </div>
      <div class="studio-sec">
        <div class="studio-label"><span>Reactive</span></div>
        <button id="btn-reactive" class="btn active">⚡ 状态联动：开</button>
      </div>
    </div>

    <div class="studio-sec">
      <div class="studio-label"><span>Custom Colors</span><a id="clear-colors" href="#" style="color:#38bdf8;text-decoration:none;">重置颜色</a></div>
      <div class="color-row">
        <label class="color-box">Accent<input id="col-accent" type="color" value="#38bdf8" /></label>
        <label class="color-box">Beam1<input id="col-b1" type="color" value="#38bdf8" /></label>
        <label class="color-box">Beam2<input id="col-b2" type="color" value="#a855f7" /></label>
        <label class="color-box">Wait<input id="col-wait" type="color" value="#facc15" /></label>
        <label class="color-box">Tint<input id="col-tint" type="color" value="#080c18" /></label>
      </div>
    </div>

    <div class="studio-sec">
      <div class="studio-label"><span>Import · 粘贴命令或 JSON 编辑</span></div>
      <div class="imp-row">
        <input id="imp-box" class="imp-input" type="text" placeholder="/aurora import {...} 或粘贴主题 JSON" />
        <button id="btn-import" class="btn">载入</button>
      </div>
    </div>

    <div class="studio-sec">
      <div class="studio-label"><span>One-Click Sync to Claude Desktop</span></div>
      <div id="cmd-out" class="cmd-out"></div>
      <div class="row2">
        <button id="btn-copy" class="btn primary">⧉ 复制 /aurora 命令</button>
        <button id="btn-download" class="btn">↓ 下载 .json 主题</button>
      </div>
      <div id="toast" class="toast"></div>
    </div>
  </aside>

  <script>
    ${studioScript}

    let state = {
      preset: 'pikachu-aurora',
      beamStyle: 'aurora',
      core: 'pokeball',
      companion: 'pikachu',
      atmosphere: 'aurora',
      glassBlur: 16,
      glassOpacity: 0.6,
      speed: 'normal',
      reactive: true,
    };
    let previewMode = 'working';
    let burstCounter = 250025;

    function hexToRgbTuple(hex) {
      const n = parseInt(hex.slice(1), 16);
      return ((n >> 16) & 255) + ', ' + ((n >> 8) & 255) + ', ' + (n & 255);
    }

    function syncColorPickers(preset) {
      const cc = state.customColors || {};
      document.getElementById('col-accent').value = cc.accent || preset.ui.roles.accent;
      document.getElementById('col-b1').value = cc.beamPrimary || preset.scene.beamA;
      document.getElementById('col-b2').value = cc.beamSecondary || preset.scene.beamB;
      document.getElementById('col-wait').value = cc.waitingColor || preset.scene.waitMain;
      document.getElementById('col-tint').value = cc.tint || preset.scene.glassTint;
    }

    function applyMockUiTheme(preset) {
      const r = document.documentElement.style;
      const cc = state.customColors || {};
      r.setProperty('--accent', cc.accent || preset.ui.roles.accent);
      r.setProperty('--surface0', cc.surface || preset.ui.anchors['surface-0']);
      r.setProperty('--surface1', preset.ui.anchors['surface-1']);
      r.setProperty('--text1', preset.ui.anchors['text-primary']);
      r.setProperty('--text2', preset.ui.anchors['text-secondary']);
      r.setProperty('--glass-tint', hexToRgbTuple(cc.tint || preset.scene.glassTint));
      r.setProperty('--glass-blur', state.glassBlur + 'px');
      r.setProperty('--glass-opacity', String(state.glassOpacity));
      document.getElementById('brand-name').textContent = preset.label;
    }

    function applyImportedPayload(rawText) {
      const trimmed = String(rawText || '').trim().replace(/^\\/aurora\\s+import\\s+/i, '');
      const parsed = JSON.parse(trimmed);
      const src = parsed && typeof parsed === 'object' && parsed.config && typeof parsed.config === 'object'
        ? Object.assign({ preset: parsed.basePreset || 'pikachu-aurora' }, parsed.config)
        : parsed;
      if (!src || typeof src !== 'object') throw new Error('Invalid JSON');
      const preset = PRESET_MAP.get(src.preset) || PRESET_MAP.get(parsed.basePreset) || PRESET_MAP.get(state.preset) || PRESETS[0];
      state = {
        preset: preset.id,
        beamStyle: ['aurora','pulse','cyber','minimal','off'].includes(src.beamStyle) ? src.beamStyle : preset.defaults.beamStyle,
        core: ['pokeball','masterball','greatball','ultraball','none'].includes(src.core) ? src.core : preset.defaults.core,
        companion: ['pikachu','umbreon','gengar','eevee','none'].includes(src.companion) ? src.companion : preset.defaults.companion,
        atmosphere: ['aurora','starfall','cybergrid','calm'].includes(src.atmosphere) ? src.atmosphere : preset.defaults.atmosphere,
        glassBlur: typeof src.glassBlur === 'number' ? Math.max(0, Math.min(32, Math.round(src.glassBlur))) : preset.defaults.glassBlur,
        glassOpacity: typeof src.glassOpacity === 'number' ? Number(Math.max(0.2, Math.min(0.88, src.glassOpacity)).toFixed(2)) : preset.defaults.glassOpacity,
        speed: ['calm','normal','hyper','still'].includes(src.speed) ? src.speed : 'normal',
        reactive: typeof src.reactive === 'boolean' ? src.reactive : true,
      };
      if (src.customColors && typeof src.customColors === 'object') {
        const clean = {};
        for (const k of ['accent','beamPrimary','beamSecondary','waitingColor','surface','tint']) {
          if (typeof src.customColors[k] === 'string' && /^#[0-9a-f]{6}$/i.test(src.customColors[k])) {
            clean[k] = src.customColors[k].toLowerCase();
          }
        }
        if (Object.keys(clean).length > 0) state.customColors = clean;
      }
      syncColorPickers(preset);
      renderAll();
    }

    function syncUrlHash() {
      try {
        if (typeof history !== 'undefined' && history.replaceState) {
          history.replaceState(null, '', '#cfg=' + encodeURIComponent(JSON.stringify(state)));
        }
      } catch {}
    }

    function renderAll() {
      const preset = PRESET_MAP.get(state.preset) || PRESETS[0];
      applyMockUiTheme(preset);
      const effMode = state.reactive ? previewMode : 'working';
      document.body.classList.toggle('waiting', effMode === 'waiting');
      document.body.classList.toggle('error', effMode === 'error');
      document.getElementById('stage').innerHTML = buildStudioSvg(state, previewMode, burstCounter);

      const pill = document.getElementById('status-pill');
      const labels = {
        working: '⚡ Working · 极光流光运行中',
        tool: '⚙ Tool Surge · 工具调用超频脉冲',
        waiting: '★ Waiting · 琥珀金星芒等待确认',
        error: '▲ Error · 绯红异常警示波纹',
      };
      pill.textContent = labels[effMode];

      document.getElementById('sel-beam').value = state.beamStyle;
      document.getElementById('sel-core').value = state.core;
      document.getElementById('sel-companion').value = state.companion;
      document.getElementById('sel-sky').value = state.atmosphere;
      document.getElementById('sel-speed').value = state.speed;
      document.getElementById('rng-blur').value = String(state.glassBlur);
      document.getElementById('lbl-blur').textContent = state.glassBlur + 'px';
      document.getElementById('rng-op').value = String(Math.round(state.glassOpacity * 100));
      document.getElementById('lbl-op').textContent = Math.round(state.glassOpacity * 100) + '%';

      const reactBtn = document.getElementById('btn-reactive');
      reactBtn.textContent = state.reactive ? '⚡ 状态联动：开' : '⏸ 状态联动：关';
      reactBtn.classList.toggle('active', state.reactive);

      document.querySelectorAll('#preset-grid .btn').forEach(b => {
        b.classList.toggle('active', b.dataset.preset === state.preset);
      });
      document.querySelectorAll('[data-mode]').forEach(b => {
        b.classList.toggle('active', b.dataset.mode === previewMode);
      });

      const cmd = '/aurora import ' + JSON.stringify(state);
      document.getElementById('cmd-out').textContent = cmd;
      syncUrlHash();
    }

    // Build preset buttons
    const grid = document.getElementById('preset-grid');
    PRESETS.forEach(p => {
      const b = document.createElement('button');
      b.className = 'btn';
      b.dataset.preset = p.id;
      const PRESET_GLYPHS = { 'pikachu-aurora': '⚡', 'gengar-neon': '◆', 'rayquaza-emerald': '✦', 'charizard-ember': '▲', 'umbreon-moonlight': '☾', 'sylveon-pastel': '❀' };
      const cleanName = p.shortLabel.replace(/^[^A-Za-z0-9]+/, '');
      b.textContent = (PRESET_GLYPHS[p.id] || '✦') + ' ' + cleanName + (p.mode === 'light' ? ' ☀' : '');
      b.onclick = () => {
        state = {
          preset: p.id,
          beamStyle: p.defaults.beamStyle,
          core: p.defaults.core,
          companion: p.defaults.companion,
          atmosphere: p.defaults.atmosphere,
          glassBlur: p.defaults.glassBlur,
          glassOpacity: p.defaults.glassOpacity,
          speed: state.speed,
          reactive: state.reactive,
        };
        syncColorPickers(p);
        renderAll();
      };
      grid.appendChild(b);
    });

    document.querySelectorAll('[data-mode]').forEach(b => {
      b.onclick = () => {
        previewMode = b.dataset.mode;
        if (previewMode === 'waiting' || previewMode === 'error') burstCounter += 17;
        renderAll();
      };
    });

    document.getElementById('btn-glass').onclick = () => document.body.classList.toggle('no-glass');
    document.getElementById('btn-collapse').onclick = () => document.body.classList.add('studio-collapsed');
    document.getElementById('btn-expand').onclick = () => document.body.classList.remove('studio-collapsed');
    document.getElementById('btn-reactive').onclick = () => { state.reactive = !state.reactive; renderAll(); };
    document.getElementById('sel-beam').onchange = e => { state.beamStyle = e.target.value; renderAll(); };
    document.getElementById('sel-core').onchange = e => { state.core = e.target.value; renderAll(); };
    document.getElementById('sel-companion').onchange = e => { state.companion = e.target.value; renderAll(); };
    document.getElementById('sel-sky').onchange = e => { state.atmosphere = e.target.value; renderAll(); };
    document.getElementById('sel-speed').onchange = e => { state.speed = e.target.value; renderAll(); };
    document.getElementById('rng-blur').oninput = e => { state.glassBlur = Number(e.target.value); renderAll(); };
    document.getElementById('rng-op').oninput = e => { state.glassOpacity = Number((Number(e.target.value) / 100).toFixed(2)); renderAll(); };

    function setCustomColor(key, val) {
      state.customColors = Object.assign({}, state.customColors || {}, { [key]: val });
      renderAll();
    }
    document.getElementById('col-accent').oninput = e => setCustomColor('accent', e.target.value);
    document.getElementById('col-b1').oninput = e => setCustomColor('beamPrimary', e.target.value);
    document.getElementById('col-b2').oninput = e => setCustomColor('beamSecondary', e.target.value);
    document.getElementById('col-wait').oninput = e => setCustomColor('waitingColor', e.target.value);
    document.getElementById('col-tint').oninput = e => setCustomColor('tint', e.target.value);
    document.getElementById('clear-colors').onclick = e => {
      e.preventDefault();
      delete state.customColors;
      syncColorPickers(PRESET_MAP.get(state.preset) || PRESETS[0]);
      renderAll();
    };

    document.getElementById('btn-import').onclick = () => {
      try {
        applyImportedPayload(document.getElementById('imp-box').value);
        showToast('✓ 已载入配置并同步预览');
      } catch {
        showToast('⚠ JSON 格式有误，请粘贴 /aurora export 或 .json 内容');
      }
    };

    function showToast(msg) {
      const el = document.getElementById('toast');
      el.textContent = msg;
      setTimeout(() => { if (el.textContent === msg) el.textContent = ''; }, 2600);
    }

    document.getElementById('btn-copy').onclick = async () => {
      const text = '/aurora import ' + JSON.stringify(state);
      try {
        await navigator.clipboard.writeText(text);
        showToast('✓ 已复制！直接粘贴到 Claude Desktop 即可生效');
      } catch {
        showToast('请手动复制上方命令行');
      }
    };

    document.getElementById('btn-download').onclick = () => {
      const preset = PRESET_MAP.get(state.preset) || PRESETS[0];
      const id = 'custom-' + state.preset.split('-')[0];
      const def = {
        id,
        label: preset.label + ' Custom',
        basePreset: preset.id,
        mode: preset.mode,
        config: Object.assign({}, state, { preset: id }),
      };
      const blob = new Blob([JSON.stringify(def, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = id + '.json';
      a.click();
      URL.revokeObjectURL(a.href);
      showToast('✓ 已下载 ' + id + '.json，可直接 /aurora import 或放入 ~/.claude/aurora-themes/');
    };

    // Restore from URL hash (#cfg=...) if present
    try {
      if (typeof location !== 'undefined' && location.hash && location.hash.startsWith('#cfg=')) {
        applyImportedPayload(decodeURIComponent(location.hash.slice(5)));
      } else {
        syncColorPickers(PRESETS[0]);
        renderAll();
      }
    } catch {
      syncColorPickers(PRESETS[0]);
      renderAll();
    }
  </script>
</body>
</html>
`

const out = resolve(root, 'preview.html')
writeFileSync(out, html, 'utf8')
console.log(`Generated interactive Visual Studio at ${out} (${html.length} bytes, ${presetsData.length} presets)`)
