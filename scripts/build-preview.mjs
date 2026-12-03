#!/usr/bin/env node
/**
 * Builds the zero-install interactive Claude Aurora Studio v3.7.0 (`preview.html`)
 * by bundling the exact TypeScript scene engine, presets, per-effect toggles,
 * and WCAG colour audit from `mods/aurora-studio/hooks/` via esbuild, plus
 * preloading the update-safe custom theme & Buddy examples from `examples/`.
 */

import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const ROOT = resolve(import.meta.dirname, '..')
const MOD_HOOKS = resolve(ROOT, 'mods', 'aurora-studio', 'hooks')

function readJson(relPath) {
  return JSON.parse(readFileSync(resolve(ROOT, relPath), 'utf8'))
}

const preloadedThemes = {
  'doubao-prism': readJson('examples/doubao-prism.json'),
  'deepseek-abyss': readJson('examples/deepseek-abyss.json'),
  'lucario-aura': readJson('examples/lucario-aura.json'),
}

const preloadedBuddies = {
  doubao: readJson('examples/buddies/doubao.json'),
  deepseek: readJson('examples/buddies/deepseek.json'),
}

const entrySource = `
export { BUILTIN_PRESETS, configForPreset, resolveThemePreset } from './presets.ts';
export { buildScene } from './scene/index.ts';
export {
  DEFAULT_CONFIG,
  ECO_PRESET_OVERRIDES,
  BEAM_STYLES,
  GLOW_ZONES,
  ATMOSPHERE_STYLES,
  SPEED_MODES,
  CORE_STYLES,
  COMPANION_STYLES,
  CREATE_SWATCHES,
  isEffectOn,
  withEffectToggle,
  exportConfigJson,
} from './config.ts';
export { makeColors } from './make-colors.js';
`

const esbuildFlags = [
  '--bundle',
  '--format=iife',
  '--global-name=AuroraEngine',
  '--loader=ts',
  '--target=es2022',
  '--tsconfig-raw={}',
  '--minify-whitespace',
]

const localEsbuild = resolve(ROOT, 'node_modules', '.bin', process.platform === 'win32' ? 'esbuild.cmd' : 'esbuild')
const hasGlobalEsbuild = !existsSync(localEsbuild) && spawnSync('esbuild', ['--version'], { stdio: 'ignore' }).status === 0
const [esbuildCmd, esbuildArgs] = existsSync(localEsbuild)
  ? [localEsbuild, esbuildFlags]
  : hasGlobalEsbuild
    ? ['esbuild', esbuildFlags]
    : ['npx', ['--yes', 'esbuild@0.28.2', ...esbuildFlags]]

const bundledEngine = execFileSync(esbuildCmd, esbuildArgs, {
  cwd: MOD_HOOKS,
  input: entrySource,
  encoding: 'utf8',
  maxBuffer: 10 * 1024 * 1024,
})

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Claude Aurora Studio v3.7.0 — Quick Dock, Per-Effect Toggles, Clickable Buddies &amp; PowerTools Glow</title>
  <style>
    :root {
      --surface0: #070a12; --surface1: #0d121f; --surface2: #121828;
      --text1: #f4f7ff; --text2: #c5d1ea; --text3: #8f9fbf;
      --accent: #60a5fa; --accent2: #c084fc;
      --wait: #f5c851; --wait-deep: #d98a2b; --err: #f43f5e; --ok: #34d399;
      --glass-tint: 8, 11, 20; --glass-opacity: .72; --glass-blur: 0px;

      --hairline: rgba(255,255,255,.085);
      --hairline-strong: rgba(255,255,255,.16);
      --spec-top: rgba(255,255,255,.13);
      --inner-ring: rgba(255,255,255,.04);
      --shadow-ambient:
        0 1px 1px rgba(0,0,0,.22),
        0 6px 14px -4px rgba(0,0,0,.30),
        0 28px 56px -12px rgba(0,0,0,.48),
        0 64px 120px -24px rgba(0,0,0,.42);

      --radius-shell: 18px; --radius-card: 12px; --radius-ctl: 8px; --radius-pill: 999px;
      --track-ui: -0.005em; --track-caps: .08em;
      --beam-ease: cubic-bezier(.45,0,.25,1); --beam-dur: 3.2s;
      --ease-out: cubic-bezier(.2,.8,.2,1);

      --font-ui: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "Segoe UI", "Helvetica Neue", "DejaVu Sans", "Noto Sans", sans-serif;
      --font-mono: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, "DejaVu Sans Mono", "Noto Sans Mono", monospace;
    }
    body.light {
      --hairline: rgba(20,15,32,.10); --hairline-strong: rgba(20,15,32,.18);
      --spec-top: rgba(255,255,255,.78); --inner-ring: rgba(255,255,255,.52);
      --shadow-ambient: 0 1px 1px rgba(30,25,50,.06), 0 8px 20px -6px rgba(30,25,50,.14), 0 36px 72px -18px rgba(30,25,50,.20);
    }
    body.aurora-off {
      --surface0: #141416; --surface1: #1c1c20; --surface2: #242429;
      --text1: #ececf1; --text2: #b4b4be; --text3: #7d7d8a;
      --accent: #8e8ea0; --accent2: #8e8ea0;
      --glass-tint: 20, 20, 23; --glass-opacity: .96; --glass-blur: 0px;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%; height: 100%; overflow: hidden;
      background: var(--surface0); color: var(--text1);
      font-family: var(--font-ui); font-feature-settings: "ss01", "cv11"; letter-spacing: var(--track-ui);
      -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility;
      user-select: none;
    }
    .tnum, .task-badge, .sub-pill, .ai-badge, .composer-chip, #lbl-blur, #lbl-op
      { font-variant-numeric: tabular-nums; }

    /* Crisp vector micro-icons (100% tofu-free on Linux, macOS, Windows) */
    .ic {
      width: 12px; height: 12px; flex: none; display: inline-block; vertical-align: -1.5px;
      fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round;
    }
    .ic.sm { width: 10.5px; height: 10.5px; }
    .emblem { width: 20px; height: 20px; flex: none; display: block; filter: drop-shadow(0 1px 2px rgba(0,0,0,.45)); }
    .emblem.sm { width: 16px; height: 16px; }

    /* Style-adaptive modifiers */
    body.style-industrial {
      --radius-shell: 6px; --radius-card: 4px; --radius-ctl: 3px; --radius-pill: 3px;
      --track-ui: .005em; --track-caps: .14em; --beam-ease: linear; --beam-dur: 2.6s;
      --spec-top: rgba(255,255,255,.07);
    }
    body.style-industrial .task-badge, body.style-industrial .ai-badge, body.style-industrial .composer-chip, body.style-industrial .placed-btn
      { font-family: var(--font-mono); letter-spacing: .04em; }

    body.style-pixel {
      --radius-shell: 2px; --radius-card: 2px; --radius-ctl: 2px; --radius-pill: 2px;
      --beam-ease: steps(12, end); --beam-dur: 2.0s; --spec-top: rgba(255,255,255,.18);
    }
    body.style-pixel .desktop-shell { box-shadow: inset 0 0 0 1px var(--hairline-strong), 4px 4px 0 rgba(0,0,0,.45); }
    body.style-pixel .task-card, body.style-pixel .composer, body.style-pixel .placed-card { box-shadow: inset 0 0 0 1px var(--hairline), 2px 2px 0 rgba(0,0,0,.35); }
    body.style-pixel .task-badge, body.style-pixel .tp-preset { font-family: var(--font-mono); }

    body.style-swiss {
      --radius-shell: 2px; --radius-card: 2px; --radius-ctl: 2px; --radius-pill: 2px;
      --track-ui: -0.012em; --track-caps: .12em; --beam-ease: cubic-bezier(.7,0,.3,1); --beam-dur: 3.6s;
      --font-ui: "Helvetica Neue", "Inter", Arial, "DejaVu Sans", sans-serif;
      --spec-top: transparent; --inner-ring: transparent;
    }
    body.style-swiss .desktop-shell { box-shadow: 0 0 0 1px var(--hairline-strong), 0 30px 60px -20px rgba(0,0,0,.35); }
    body.style-swiss .sb-section { border-top: 1px solid var(--text1); padding-top: 6px; color: var(--text1); }
    body.style-swiss .msg-ai { border-top: 2px solid var(--text1); border-radius: 0; }

    body.style-phosphor {
      --radius-shell: 4px; --radius-card: 3px; --radius-ctl: 2px; --radius-pill: 3px;
      --font-ui: var(--font-mono); --track-ui: 0; --beam-ease: steps(24, end); --beam-dur: 2.4s;
    }
    body.style-phosphor .desktop-shell::after {
      content: ""; position: absolute; inset: 0; pointer-events: none; border-radius: inherit;
      background: repeating-linear-gradient(0deg, rgba(0,0,0,.14) 0 1px, transparent 1px 3px); mix-blend-mode: multiply;
    }

    body.style-nordic {
      --radius-shell: 22px; --radius-card: 16px; --radius-ctl: 10px;
      --beam-ease: cubic-bezier(.4,0,.2,1); --beam-dur: 4.2s;
      --spec-top: rgba(255,255,255,.22); --inner-ring: rgba(255,255,255,.08);
    }

    /* Full-bleed Backdrop SVG Stage */
    .stage { position: fixed; inset: 0; z-index: 0; transition: opacity .25s ease; }
    .stage svg { width: 100%; height: 100%; display: block; }
    body.aurora-off .stage { opacity: 0; }
    /* In GIF capture, keep glowing borders static between clicks so LZW delta encoding stays < 1.8 MB at 760px sharpness, while Buddy hop & Canvas milestone fireworks animate in full! */
    body.capture .stage svg *,
    body.capture .composer::before,
    body.capture .composer::after,
    body.capture .task-card.is-running::before,
    body.capture .task-card.is-running::after,
    body.capture .task-card.is-waiting,
    body.capture .task-card.is-waiting::after { animation-play-state: paused !important; }
    body.capture .composer::before { transform: translateX(35%) !important; }
    body.capture .composer::after  { transform: translateX(95%) !important; }
    body.capture .task-card.is-running::after { transform: translateX(32%) !important; opacity: 1 !important; }
    body.capture .stage svg .bt-hop,
    body.capture .stage svg .bt-ring,
    body.capture .stage svg .bt-pop { animation-play-state: running !important; }

    /* Claude Desktop Window Shell — keeps open right stage crisp over Backdrop while UI cards frost cleanly */
    .desktop-shell {
      position: fixed; inset: 14px; z-index: 2; border-radius: var(--radius-shell); overflow: hidden;
      display: grid; grid-template-rows: 40px 1fr;
      background: rgba(var(--glass-tint), calc(var(--glass-opacity) * 0.42));
      border: 1px solid var(--hairline);
      box-shadow: inset 0 1px 0 var(--spec-top), inset 0 0 0 1px var(--inner-ring), var(--shadow-ambient);
      transition: opacity .28s ease, border-color .3s ease, border-radius .25s var(--ease-out), box-shadow .3s ease, background .25s ease;
    }
    body.aurora-off .desktop-shell {
      background: rgba(var(--glass-tint), 0.96);
    }
    .titlebar, .sidebar, .msg-ai, .placed-card, .composer {
      backdrop-filter: blur(var(--glass-blur)) saturate(145%);
      -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(145%);
    }
    body.zone-frame:not(.aurora-off) .desktop-shell {
      border-color: color-mix(in srgb, var(--accent) 48%, var(--hairline));
      box-shadow: inset 0 1px 0 var(--spec-top), inset 0 0 0 1px var(--inner-ring),
                  0 0 0 1px color-mix(in srgb, var(--accent) 20%, transparent),
                  0 0 48px color-mix(in srgb, var(--accent) 16%, transparent), var(--shadow-ambient);
    }
    body.no-glass .desktop-shell { opacity: 0; pointer-events: none; }

    /* Titlebar */
    .titlebar {
      display: grid; grid-template-columns: 190px 1fr auto; align-items: center; padding: 0 14px; gap: 10px;
      border-bottom: 1px solid var(--hairline); background: color-mix(in srgb, var(--surface1) 46%, transparent);
    }
    .tb-left { display: flex; align-items: center; gap: 10px; }
    .traffic { display: flex; gap: 7px; align-items: center; }
    .traffic span { width: 10px; height: 10px; border-radius: 50%; opacity: 0.82; }
    .t-r { background: #ff5f57; } .t-y { background: #febc2e; } .t-g { background: #28c840; }
    .ws-pill {
      font: 600 10.5px/1 var(--font-mono); color: var(--text3);
      padding: 3px 7px; border-radius: 5px; border: 1px solid var(--hairline);
      background: color-mix(in srgb, var(--text1) 3%, transparent);
    }
    .title-pill {
      justify-self: center; display: inline-flex; align-items: center; gap: 7px;
      height: 27px; padding: 0 11px 0 5px; border-radius: var(--radius-pill);
      font-size: 11.8px; font-weight: 600; color: var(--text2);
      background: color-mix(in srgb, var(--text1) 5%, transparent);
      border: 1px solid var(--hairline); box-shadow: inset 0 1px 0 var(--spec-top);
    }
    .tp-brand { color: var(--text1); font-weight: 700; }
    .tp-ver {
      font: 700 9.5px/1 var(--font-mono); color: var(--accent);
      padding: 2px 5px; border-radius: 4px;
      background: color-mix(in srgb, var(--accent) 14%, transparent);
      border: 1px solid color-mix(in srgb, var(--accent) 28%, transparent);
    }
    .tp-sep { width: 1px; height: 12px; background: var(--hairline-strong); }
    .live-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--ok); box-shadow: 0 0 9px var(--ok); }
    body.waiting .live-dot { background: var(--wait); box-shadow: 0 0 11px var(--wait); }
    body.error .live-dot { background: var(--err); box-shadow: 0 0 11px var(--err); }
    body.aurora-off .live-dot { background: var(--text3); box-shadow: none; }
    .tp-tag {
      font-size: 9.5px; font-weight: 700; letter-spacing: .5px; text-transform: uppercase;
      padding: 2px 6px; border-radius: var(--radius-pill);
      color: #34d399; background: rgba(52, 211, 153, 0.14);
      border: 1px solid rgba(52, 211, 153, 0.34);
    }
    .title-actions { justify-self: end; display: flex; align-items: center; gap: 6px; }
    .tb-btn {
      display: inline-flex; align-items: center; gap: 5px; height: 24px; padding: 0 9px;
      border-radius: var(--radius-ctl); border: 1px solid var(--hairline); cursor: pointer;
      background: color-mix(in srgb, var(--text1) 4.5%, transparent); color: var(--text2);
      font: 600 10.8px/1 var(--font-ui); transition: all .15s ease;
    }
    .tb-btn:hover { color: var(--text1); background: color-mix(in srgb, var(--text1) 9%, transparent); }
    .tb-btn[aria-pressed="true"] {
      color: var(--accent); border-color: color-mix(in srgb, var(--accent) 52%, transparent);
      background: color-mix(in srgb, var(--accent) 14%, transparent);
    }

    /* Workspace: Left Sidebar + Main Stage (Chat Column + Open Right Buddy Stage) */
    .workspace { display: grid; grid-template-columns: 252px 1fr; min-height: 0; }
    .sidebar {
      border-right: 1px solid var(--hairline);
      padding: 12px 11px; display: flex; flex-direction: column; gap: 7px;
      background: color-mix(in srgb, var(--surface1) 46%, transparent);
    }
    .sb-section {
      font-size: 9.8px; font-weight: 700; letter-spacing: var(--track-caps); text-transform: uppercase;
      color: var(--text3); padding: 3px 5px 1px; display: flex; justify-content: space-between; align-items: center;
    }

    @keyframes beam-slide { from { transform: translateX(-105%); } to { transform: translateX(225%); } }
    @keyframes pt-aurora-sweep {
      0%   { transform: translateX(-95%); opacity: 0.45; }
      20%  { opacity: 1; }
      80%  { opacity: 1; }
      100% { transform: translateX(195%); opacity: 0.45; }
    }
    @keyframes pt-bloom-breathe {
      0%, 100% { opacity: 0.58; }
      50%      { opacity: 0.96; }
    }
    @keyframes dot-pulse { 0%,100% { transform: scale(.82); opacity: .55; } 50% { transform: scale(1.08); opacity: 1; } }
    @keyframes wait-breathe {
      0%,100% { box-shadow: 0 0 0 1px rgba(245,200,81,.38), 0 0 14px rgba(245,200,81,.12), inset 2px 0 0 var(--wait); }
      50%     { box-shadow: 0 0 0 1px rgba(245,200,81,.70), 0 0 24px rgba(245,200,81,.26), inset 2px 0 0 var(--wait); }
    }

    /* PowerTools-Style Sidebar Task Cards */
    .task-card {
      position: relative; overflow: hidden; isolation: isolate;
      padding: 9px 10px 10px 12px; border-radius: var(--radius-card);
      border: 1px solid var(--hairline);
      background: color-mix(in srgb, var(--text1) 2.6%, transparent);
      box-shadow: inset 0 1px 0 color-mix(in srgb, var(--spec-top) 60%, transparent);
      display: flex; flex-direction: column; gap: 4px;
      transition: all .24s ease;
    }
    .task-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 11.8px; font-weight: 650; color: var(--text1); }
    .tt-l { display: inline-flex; align-items: center; gap: 6px; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .task-sub { font-size: 10.2px; color: var(--text3); display: flex; align-items: center; justify-content: space-between; gap: 5px; padding-left: 12px; }
    .pt-pills { display: inline-flex; align-items: center; gap: 4px; }
    .sub-pill {
      font: 600 9.4px/1 var(--font-mono); padding: 2px 5px; border-radius: 4px;
      background: color-mix(in srgb, var(--text1) 6%, transparent);
      border: 1px solid var(--hairline); color: var(--text2);
    }
    .task-badge { font-size: 8.8px; font-weight: 700; letter-spacing: .06em; padding: 2px 6px; border-radius: var(--radius-pill); white-space: nowrap; }
    .t-dot { width: 6px; height: 6px; border-radius: 50%; flex: none; background: var(--text3); }

    /* RUNNING — Exact PowerTools aurora palette (#29E09E -> #26BDFA -> #7561FA -> #DB70FA) + upward plume */
    .task-card.is-running {
      background: color-mix(in srgb, var(--surface1) 78%, transparent);
      border-color: color-mix(in srgb, #26bdfa 30%, var(--hairline));
    }
    .task-card.is-running .t-dot { background: #29e09e; box-shadow: 0 0 7px #29e09e; }
    .pt-sub-badge {
      font: 700 9.2px/1 var(--font-mono); padding: 2px 6px; border-radius: 999px;
      background: rgba(38, 189, 250, 0.16); color: #26bdfa;
      border: 1px solid rgba(38, 189, 250, 0.38); white-space: nowrap;
    }
    body.light .pt-sub-badge { color: #0284c7; background: rgba(38, 189, 250, 0.14); }
    .pt-dots4 {
      display: inline-grid; grid-template-columns: 3px 3px; gap: 2px; margin-left: 3px; vertical-align: middle;
    }
    .pt-dots4 i {
      width: 3px; height: 3px; border-radius: 50%; display: block;
      background: #29e09e; opacity: 0.85;
    }
    .pt-dots4 i:nth-child(2) { background: #26bdfa; }
    .pt-dots4 i:nth-child(3) { background: #7561fa; }
    .pt-dots4 i:nth-child(4) { background: #db70fa; }
    /* Active PowerTools Sidebar Glow when fxSidebar + tasks zone are ON */
    body.fx-sidebar.zone-tasks:not(.aurora-off) .task-card.is-running {
      border-color: rgba(38, 189, 250, 0.56);
      box-shadow:
        inset 0 1px 0 var(--spec-top),
        0 0 0 1px rgba(41, 224, 158, 0.16),
        0 10px 26px -8px rgba(117, 97, 250, 0.38);
    }
    /* Upward-only volumetric aurora plume inside the running card */
    body.fx-sidebar.zone-tasks:not(.aurora-off) .task-card.is-running::before {
      content: ""; position: absolute; inset: auto 0 0 0; height: 70%; pointer-events: none; z-index: -1;
      background: radial-gradient(92% 100% at 50% 100%,
        rgba(41, 224, 158, 0.30) 0%,
        rgba(38, 189, 250, 0.24) 42%,
        rgba(117, 97, 250, 0.16) 70%,
        rgba(219, 112, 250, 0.08) 86%,
        transparent 100%);
      animation: pt-bloom-breathe 2.6s ease-in-out infinite;
    }
    /* Gliding #29E09E -> #26BDFA -> #7561FA -> #DB70FA bottom-edge aurora filament */
    body.fx-sidebar.zone-tasks:not(.aurora-off) .task-card.is-running::after {
      content: ""; position: absolute; left: 0; bottom: 0; width: 58%; height: 3px; border-radius: 2px; pointer-events: none;
      background: linear-gradient(90deg, transparent, #29e09e 18%, #26bdfa 48%, #7561fa 76%, #db70fa 92%, transparent);
      box-shadow: 0 -2px 12px rgba(38, 189, 250, 0.75);
      animation: pt-aurora-sweep calc(var(--beam-dur) * .72) var(--beam-ease) infinite;
    }
    body.fx-sidebar.zone-tasks:not(.aurora-off) .task-card.is-running .t-dot,
    body.fx-sidebar.zone-tasks:not(.aurora-off) .task-card.is-running .pt-dots4 {
      animation: dot-pulse 1.3s ease-in-out infinite;
    }
    body.error.fx-sidebar.zone-tasks:not(.aurora-off) .task-card.is-running {
      border-color: rgba(244,63,94,.78);
      box-shadow: 0 0 0 1px rgba(244,63,94,.2), 0 8px 26px -8px rgba(244,63,94,.5);
    }
    body.error.fx-sidebar.zone-tasks:not(.aurora-off) .task-card.is-running::before {
      background: radial-gradient(90% 100% at 50% 100%, rgba(244,63,94,.32), transparent 85%);
    }
    body.error.fx-sidebar.zone-tasks:not(.aurora-off) .task-card.is-running::after {
      background: linear-gradient(90deg, transparent, var(--err), #fecdd3, var(--err), transparent);
      animation-duration: 1.25s;
    }

    /* WAITING */
    .task-card.is-waiting { background: rgba(245,200,81,.06); border-color: rgba(245,200,81,.28); }
    .task-card.is-waiting .t-dot { background: var(--wait); box-shadow: 0 0 6px var(--wait); }
    .task-card.is-waiting .task-badge {
      color: #1a1204; background: linear-gradient(180deg, #ffe08a, var(--wait)); letter-spacing: .06em;
    }
    body.fx-sidebar.zone-tasks:not(.aurora-off) .task-card.is-waiting {
      border-color: rgba(245,200,81,.60); animation: wait-breathe 1.9s ease-in-out infinite;
    }
    body.fx-sidebar.zone-tasks:not(.aurora-off) .task-card.is-waiting::after {
      content: ""; position: absolute; left: 0; bottom: 0; width: 48%; height: 2.5px; pointer-events: none;
      background: linear-gradient(90deg, transparent, var(--wait-deep), #fef3c7, var(--wait), transparent);
      animation: pt-aurora-sweep 2.9s ease-in-out infinite;
    }

    /* IDLE / DONE */
    .task-card.is-idle {
      opacity: .56; background: transparent; box-shadow: none;
      border-color: color-mix(in srgb, var(--hairline) 80%, transparent);
    }
    .task-card.is-idle .task-badge { background: color-mix(in srgb, var(--text1) 7%, transparent); color: var(--text3); }
    .task-card.is-done .ic { color: var(--ok); }

    .sb-meta {
      margin-top: auto; padding: 9px 10px; border-radius: var(--radius-card);
      background: color-mix(in srgb, var(--text1) 3.5%, transparent);
      border: 1px solid var(--hairline); font-size: 10.2px; color: var(--text3); line-height: 1.48;
    }
    .sb-meta strong { color: var(--text2); display: flex; align-items: center; justify-content: space-between; margin-bottom: 3px; }
    .sb-meta code { font: 9.6px var(--font-mono); color: var(--accent); }

    /* Main Stage: Left Chat+Placed-Studio Column + Right Open Buddy Stage */
    .main-stage {
      display: grid; grid-template-columns: minmax(0, 668px) 1fr;
      min-height: 0; position: relative;
    }
    .chat-col {
      display: flex; flex-direction: column; justify-content: space-between;
      padding: 14px 20px 15px 22px; min-height: 0; gap: 10px;
    }
    .chat { display: flex; flex-direction: column; gap: 10px; min-height: 0; }
    .msg-user {
      align-self: flex-end; max-width: 88%;
      padding: 8px 13px; border-radius: 13px 13px 4px 13px;
      font-size: 12.2px; line-height: 1.45; font-weight: 550;
      background: color-mix(in srgb, var(--accent) 16%, transparent);
      border: 1px solid color-mix(in srgb, var(--accent) 30%, transparent);
    }
    .msg-ai {
      display: flex; flex-direction: column; gap: 8px;
      padding: 12px 14px; border-radius: var(--radius-card);
      background: color-mix(in srgb, var(--surface1) 76%, transparent);
      border: 1px solid var(--hairline);
      box-shadow: inset 0 1px 0 var(--spec-top), inset 0 0 0 1px var(--inner-ring);
    }
    .ai-head { display: flex; align-items: center; justify-content: space-between; font-size: 11px; color: var(--text3); }
    .ai-badge {
      font-size: 10px; font-weight: 650; padding: 2.5px 8px; border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--accent) 15%, transparent);
      color: var(--accent); border: 1px solid color-mix(in srgb, var(--accent) 30%, transparent);
    }
    .ai-copy { font-size: 12.2px; line-height: 1.54; color: var(--text2); }
    .ai-copy strong { color: var(--text1); }
    .ai-copy code {
      font: 10.8px/1.35 var(--font-mono); padding: 1px 5px; border-radius: 4px;
      background: color-mix(in srgb, var(--text1) 6%, transparent); border: 1px solid var(--hairline); color: var(--text1);
    }
    .status-strip-inline {
      display: flex; flex-wrap: wrap; gap: 6px; align-items: center;
      padding-top: 2px; font: 600 10.5px/1.3 var(--font-mono);
    }
    .ss-chip {
      display: inline-flex; align-items: center; gap: 5px;
      padding: 3px 8px; border-radius: 6px;
      background: color-mix(in srgb, var(--surface0) 68%, transparent);
      border: 1px solid var(--hairline); color: var(--text2);
    }
    .ss-chip.ok { color: var(--ok); border-color: rgba(52,211,153,.28); }

    /* Chat-to-Mod live synthesis view */
    body.chat-mode #chat-default { display: none; }
    body.chat-mode #chat-builder { display: flex; }
    .cb-user { opacity: 0; transform: translateY(6px); transition: opacity .28s var(--ease-out), transform .28s var(--ease-out); }
    .cb-user.in { opacity: 1; transform: none; }
    .cb-card { opacity: 0; transform: translateY(8px); transition: opacity .32s var(--ease-out), transform .32s var(--ease-out); }
    .cb-card.in { opacity: 1; transform: none; }
    .cb-head-l { display: inline-flex; align-items: center; gap: 6px; color: var(--text2); }
    .cb-head-l .ic { color: var(--accent); }
    .cb-steps { list-style: none; display: flex; flex-direction: column; gap: 6px; font-size: 11.8px; color: var(--text2); }
    .cb-steps li { display: flex; gap: 8px; align-items: flex-start; opacity: .32; transition: opacity .22s ease; }
    .cb-steps li.active, .cb-steps li.done { opacity: 1; }
    .cb-steps code {
      font: 10.5px/1.35 var(--font-mono); padding: 1px 5px; border-radius: 4px;
      background: color-mix(in srgb, var(--text1) 6%, transparent); border: 1px solid var(--hairline); color: var(--text1);
    }
    .cb-ico {
      width: 15px; height: 15px; flex: none; display: grid; place-items: center; border-radius: 50%;
      border: 1px solid var(--hairline-strong); margin-top: 1px;
    }
    .cb-ico .ic { display: none; width: 9.5px; height: 9.5px; stroke-width: 1.9; }
    .cb-spin {
      width: 8.5px; height: 8.5px; border-radius: 50%; border: 1.5px solid color-mix(in srgb, var(--accent) 25%, transparent);
      border-top-color: var(--accent); display: none; animation: cb-rot .7s linear infinite;
    }
    @keyframes cb-rot { to { transform: rotate(360deg); } }
    .cb-steps li.active .cb-spin { display: block; }
    .cb-steps li.done .cb-ico { background: var(--ok); border-color: var(--ok); color: #04130b; }
    .cb-steps li.done .cb-ico .ic { display: block; }
    .code-card {
      border-radius: var(--radius-ctl); overflow: hidden; border: 1px solid var(--hairline);
      background: color-mix(in srgb, var(--surface0) 80%, transparent);
      font-family: var(--font-mono); font-size: 10.4px; line-height: 1.55;
    }
    .code-bar { display: flex; justify-content: space-between; padding: 4px 10px; border-bottom: 1px solid var(--hairline); font-size: 10px; color: var(--text3); }
    .code-body { padding: 7px 10px; color: var(--text2); max-height: 70px; overflow: hidden; white-space: pre; }
    .cb-ok { color: var(--ok); font-weight: 700; }

    /* Native Desktop Placed Studio Card + Quick Dock + Focused Composer Stack */
    .composer-stack { display: flex; flex-direction: column; gap: 7px; margin-top: auto; }

    .placed-card {
      display: flex; flex-direction: column; gap: 6px;
      padding: 8px 11px; border-radius: var(--radius-card);
      background: color-mix(in srgb, var(--surface1) 88%, transparent);
      border: 1px solid color-mix(in srgb, var(--accent) 26%, var(--hairline-strong));
      box-shadow: inset 0 1px 0 var(--spec-top), 0 8px 24px -10px rgba(0,0,0,.42);
      transition: all .2s ease;
    }
    body.aurora-off .placed-card {
      border-color: var(--hairline);
      background: color-mix(in srgb, var(--surface1) 70%, transparent);
    }
    .placed-task-line {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      font: 600 10.6px/1.3 var(--font-mono); color: var(--text3);
      padding-bottom: 4px; border-bottom: 1px solid var(--hairline);
    }
    .ptl-run { color: #38bdf8; font-weight: 700; }
    body.waiting .ptl-run { color: var(--wait); }
    body.error .ptl-run { color: var(--err); }
    .placed-row {
      display: flex; flex-wrap: wrap; align-items: center; gap: 5px;
    }
    .placed-title {
      font-size: 11.8px; font-weight: 700; color: var(--text1);
      display: inline-flex; align-items: center; gap: 5px; margin-right: 2px;
    }
    .placed-dim {
      font-size: 11px; color: var(--text3); margin-right: 3px;
    }
    .tier-pill {
      display: inline-flex; align-items: center; gap: 4px;
      font: 700 10px/1 var(--font-mono); padding: 3px 7px; border-radius: var(--radius-pill);
      background: rgba(251, 191, 36, 0.16); color: #fde68a;
      border: 1px solid rgba(251, 191, 36, 0.42);
    }
    body.light .tier-pill { color: #92400e; background: rgba(245, 158, 11, 0.15); }
    .tier-pill.t2 { background: rgba(192, 132, 252, 0.18); color: #e9d5ff; border-color: rgba(56, 189, 248, 0.5); }
    body.light .tier-pill.t2 { color: #6b21a8; }
    .tier-pill.t3 { background: rgba(250, 204, 21, 0.22); color: #fef08a; border-color: rgba(250, 204, 21, 0.65); }
    body.light .tier-pill.t3 { color: #854d0e; }
    .tier-pill.t4 {
      background: linear-gradient(90deg, rgba(52,211,153,.22), rgba(56,189,248,.22), rgba(192,132,252,.24), rgba(251,191,36,.22));
      color: #ffffff; border-color: rgba(103, 232, 249, 0.72);
    }
    body.light .tier-pill.t4 { color: #0f172a; }

    .placed-btn {
      cursor: pointer; height: 24px; padding: 0 8.5px; border-radius: var(--radius-ctl);
      display: inline-flex; align-items: center; gap: 5px;
      font: 600 11px/1 var(--font-ui); white-space: nowrap;
      background: color-mix(in srgb, var(--text1) 5.5%, transparent);
      color: var(--text2); border: 1px solid var(--hairline-strong);
      transition: all .14s ease;
    }
    .placed-btn:hover {
      background: color-mix(in srgb, var(--text1) 11%, transparent);
      color: var(--text1); transform: translateY(-0.5px);
    }
    .placed-btn:active { transform: translateY(0.5px) scale(0.98); }
    .placed-btn.is-active {
      background: color-mix(in srgb, var(--accent) 18%, transparent);
      color: var(--text1); border-color: color-mix(in srgb, var(--accent) 62%, transparent);
      box-shadow: inset 0 1px 0 rgba(255,255,255,.14);
    }
    .placed-btn.is-on {
      background: rgba(52, 211, 153, 0.15);
      color: #6ee7b7; border-color: rgba(52, 211, 153, 0.44);
    }
    body.light .placed-btn.is-on { color: #047857; background: rgba(16, 185, 129, 0.14); }
    .placed-btn.is-off {
      background: color-mix(in srgb, var(--text1) 3%, transparent);
      color: var(--text3); border-style: dashed;
    }
    .placed-btn.is-tap {
      background: linear-gradient(135deg, color-mix(in srgb, var(--accent) 20%, transparent), color-mix(in srgb, var(--accent2) 20%, transparent));
      color: var(--text1); border-color: color-mix(in srgb, var(--accent) 52%, transparent);
    }
    .placed-btn.is-ms {
      font: 650 10.3px/1 var(--font-mono);
      border-color: rgba(251, 191, 36, 0.38); color: #fde68a;
      background: rgba(251, 191, 36, 0.10);
    }
    body.light .placed-btn.is-ms { color: #92400e; }
    .placed-orb {
      width: 9px; height: 9px; border-radius: 50%; flex: none;
      box-shadow: inset 0 0 0 1px rgba(255,255,255,.32);
    }

    /* Composer Dialog Box */
    .composer {
      position: relative; overflow: hidden;
      border-radius: var(--radius-card); padding: 12px 15px;
      background: color-mix(in srgb, var(--surface1) 88%, transparent);
      border: 1px solid var(--hairline);
      display: flex; justify-content: space-between; align-items: center; gap: 12px;
      transition: border-color 0.28s ease, box-shadow 0.28s ease;
    }
    body.fx-composer.zone-composer:not(.aurora-off) .composer {
      border-color: color-mix(in srgb, var(--accent) 68%, transparent);
      box-shadow: inset 0 1px 0 var(--spec-top), 0 0 28px color-mix(in srgb, var(--accent) 24%, transparent);
    }
    body.fx-composer.zone-composer:not(.aurora-off) .composer::before,
    body.fx-composer.zone-composer:not(.aurora-off) .composer::after {
      content: ""; position: absolute; height: 2.5px; width: 42%; pointer-events: none;
      background: linear-gradient(90deg, transparent, var(--accent), #ffffff, var(--accent2), transparent);
    }
    body.fx-composer.zone-composer:not(.aurora-off) .composer::before { top: 0; left: 0; animation: beam-slide var(--beam-dur) var(--beam-ease) infinite; }
    body.fx-composer.zone-composer:not(.aurora-off) .composer::after  { bottom: 0; left: 0; animation: beam-slide var(--beam-dur) var(--beam-ease) calc(var(--beam-dur) / 2) infinite; }
    body.fx-composer.zone-composer:is(.style-pixel,.style-phosphor):not(.aurora-off) .composer::before,
    body.fx-composer.zone-composer:is(.style-pixel,.style-phosphor):not(.aurora-off) .composer::after {
      height: 3px; background: repeating-linear-gradient(90deg, var(--accent) 0 10px, transparent 10px 14px);
    }
    body.fx-composer.zone-composer.waiting:not(.aurora-off) .composer {
      border-color: rgba(245, 200, 81, 0.78);
      box-shadow: inset 0 1px 0 var(--spec-top), 0 0 30px rgba(245, 200, 81, 0.28);
    }
    body.fx-composer.zone-composer.waiting:not(.aurora-off) .composer::before,
    body.fx-composer.zone-composer.waiting:not(.aurora-off) .composer::after {
      background: linear-gradient(90deg, transparent, var(--wait-deep), #fef3c7, var(--wait), transparent);
    }
    body.fx-composer.zone-composer.error:not(.aurora-off) .composer {
      border-color: rgba(244, 63, 94, 0.82);
      box-shadow: inset 0 1px 0 var(--spec-top), 0 0 30px rgba(244, 63, 94, 0.3);
    }
    body.fx-composer.zone-composer.error:not(.aurora-off) .composer::before,
    body.fx-composer.zone-composer.error:not(.aurora-off) .composer::after {
      background: linear-gradient(90deg, transparent, var(--err), #fecdd3, var(--err), transparent);
      animation-duration: 1.5s;
    }
    .composer-text { font-size: 12.2px; color: var(--text2); min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .composer.typing .composer-text { color: var(--text1); white-space: normal; }
    .composer.typing .composer-text::after {
      content: ""; display: inline-block; width: 1.5px; height: 1.05em;
      margin-left: 1px; vertical-align: -2px; background: var(--accent); animation: caret 1s steps(1) infinite;
    }
    @keyframes caret { 50% { opacity: 0; } }
    .composer-chip {
      font-size: 10px; font-weight: 700; padding: 3.5px 9px; border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--accent) 18%, transparent); color: var(--accent); white-space: nowrap;
    }
    .ui-status-bar {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 1px 6px 0; font: 600 10.2px/1.2 var(--font-mono); color: var(--text3);
      transition: opacity .2s ease;
    }
    .ui-status-bar[hidden] { display: none; }
    .usb-left { color: #29e09e; display: inline-flex; align-items: center; gap: 5px; }
    body.waiting .usb-left { color: var(--wait); }
    body.error .usb-left { color: var(--err); }

    /* Right Buddy Stage & Direct-Click GPU Shader Hitbox + Celebration Canvas */
    .buddy-stage-pane {
      position: relative; pointer-events: none;
      display: flex; flex-direction: column; align-items: flex-end; justify-content: flex-start;
      padding: 14px 16px;
    }
    .stage-callout {
      pointer-events: auto;
      display: inline-flex; flex-direction: column; align-items: flex-end; gap: 4px;
      padding: 7px 11px; border-radius: 10px;
      background: color-mix(in srgb, var(--surface1) 76%, transparent);
      border: 1px solid var(--hairline);
      font-size: 10.5px; color: var(--text2);
      box-shadow: inset 0 1px 0 var(--spec-top);
      transition: opacity .25s ease;
    }
    body.aurora-off .stage-callout { opacity: 0; pointer-events: none; }
    .sc-top { display: inline-flex; align-items: center; gap: 6px; font-weight: 700; color: var(--text1); }
    .sc-sub { font: 500 9.8px/1.3 var(--font-mono); color: var(--text3); }

    #buddy-fx-canvas {
      position: fixed; inset: 0; width: 100%; height: 100%;
      z-index: 15; pointer-events: none;
    }
    #buddy-hitbox {
      position: fixed; z-index: 16; width: 186px; height: 196px;
      border-radius: 26px; cursor: pointer;
      display: flex; align-items: flex-start; justify-content: center;
      transition: transform .12s ease;
    }
    #buddy-hitbox[hidden] { display: none; }
    #buddy-hitbox:hover .buddy-click-hint {
      opacity: 1; transform: translateY(-4px);
    }
    .buddy-click-hint {
      margin-top: -22px; padding: 3px 9px; border-radius: 999px;
      font: 700 10px/1 var(--font-mono); letter-spacing: .03em;
      background: rgba(9, 13, 26, 0.86); color: #fde68a;
      border: 1px solid rgba(251, 191, 36, 0.45);
      box-shadow: 0 6px 18px rgba(0,0,0,.42);
      opacity: 0.88; transition: all .18s ease; pointer-events: none;
      white-space: nowrap;
    }
    body.light .buddy-click-hint { background: rgba(255,255,255,0.92); color: #92400e; }

    /* Optional Slide-Over Advanced Inspector (collapsed by default so Buddy stage stays clean!) */
    .studio-drawer {
      position: fixed; top: 62px; right: 22px; z-index: 30;
      width: 318px; max-height: calc(100vh - 84px); overflow-y: auto;
      padding: 11px 13px; border-radius: 15px;
      display: flex; flex-direction: column; gap: 8px;
      background: rgba(9, 12, 22, 0.92); color: #f4f7ff;
      border: 1px solid rgba(255, 255, 255, 0.14);
      backdrop-filter: blur(22px) saturate(160%); -webkit-backdrop-filter: blur(22px) saturate(160%);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 24px 60px rgba(0, 0, 0, 0.58);
      transform: translateX(calc(100% + 40px)); opacity: 0; pointer-events: none;
      transition: transform .22s var(--ease-out), opacity .2s ease;
    }
    body.drawer-open .studio-drawer { transform: translateX(0); opacity: 1; pointer-events: auto; }
    .st-head { display: flex; justify-content: space-between; align-items: center; padding-bottom: 5px; border-bottom: 1px solid rgba(255,255,255,0.08); }
    .st-title { font-size: 12px; font-weight: 700; color: #f8fafc; display: flex; align-items: center; gap: 6px; }
    .sec { display: flex; flex-direction: column; gap: 4px; }
    .sec-hd {
      font-size: 9.6px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.7px;
      color: #8c9bb8; display: flex; justify-content: space-between; align-items: center;
    }
    .link { cursor: pointer; color: #60a5fa; text-transform: none; letter-spacing: 0; }
    .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
    input[type="range"] { -webkit-appearance: none; appearance: none; width: 100%; height: 4px; border-radius: 999px; background: rgba(255,255,255,0.14); }
    input[type="range"]::-webkit-slider-thumb { -webkit-appearance: none; width: 12px; height: 12px; border-radius: 50%; background: #ffffff; border: 2px solid #60a5fa; cursor: pointer; }
    .swatches { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; }
    .sw { display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: 9px; color: #9aa8c4; }
    .sw input[type="color"] { width: 100%; height: 19px; border: 1px solid rgba(255,255,255,0.18); border-radius: 6px; background: transparent; cursor: pointer; padding: 1px; }
    .cmd-out {
      font-family: var(--font-mono); font-size: 9.5px;
      background: rgba(4, 7, 16, 0.82); color: #93c5fd; padding: 5px 7px; border-radius: 7px;
      border: 1px solid rgba(96, 165, 250, 0.22); word-break: break-all; max-height: 36px; overflow-y: auto;
    }
    .btn {
      cursor: pointer; border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 8px;
      padding: 5.5px 8px; font: 600 10.5px/1 var(--font-ui);
      display: inline-flex; align-items: center; justify-content: center; gap: 5px;
      background: rgba(255, 255, 255, 0.06); color: #e2e8f0; transition: all 0.15s ease;
    }
    .btn:hover { background: rgba(255, 255, 255, 0.11); }
    .btn.icon { width: 24px; height: 24px; padding: 0; display: grid; place-items: center; }
    .btn.primary { background: linear-gradient(135deg, #60a5fa, #818cf8); color: #060914; border: none; font-weight: 700; }
    .toast { font-size: 10px; color: #34d399; min-height: 12px; }

    /* Celebratory Glass Toast (centered in calm stage space, never overlaps chat or studio) */
    .glass-toast {
      position: fixed; left: 592px; top: 344px; z-index: 45; transform: translate(-50%, -8px); opacity: 0;
      display: inline-flex; align-items: center; gap: 8px; height: 34px; padding: 0 15px 0 12px; border-radius: 999px;
      font: 650 12.2px/1 var(--font-ui); color: var(--text1); pointer-events: none;
      background: color-mix(in srgb, var(--surface1) 86%, transparent);
      backdrop-filter: blur(18px) saturate(160%); -webkit-backdrop-filter: blur(18px) saturate(160%);
      border: 1px solid color-mix(in srgb, var(--accent) 45%, var(--hairline-strong));
      box-shadow: inset 0 1px 0 var(--spec-top), 0 12px 32px -8px rgba(0,0,0,.55);
      transition: opacity .25s var(--ease-out), transform .25s var(--ease-out);
    }
    .glass-toast .ic { color: #fbbf24; }
    .glass-toast.in { opacity: 1; transform: translate(-50%, 0); }

    /* Simulated Demo Click Ring (for crystal-clear video walkthroughs) */
    .demo-cursor {
      position: fixed; z-index: 60; width: 28px; height: 28px; margin: -14px 0 0 -14px;
      border-radius: 50%; border: 2.2px solid #fde047;
      background: rgba(253, 224, 71, 0.22);
      box-shadow: 0 0 16px rgba(250, 204, 21, 0.65);
      pointer-events: none; opacity: 0; transform: scale(0.5);
      transition: left .24s var(--ease-out), top .24s var(--ease-out), opacity .15s ease, transform .18s ease;
    }
    .demo-cursor.visible { opacity: 1; transform: scale(1); }
    .demo-cursor.clicking { transform: scale(0.72); background: rgba(56, 189, 248, 0.42); border-color: #ffffff; }
  </style>
</head>
<body class="fx-bg fx-composer fx-sidebar fx-buddy zone-composer zone-tasks">
  <svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="em-bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#0d1326"/><stop offset="1" stop-color="#05070f"/>
      </linearGradient>
      <linearGradient id="em-ring-a" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#38bdf8"/>
        <stop offset=".45" stop-color="#818cf8"/>
        <stop offset=".78" stop-color="#f472b6"/>
        <stop offset="1" stop-color="#fbbf24"/>
      </linearGradient>
      <linearGradient id="em-spec" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity=".32"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/>
      </linearGradient>
    </defs>

    <symbol id="aurora-emblem" viewBox="0 0 20 20">
      <path d="M10 0C17.4 0 20 2.6 20 10S17.4 20 10 20 0 17.4 0 10 2.6 0 10 0Z" fill="url(#em-bg)"/>
      <path d="M10 0C17.4 0 20 2.6 20 10S17.4 20 10 20 0 17.4 0 10 2.6 0 10 0Z" fill="url(#em-spec)"/>
      <path d="M10 .5C17 .5 19.5 3 19.5 10S17 19.5 10 19.5 .5 17 .5 10 3 .5 10 .5Z" fill="none" stroke="#e0f2fe" stroke-opacity=".28" stroke-width=".7"/>
      <circle cx="10" cy="10" r="6.1" fill="none" stroke="url(#em-ring-a)" stroke-width="2.1"/>
      <path d="M5.4 6.2 A6.1 6.1 0 0 1 14.8 6.4" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width=".65" stroke-linecap="round"/>
      <circle cx="10" cy="10" r="4.3" fill="#080d1c" stroke="#cbd5e1" stroke-opacity=".22" stroke-width=".5"/>
      <circle cx="10.4" cy="9.6" r="1.0" fill="#e0f2fe"/>
    </symbol>

    <symbol id="i-paw" viewBox="0 0 12 12">
      <ellipse cx="6" cy="7.9" rx="2.6" ry="2.1" fill="currentColor" stroke="none"/>
      <circle cx="3.1" cy="4.8" r="1.15" fill="currentColor" stroke="none"/>
      <circle cx="5.0" cy="3.2" r="1.15" fill="currentColor" stroke="none"/>
      <circle cx="7.0" cy="3.2" r="1.15" fill="currentColor" stroke="none"/>
      <circle cx="8.9" cy="4.8" r="1.15" fill="currentColor" stroke="none"/>
    </symbol>
    <symbol id="i-mods" viewBox="0 0 12 12">
      <rect x="1.4" y="1.8" width="9.2" height="8.4" rx="1.6"/>
      <path d="M4.6 1.8v8.4"/>
    </symbol>
    <symbol id="i-gear" viewBox="0 0 12 12">
      <circle cx="6" cy="6" r="2.1"/>
      <path d="M6 1.2v1.3M6 9.5v1.3M1.2 6h1.3M9.5 6h1.3M2.6 2.6l.9.9M8.5 8.5l.9.9M9.4 2.6l-.9.9M3.5 8.5l-.9.9"/>
    </symbol>
    <symbol id="i-crown" viewBox="0 0 12 12">
      <path d="M1.5 9.2 2.4 3.8 5.0 6.2 6 3.0 7.0 6.2 9.6 3.8 10.5 9.2Z" fill="currentColor" fill-opacity=".28"/>
    </symbol>
    <symbol id="i-star" viewBox="0 0 12 12">
      <path d="M6 1.1 7.45 4.2 10.8 4.65 8.35 7.0 8.95 10.35 6 8.75 3.05 10.35 3.65 7.0 1.2 4.65 4.55 4.2Z" fill="currentColor" stroke="none"/>
    </symbol>
    <symbol id="i-reset" viewBox="0 0 12 12">
      <path d="M2.4 4.4A4.2 4.2 0 1 1 2.2 7.2"/><path d="M2.1 1.9v2.7h2.7"/>
    </symbol>
    <symbol id="i-left" viewBox="0 0 12 12"><path d="M7.6 2.4 4 6l3.6 3.6"/><path d="M4.3 6h5.5"/></symbol>
    <symbol id="i-right" viewBox="0 0 12 12"><path d="M4.4 2.4 8 6l-3.6 3.6"/><path d="M2.2 6h5.5"/></symbol>
    <symbol id="i-run"      viewBox="0 0 12 12"><path d="M4 2.5v7l5.5-3.5z" fill="currentColor" stroke="none"/></symbol>
    <symbol id="i-tool"     viewBox="0 0 12 12"><circle cx="6" cy="6" r="2"/><path d="M6 1v1.6M6 9.4V11M1 6h1.6M9.4 6H11M2.5 2.5l1.1 1.1M8.4 8.4l1.1 1.1M2.5 9.5l1.1-1.1M8.4 3.6l1.1-1.1"/></symbol>
    <symbol id="i-wait"     viewBox="0 0 12 12"><circle cx="6" cy="6" r="4.6"/><path d="M6 3.4V6l1.8 1.2"/></symbol>
    <symbol id="i-err"      viewBox="0 0 12 12"><path d="M6 1.6 11 10.4H1z"/><path d="M6 5v2.4M6 8.9v.1"/></symbol>
    <symbol id="i-check"    viewBox="0 0 12 12"><path d="M2.4 6.4 4.9 8.8 9.8 3.4"/></symbol>
    <symbol id="i-spark"    viewBox="0 0 12 12"><path d="M6 1 7.2 4.8 11 6 7.2 7.2 6 11 4.8 7.2 1 6 4.8 4.8z" fill="currentColor" stroke="none"/></symbol>
    <symbol id="i-close"    viewBox="0 0 12 12"><path d="M3 3l6 6M9 3 3 9"/></symbol>
    <symbol id="i-glass"    viewBox="0 0 12 12"><rect x="1.5" y="1.5" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="4" width="6.5" height="6.5" rx="1.6" fill="currentColor" fill-opacity=".18"/></symbol>
    <symbol id="i-copy"     viewBox="0 0 12 12"><rect x="4" y="4" width="6.5" height="6.5" rx="1.4"/><path d="M8 4V2.8A1.3 1.3 0 0 0 6.7 1.5H2.8A1.3 1.3 0 0 0 1.5 2.8v3.9A1.3 1.3 0 0 0 2.8 8H4"/></symbol>
    <symbol id="i-download" viewBox="0 0 12 12"><path d="M6 1.5v6.2M3.4 5.2 6 7.8l2.6-2.6M2 10.5h8"/></symbol>
    <symbol id="i-chat"     viewBox="0 0 12 12"><path d="M2 2.5h8a1 1 0 0 1 1 1v4.6a1 1 0 0 1-1 1H5.4L3 10.8V9.1H2a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1z"/><path d="M6 4.3v2.6M4.7 5.6h2.6"/></symbol>
    <symbol id="i-sun"      viewBox="0 0 12 12"><circle cx="6" cy="6" r="2.2"/><path d="M6 .8v1.3M6 9.9v1.3M.8 6h1.3M9.9 6h1.3M2.3 2.3l.9.9M8.8 8.8l.9.9M2.3 9.7l.9-.9M8.8 3.2l.9-.9"/></symbol>
    <symbol id="i-file"     viewBox="0 0 12 12"><path d="M3 1.5h4l2.5 2.5v6.5H3z"/><path d="M7 1.5V4h2.5"/></symbol>
    <symbol id="i-sliders"  viewBox="0 0 12 12"><path d="M2 3h8M2 6h8M2 9h8"/><circle cx="4.5" cy="3" r="1.2" fill="currentColor"/><circle cx="7.8" cy="6" r="1.2" fill="currentColor"/><circle cx="5.2" cy="9" r="1.2" fill="currentColor"/></symbol>
  </svg>

  <div id="stage" class="stage"></div>

  <div class="desktop-shell">
    <header class="titlebar">
      <div class="tb-left">
        <div class="traffic"><span class="t-r"></span><span class="t-y"></span><span class="t-g"></span></div>
        <span class="ws-pill">claude-aurora-mod</span>
      </div>

      <div class="title-pill" id="title-pill">
        <svg class="emblem" aria-label="Claude Aurora"><use href="#aurora-emblem"/></svg>
        <span class="tp-brand">Claude Aurora</span>
        <span class="tp-ver">v3.7.0</span>
        <span class="tp-sep" aria-hidden="true"></span>
        <span class="live-dot"></span>
        <span id="brand-name" class="tp-preset">Apple Liquid Glass</span>
        <span id="brand-tag" class="tp-tag" hidden>Update-Safe</span>
      </div>

      <div class="title-actions">
        <button id="btn-state-cycle" class="tb-btn" title="Cycle task state (running / tool / waiting / error)">
          <svg class="ic sm"><use href="#i-run"/></svg><span id="lbl-state-btn">State: Run</span>
        </button>
        <button id="btn-chat-mode" class="tb-btn" data-demo="chat-builder" aria-pressed="false" title="Conversational Chat-to-Mod &amp; Chat-to-Buddy Demo">
          <svg class="ic sm"><use href="#i-chat"/></svg><span>Chat to Mod</span>
        </button>
        <button id="btn-drawer" class="tb-btn" aria-pressed="false" title="Fine-tune Colors, Glass &amp; Export JSON">
          <svg class="ic sm"><use href="#i-sliders"/></svg><span>Inspector</span>
        </button>
      </div>
    </header>

    <div class="workspace">
      <aside class="sidebar">
        <div class="sb-section"><span>Running Sessions</span><span id="sb-live-pill" style="color:#34d399">2 active</span></div>

        <div class="task-card is-running" id="sb-card-run">
          <div class="task-top">
            <span class="tt-l"><span class="t-dot"></span>githubupdate</span>
            <span style="display:inline-flex;align-items:center;gap:4px">
              <span class="pt-sub-badge" id="sb-run-badge">2 sub</span>
              <span class="pt-dots4" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
            </span>
          </div>
          <div class="task-sub">
            <span>claude-aurora-mod · Bash</span>
            <span class="tnum" id="sb-steps-pill" style="color:var(--text2);font-weight:600">148 steps</span>
          </div>
        </div>

        <div class="task-card is-waiting" id="sb-card-wait">
          <div class="task-top">
            <span class="tt-l"><span class="t-dot"></span>shader-audit-pass</span>
            <span class="task-badge">WAIT · APPROVE</span>
          </div>
          <div class="task-sub">
            <span class="pt-pills"><span class="sub-pill">1 sub</span><span class="sub-pill">32 steps</span></span>
            <span>AskUser</span>
          </div>
        </div>

        <div class="sb-section" style="margin-top:4px"><span>Idle / Finished</span><span>2 quiet</span></div>

        <div class="task-card is-idle">
          <div class="task-top"><span class="tt-l"><span class="t-dot"></span>docs-typography</span><span class="task-badge">IDLE</span></div>
          <div class="task-sub"><span>Calm · 0% GPU</span><span>4m</span></div>
        </div>

        <div class="task-card is-idle is-done">
          <div class="task-top"><span class="tt-l"><svg class="ic sm"><use href="#i-check"/></svg>plugin-validate</span><span class="task-badge">DONE</span></div>
          <div class="task-sub"><span>0 errors · 0 warnings</span><span>9m</span></div>
        </div>

        <div class="sb-meta">
          <strong><span>Update-Safe User Folders</span><span style="color:#34d399">v3.7</span></strong>
          <div><code>~/.claude/aurora-themes/</code></div>
          <div><code>~/.claude/aurora-buddies/</code></div>
          <div style="margin-top:2px">Survives every <code>claude plugin update</code>.</div>
        </div>
      </aside>

      <div class="main-stage">
        <main class="chat-col">
          <div class="chat" id="chat-default">
            <div class="msg-user">Use the 1-click Quick Dock above the prompt — toggle Bg / Chat / Sidebar / Buddy independently, or click Bongo Cat directly!</div>
            <div class="msg-ai">
              <div class="ai-head">
                <span>Claude Aurora · Desktop Placed UI + GPU Shader</span>
                <span class="ai-badge" id="zone-badge">Zone: composer-tasks</span>
              </div>
              <div class="ai-copy">
                <strong>Claude Aurora v3.7.0</strong> gives you an always-ready <strong>Quick Dock</strong> right above your prompt: toggle <strong>Bg</strong>, <strong>Chat</strong>, <strong>Sidebar</strong>, and <strong>Buddy</strong> independently, browse 100+ themes in <strong>Mod Library</strong>, pick built-in or update-safe custom companions in <strong>Buddy Gallery</strong>, and click your Buddy directly to unlock <strong>10 / 100 / 200 / 500</strong> celebration tiers!
              </div>
              <div class="status-strip-inline">
                <span class="ss-chip ok"><svg class="ic sm"><use href="#i-check"/></svg>0px Blur Low-Memory Default</span>
                <span class="ss-chip" id="chip-buddy-status"><svg class="ic sm"><use href="#i-paw"/></svg>Bongo Cat · 8 taps</span>
                <span class="ss-chip" id="chip-fx-status">Bg:ON · Chat:ON · Sidebar:ON · Buddy:ON</span>
              </div>
            </div>
          </div>

          <div class="chat" id="chat-builder" hidden>
            <div class="msg-user cb-user" id="cb-user"></div>
            <div class="msg-ai cb-card" id="cb-card">
              <div class="ai-head">
                <span class="cb-head-l"><svg class="ic"><use href="#i-spark"/></svg>Claude · Live Mod &amp; Buddy Synthesis</span>
                <span class="ai-badge tnum" id="cb-timer">0.0s</span>
              </div>
              <ol class="cb-steps">
                <li data-step="1"><span class="cb-ico"><span class="cb-spin"></span><svg class="ic"><use href="#i-check"/></svg></span>
                  <span class="cb-txt"><code>validate-theme.mjs</code> WCAG AA &amp; SVG audit → <b id="cb-problems">…</b></span></li>
                <li data-step="2"><span class="cb-ico"><span class="cb-spin"></span><svg class="ic"><use href="#i-check"/></svg></span>
                  <span class="cb-txt">Saved update-safe <code id="cb-path">~/.claude/aurora-themes/cyber-rain.json</code></span></li>
                <li data-step="3"><span class="cb-ico"><span class="cb-spin"></span><svg class="ic"><use href="#i-check"/></svg></span>
                  <span class="cb-txt">Wrote <code>.activate.json</code> <span class="cb-ts tnum" id="cb-ts"></span>
                  → <b>Hot-applied live (zero reload)</b></span></li>
              </ol>
              <div class="code-card cb-json" id="cb-json" hidden>
                <div class="code-bar"><span><svg class="ic sm"><use href="#i-file"/></svg> <span id="cb-json-name">cyber-rain.json</span></span><span class="cb-ok">0 problems</span></div>
                <div class="code-body" id="cb-json-body"></div>
              </div>
            </div>
          </div>

          <div class="composer-stack">
            <!-- Native Claude Desktop Placed Card: Quick Dock + Clean 3-Row Home + Drill-Down Tabs -->
            <section class="placed-card" id="placed-studio" aria-label="Claude Aurora Placed Studio"></section>

            <div class="composer" id="composer-box">
              <span class="composer-text" id="composer-hint">Click [✦ Aurora], [Mods], [Buddies], or click Bongo Cat on the right…</span>
              <span class="composer-chip" id="composer-chip">liquid · composer-tasks</span>
            </div>
            <div class="ui-status-bar" id="ui-status-bar">
              <span class="usb-left" id="ui-status-text">● claude-aurora-mod · 2 sub · 148 steps · Bash</span>
              <span>$.ui.status · live</span>
            </div>
          </div>
        </main>

        <div class="buddy-stage-pane">
          <div class="stage-callout" id="stage-callout">
            <div class="sc-top"><svg class="ic sm"><use href="#i-paw"/></svg><span id="sc-buddy-title">Interactive GPU Buddy</span></div>
            <div class="sc-sub" id="sc-buddy-tier">Milestones: 10 · 100 · 200 · 500</div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- GPU-Shader-Faithful Celebration Overlay Canvas & Direct Mouse Hitbox -->
  <canvas id="buddy-fx-canvas"></canvas>
  <div id="buddy-hitbox" role="button" tabindex="0" aria-label="Click Buddy directly to tap and celebrate milestones">
    <span class="buddy-click-hint" id="buddy-hint-pill">✦ Click Buddy · +1</span>
  </div>
  <div id="demo-cursor" class="demo-cursor" aria-hidden="true"></div>

  <div class="glass-toast" id="glass-toast" role="status" aria-live="polite">
    <svg class="ic"><use href="#i-star"/></svg><span></span>
  </div>

  <!-- Optional Slide-Over Inspector for Fine Sliders & JSON Export -->
  <aside class="studio-drawer" id="studio-drawer">
    <div class="st-head">
      <div class="st-title">
        <svg class="emblem sm"><use href="#aurora-emblem"/></svg>
        <span>Fine Inspector &amp; Export</span>
      </div>
      <div style="display:flex;gap:5px">
        <button id="btn-glass" class="btn icon" title="Preview pure Backdrop"><svg class="ic"><use href="#i-glass"/></svg></button>
        <button id="btn-drawer-close" class="btn icon" title="Close Inspector"><svg class="ic"><use href="#i-close"/></svg></button>
      </div>
    </div>

    <div class="row2">
      <div class="sec">
        <div class="sec-hd"><span>Blur</span><span id="lbl-blur">0px</span></div>
        <input id="rng-blur" type="range" min="0" max="32" step="1" value="0" />
      </div>
      <div class="sec">
        <div class="sec-hd"><span>Glass</span><span id="lbl-op">72%</span></div>
        <input id="rng-op" type="range" min="20" max="88" step="2" value="72" />
      </div>
    </div>

    <div class="sec">
      <div class="sec-hd"><span>Custom Hex Colors</span><span id="clear-colors" class="link">Reset</span></div>
      <div class="swatches">
        <label class="sw">Accent<input id="col-accent" type="color" value="#60a5fa" /></label>
        <label class="sw">Beam 1<input id="col-b1" type="color" value="#60a5fa" /></label>
        <label class="sw">Beam 2<input id="col-b2" type="color" value="#c084fc" /></label>
        <label class="sw">Wait<input id="col-wait" type="color" value="#f5c851" /></label>
        <label class="sw">Tint<input id="col-tint" type="color" value="#080b14" /></label>
      </div>
    </div>

    <div class="sec">
      <div class="sec-hd"><span>Chat-to-Mod Recipes</span><span id="chatmod-status" class="tnum">ready</span></div>
      <div class="row2">
        <button class="btn" data-recipe="cyber-rain">Cyber Rain</button>
        <button class="btn" data-recipe="swiss-titanium">Swiss Warm</button>
      </div>
    </div>

    <div class="sec">
      <div class="cmd-out" id="cmd-out"></div>
      <div class="row2">
        <button id="btn-copy" class="btn primary"><svg class="ic"><use href="#i-copy"/></svg> Copy /aurora</button>
        <button id="btn-download" class="btn"><svg class="ic"><use href="#i-download"/></svg> Export .json</button>
      </div>
      <div class="toast" id="toast"></div>
    </div>
  </aside>

  <script>
${bundledEngine}
  </script>
  <script>
    const {
      BUILTIN_PRESETS,
      configForPreset,
      resolveThemePreset,
      buildScene,
      DEFAULT_CONFIG,
      ECO_PRESET_OVERRIDES,
      BEAM_STYLES,
      GLOW_ZONES,
      ATMOSPHERE_STYLES,
      SPEED_MODES,
      CORE_STYLES,
      CREATE_SWATCHES,
      isEffectOn,
      withEffectToggle,
      exportConfigJson,
      makeColors,
    } = window.AuroraEngine;

    const PRELOADED_THEMES = ${JSON.stringify(preloadedThemes)};
    const PRELOADED_BUDDIES = ${JSON.stringify(preloadedBuddies)};

    const QS = new URLSearchParams(location.search);
    if (QS.get('capture') === 'gif') document.body.classList.add('capture');
    const DEMO_TS = Number(QS.get('demoTs')) || null;

    let customThemes = { ...PRELOADED_THEMES };
    let customBuddies = { ...PRELOADED_BUDDIES };
    let state = {
      ...DEFAULT_CONFIG,
      companion: QS.get('buddy') || 'bongocat',
    };

    let studioOpen = QS.get('open') === '1';
    let studioTab = QS.get('tab') || 'browse'; // 'browse' | 'mods' | 'buddies' | 'settings' | 'create'
    let modFilter = 'all'; // 'all' | 'builtin' | 'custom' | 'dark' | 'light'
    let modPage = 0;
    const MODS_PAGE_SIZE = 6;

    let previewMode = 'working';
    let burstCounter = 250025;
    let demoRun = 0;

    let buddyTap = {
      count: QS.has('taps') ? Number(QS.get('taps')) : 8,
      seq: 0,
      paw: 'left',
    };

    const BUILTIN_BUDDIES = [
      { id: 'bongocat', label: 'Bongo Cat' },
      { id: 'pikachu', label: 'Pikachu' },
      { id: 'umbreon', label: 'Umbreon' },
      { id: 'gengar', label: 'Gengar' },
      { id: 'eevee', label: 'Eevee' },
      { id: 'none', label: 'None' },
    ];

    function buddyDisplayName(id) {
      if (!id || id === 'none') return 'Off';
      const b = BUILTIN_BUDDIES.find(x => x.id === id);
      if (b) return b.label;
      if (id === 'custom') return customThemes[state.preset]?.customBuddy?.label || 'Theme Buddy';
      if (customBuddies[id]) return customBuddies[id].label;
      return id;
    }

    function milestoneTierFor(count) {
      if (count >= 500) return { tier: 4, name: 'Celestial Supernova', threshold: 500, next: Math.ceil((count + 1) / 500) * 500, cls: 't4' };
      if (count >= 200) return { tier: 3, name: 'Solar Crown', threshold: 200, next: 500, cls: 't3' };
      if (count >= 100) return { tier: 2, name: 'Neon Prism', threshold: 100, next: 200, cls: 't2' };
      if (count >= 10)  return { tier: 1, name: 'Golden Spark', threshold: 10, next: 100, cls: 't1' };
      return { tier: 0, name: 'Starter Paw', threshold: 0, next: 10, cls: 't0' };
    }

    function crossedMilestone(prev, next) {
      if (prev < 500 && next >= 500) return 4;
      if (prev >= 500 && Math.floor(prev / 500) < Math.floor(next / 500)) return 4;
      if (prev < 200 && next >= 200) return 3;
      if (prev < 100 && next >= 100) return 2;
      if (prev < 10 && next >= 10) return 1;
      return 0;
    }

    function hexToRgbTuple(hex) {
      const h = (hex || '#080b14').replace('#', '');
      return parseInt(h.slice(0,2),16) + ', ' + parseInt(h.slice(2,4),16) + ', ' + parseInt(h.slice(4,6),16);
    }

    const STYLE_CLASSES = ['style-industrial','style-pixel','style-swiss','style-phosphor','style-nordic'];
    function styleClassFor(cfg) {
      const a = cfg.atmosphere, b = cfg.beamStyle;
      if (a === 'industrial' || b === 'industrial') return 'style-industrial';
      if (a === 'pixel'      || b === 'pixel')      return 'style-pixel';
      if (a === 'swiss'      || b === 'swiss')      return 'style-swiss';
      if (a === 'phosphor'   || b === 'phosphor')   return 'style-phosphor';
      if (a === 'nordic'     || b === 'frost')      return 'style-nordic';
      return null;
    }

    function iconSvg(id, cls = 'ic sm') {
      return '<svg class="' + cls + '"><use href="#' + id + '"/></svg>';
    }

    function escapeHtml(s) {
      return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function buildModCatalog(filter) {
      const builtinItems = BUILTIN_PRESETS.map(p => ({
        id: p.id,
        label: p.shortLabel.replace(/^[^A-Za-z0-9]+/, '').trim() || p.label,
        fullLabel: p.label,
        mode: p.mode,
        beamA: p.scene.beamA,
        beamB: p.scene.beamB,
        isCustom: false,
      }));
      const customItems = Object.values(customThemes).map(c => {
        const res = resolveThemePreset(c.id, customThemes);
        return {
          id: c.id,
          label: '★ ' + c.label,
          fullLabel: c.label,
          mode: res.mode,
          beamA: res.scene.beamA,
          beamB: res.scene.beamB,
          isCustom: true,
        };
      });
      const all = [...builtinItems, ...customItems];
      if (filter === 'builtin') return builtinItems;
      if (filter === 'custom') return customItems;
      if (filter === 'dark') return all.filter(m => m.mode === 'dark');
      if (filter === 'light') return all.filter(m => m.mode === 'light');
      return all;
    }

    function cycleValue(arr, cur) {
      const idx = arr.indexOf(cur);
      return arr[(idx + 1) % arr.length];
    }

    function isEcoActive(cfg) {
      return cfg.speed === 'still' && cfg.glassBlur === 0;
    }

    // ── Position Buddy Hitbox over exact SVG PIKA (1385, 805) coordinates ──
    function svgToScreen(sx, sy) {
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 820;
      const zoom = Math.max(vw / 1600, vh / 1000);
      return {
        x: (sx - 800) * zoom + vw * 0.5,
        y: (sy - 500) * zoom + vh * 0.5,
        zoom,
      };
    }

    function syncBuddyHitbox() {
      const hb = document.getElementById('buddy-hitbox');
      const buddyActive = state.enabled && isEffectOn(state, 'buddy') && state.companion !== 'none';
      hb.hidden = !buddyActive;
      if (!buddyActive) return;
      const pt = svgToScreen(1385, 805);
      const w = Math.round(196 * pt.zoom);
      const h = Math.round(212 * pt.zoom);
      hb.style.width = w + 'px';
      hb.style.height = h + 'px';
      hb.style.left = Math.round(pt.x - w / 2) + 'px';
      hb.style.top = Math.round(pt.y - h * 0.52) + 'px';

      const info = milestoneTierFor(buddyTap.count);
      const bName = buddyDisplayName(state.companion);
      document.getElementById('buddy-hint-pill').textContent =
        info.tier > 0
          ? '★ Tier ' + info.tier + ' · ' + bName + ' (' + buddyTap.count + ')'
          : '✦ Click ' + bName + ' · ' + buddyTap.count + '/' + info.next;
    }

    // ── Render Native Claude Desktop Placed Studio Card ──
    function renderPlacedStudio() {
      const root = document.getElementById('placed-studio');
      if (!state.enabled) {
        root.innerHTML =
          '<div class="placed-row">' +
          '<button class="placed-btn" id="act-power-on">○ Aurora OFF · Turn On</button>' +
          '<span class="placed-dim">Zero background RAM/CPU — click to restore saved setup</span>' +
          '</div>';
        document.getElementById('act-power-on').onclick = () => {
          state = { ...state, enabled: true };
          showGlassToast('Claude Aurora turned ON');
          renderAll();
        };
        return;
      }

      const resolved = resolveThemePreset(state.preset, customThemes);
      const fxBg = isEffectOn(state, 'background');
      const fxChat = isEffectOn(state, 'composer');
      const fxSide = isEffectOn(state, 'sidebar');
      const fxBuddy = isEffectOn(state, 'buddy') && state.companion !== 'none';
      const bName = buddyDisplayName(state.companion);
      const totalMods = BUILTIN_PRESETS.length + Object.keys(customThemes).length;
      const tierInfo = milestoneTierFor(buddyTap.count);

      const showTaskStrip = fxSide && (state.glowZone === 'composer-tasks' || state.glowZone === 'tasks' || state.glowZone === 'all');
      const effMode = state.reactive ? previewMode : 'working';
      const taskTextMap = {
        working: '● Main Dialog  [RUNNING] · Bash · 148 steps · 2 sub',
        tool:    '▸ Main Dialog  [TOOL] · pytest · 149 steps · 2 sub',
        waiting: '◐ shader-audit-pass  [WAITING] · AskUser · 32 steps · 1 sub',
        error:   '✕ Main Dialog  [ERROR] · exit 1 · 148 steps',
      };
      const taskLineHtml = showTaskStrip
        ? '<div class="placed-task-line"><span class="ptl-run">' + taskTextMap[effMode] + '</span><span>Placed · Desktop</span></div>'
        : '';

      // Collapsed 1-Row Quick Dock
      if (!studioOpen) {
        root.innerHTML =
          taskLineHtml +
          '<div class="placed-row">' +
          '<button class="placed-btn is-active" id="dock-open">✦ Aurora</button>' +
          '<button class="placed-btn" id="dock-mods">' + iconSvg('i-mods') + ' Mods</button>' +
          '<button class="placed-btn" id="dock-buddies">' + iconSvg('i-paw') + ' Buddies</button>' +
          '<button class="placed-btn" id="dock-create">✦ Create</button>' +
          '<button class="placed-btn is-on" id="dock-power">● ON</button>' +
          (fxBuddy
            ? '<button class="placed-btn is-tap" id="dock-tap">✦ ' + escapeHtml(bName) + ' · Tap ' + buddyTap.count + (tierInfo.tier > 0 ? ' · ★T' + tierInfo.tier : '') + '</button>'
            : '') +
          '</div>';

        document.getElementById('dock-open').onclick = () => { studioOpen = true; studioTab = 'browse'; renderAll(); };
        document.getElementById('dock-mods').onclick = () => { studioOpen = true; studioTab = 'mods'; modPage = 0; renderAll(); };
        document.getElementById('dock-buddies').onclick = () => { studioOpen = true; studioTab = 'buddies'; renderAll(); };
        document.getElementById('dock-create').onclick = () => { studioOpen = true; studioTab = 'create'; renderAll(); };
        document.getElementById('dock-power').onclick = () => { state = { ...state, enabled: false }; showGlassToast('Claude Aurora turned OFF (0% overhead)'); renderAll(); };
        const dt = document.getElementById('dock-tap');
        if (dt) dt.onclick = () => window.tapBuddy(1);
        return;
      }

      // Tab: Mod Library (mods)
      if (studioTab === 'mods') {
        const catalog = buildModCatalog(modFilter);
        const totalPages = Math.max(1, Math.ceil(catalog.length / MODS_PAGE_SIZE));
        modPage = Math.min(Math.max(0, modPage), totalPages - 1);
        const items = catalog.slice(modPage * MODS_PAGE_SIZE, (modPage + 1) * MODS_PAGE_SIZE);
        const filters = [
          { id: 'all', label: 'All (' + totalMods + ')' },
          { id: 'builtin', label: 'Built-in (' + BUILTIN_PRESETS.length + ')' },
          { id: 'custom', label: '★ My Mods (' + Object.keys(customThemes).length + ')' },
          { id: 'dark', label: 'Dark' },
          { id: 'light', label: 'Light' },
        ];

        root.innerHTML =
          taskLineHtml +
          '<div class="placed-row">' +
          '<span class="placed-title">' + iconSvg('i-mods') + ' Mod Library</span>' +
          '<span class="placed-dim">' + escapeHtml(resolved.label) + ' (' + resolved.mode + ')</span>' +
          '<button class="placed-btn" id="tab-back-home">' + iconSvg('i-left') + ' Home</button>' +
          '<button class="placed-btn" id="tab-go-create">✦ Create</button>' +
          '<button class="placed-btn" id="tab-close">✕</button>' +
          '</div>' +
          '<div class="placed-row">' +
          filters.map(f =>
            '<button class="placed-btn' + (modFilter === f.id ? ' is-active' : '') + '" data-mod-filter="' + f.id + '">' +
            (modFilter === f.id ? '✓ ' : '') + escapeHtml(f.label) + '</button>'
          ).join('') +
          '</div>' +
          '<div class="placed-row">' +
          items.map(m =>
            '<button class="placed-btn' + (state.preset === m.id ? ' is-active' : '') + '" data-preset="' + m.id + '">' +
            '<span class="placed-orb" style="background:linear-gradient(135deg,' + m.beamA + ',' + m.beamB + ')"></span>' +
            (state.preset === m.id ? '✓ ' : '') + escapeHtml(m.label) + '</button>'
          ).join('') +
          '</div>' +
          '<div class="placed-row">' +
          '<button class="placed-btn" id="mods-prev">' + iconSvg('i-left') + ' Prev</button>' +
          '<span class="placed-dim">Page ' + (modPage + 1) + ' / ' + totalPages + ' (' + catalog.length + ' mods)</span>' +
          '<button class="placed-btn" id="mods-next">Next ' + iconSvg('i-right') + '</button>' +
          '</div>';

        document.getElementById('tab-back-home').onclick = () => { studioTab = 'browse'; renderAll(); };
        document.getElementById('tab-go-create').onclick = () => { studioTab = 'create'; renderAll(); };
        document.getElementById('tab-close').onclick = () => { studioOpen = false; renderAll(); };
        root.querySelectorAll('[data-mod-filter]').forEach(b => {
          b.onclick = () => { modFilter = b.dataset.modFilter; modPage = 0; renderAll(); };
        });
        root.querySelectorAll('[data-preset]').forEach(b => {
          b.onclick = () => {
            const keepCompanion = state.companion;
            const keepEffects = state.effects;
            const next = configForPreset(b.dataset.preset, customThemes, state.reactive);
            state = {
              ...next,
              companion: next.companion !== 'none' ? next.companion : keepCompanion,
              ...(keepEffects ? { effects: keepEffects } : {}),
            };
            renderAll();
          };
        });
        document.getElementById('mods-prev').onclick = () => { modPage = modPage > 0 ? modPage - 1 : totalPages - 1; renderAll(); };
        document.getElementById('mods-next').onclick = () => { modPage = (modPage + 1) % totalPages; renderAll(); };
        return;
      }

      // Tab: Buddy Gallery (buddies)
      if (studioTab === 'buddies') {
        const tierBadge = tierInfo.tier > 0
          ? '<span class="tier-pill ' + tierInfo.cls + '">★ Tier ' + tierInfo.tier + ' · ' + tierInfo.threshold + '+ (' + tierInfo.name + ')</span>'
          : '<span class="tier-pill">Next: 10</span>';

        root.innerHTML =
          taskLineHtml +
          '<div class="placed-row">' +
          '<span class="placed-title">' + iconSvg('i-paw') + ' Buddy Gallery</span>' +
          '<span class="placed-dim">' + escapeHtml(fxBuddy ? bName : 'Off') + ' · ' + buddyTap.count + ' taps</span>' +
          tierBadge +
          '<button class="placed-btn" id="tab-back-home">' + iconSvg('i-left') + ' Home</button>' +
          '<button class="placed-btn ' + (fxBuddy ? 'is-on' : 'is-off') + '" id="buddy-toggle">' + (fxBuddy ? '● ON' : '○ OFF') + '</button>' +
          '<button class="placed-btn" id="tab-close">✕</button>' +
          '</div>' +
          '<div class="placed-row">' +
          BUILTIN_BUDDIES.map(b => {
            const active = (b.id === 'none' ? !fxBuddy || state.companion === 'none' : fxBuddy && state.companion === b.id);
            return '<button class="placed-btn' + (active ? ' is-active' : '') + '" data-select-buddy="' + b.id + '">' +
              (active ? '✓ ' : '') + escapeHtml(b.label) + '</button>';
          }).join('') +
          Object.values(customBuddies).map(cb => {
            const active = fxBuddy && state.companion === cb.id;
            return '<button class="placed-btn' + (active ? ' is-active' : '') + '" data-select-buddy="' + cb.id + '">' +
              (active ? '✓ ' : '') + '★ ' + escapeHtml(cb.label) + '</button>';
          }).join('') +
          '</div>' +
          '<div class="placed-row">' +
          '<button class="placed-btn is-tap" id="act-tap-1">✦ Tap +1</button>' +
          '<button class="placed-btn is-ms" data-ms="10">★ 10 Spark</button>' +
          '<button class="placed-btn is-ms" data-ms="100">★ 100 Prism</button>' +
          '<button class="placed-btn is-ms" data-ms="200">' + iconSvg('i-crown') + ' 200 Crown</button>' +
          '<button class="placed-btn is-ms" data-ms="500">✦ 500 Supernova</button>' +
          '<button class="placed-btn" id="act-tap-reset">' + iconSvg('i-reset') + ' Reset Taps</button>' +
          '<button class="placed-btn" id="act-buddy-tip">+ Create Buddy Tip</button>' +
          '</div>';

        document.getElementById('tab-back-home').onclick = () => { studioTab = 'browse'; renderAll(); };
        document.getElementById('tab-close').onclick = () => { studioOpen = false; renderAll(); };
        document.getElementById('buddy-toggle').onclick = () => toggleEffectKey('buddy');
        root.querySelectorAll('[data-select-buddy]').forEach(b => {
          b.onclick = () => {
            const id = b.dataset.selectBuddy;
            if (id === 'none') {
              state = withEffectToggle({ ...state, companion: 'none' }, 'buddy', false);
            } else {
              state = withEffectToggle({ ...state, companion: id }, 'buddy', true);
            }
            renderAll();
          };
        });
        document.getElementById('act-tap-1').onclick = () => window.tapBuddy(1);
        root.querySelectorAll('[data-ms]').forEach(b => {
          b.onclick = () => window.jumpToMilestone(Number(b.dataset.ms));
        });
        document.getElementById('act-tap-reset').onclick = () => {
          buddyTap = { count: 0, seq: 0, paw: 'left' };
          activeCelebration = null;
          showGlassToast('Reset Buddy tap counter to 0');
          renderAll();
        };
        document.getElementById('act-buddy-tip').onclick = () => {
          showGlassToast('Ask Claude in chat — saved update-safe to ~/.claude/aurora-buddies/<id>.json!');
        };
        return;
      }

      // Tab: Style & Motion (settings)
      if (studioTab === 'settings') {
        root.innerHTML =
          taskLineHtml +
          '<div class="placed-row">' +
          '<span class="placed-title">' + iconSvg('i-gear') + ' Style &amp; Motion</span>' +
          '<span class="placed-dim">' + escapeHtml(resolved.label) + ' (' + resolved.mode + ')</span>' +
          '<button class="placed-btn" id="tab-back-home">' + iconSvg('i-left') + ' Home</button>' +
          '<button class="placed-btn" id="tab-go-mods">' + iconSvg('i-mods') + ' Mods (' + totalMods + ')</button>' +
          '<button class="placed-btn" id="tab-close">✕</button>' +
          '</div>' +
          '<div class="placed-row">' +
          '<button class="placed-btn" id="cyc-sky">Style:' + state.atmosphere + '</button>' +
          '<button class="placed-btn" id="cyc-beam">Beam:' + state.beamStyle + '</button>' +
          '<button class="placed-btn" id="cyc-speed">Speed:' + state.speed + '</button>' +
          '<button class="placed-btn" id="cyc-glass">Glass:' + state.glassBlur + 'px/' + Math.round(state.glassOpacity * 100) + '%</button>' +
          '</div>' +
          '<div class="placed-row">' +
          '<button class="placed-btn" id="cyc-zone">Zone:' + state.glowZone + '</button>' +
          '<button class="placed-btn" id="cyc-buddy">Buddy:' + escapeHtml(bName) + '</button>' +
          '<button class="placed-btn" id="cyc-core">Core:' + state.core + '</button>' +
          '<button class="placed-btn" id="cyc-reactive">Reactive:' + (state.reactive ? 'on' : 'off') + '</button>' +
          '<button class="placed-btn" id="cyc-state">State:' + previewMode + '</button>' +
          '</div>';

        document.getElementById('tab-back-home').onclick = () => { studioTab = 'browse'; renderAll(); };
        document.getElementById('tab-go-mods').onclick = () => { studioTab = 'mods'; renderAll(); };
        document.getElementById('tab-close').onclick = () => { studioOpen = false; renderAll(); };
        document.getElementById('cyc-sky').onclick = () => { state = { ...state, atmosphere: cycleValue(ATMOSPHERE_STYLES, state.atmosphere) }; renderAll(); };
        document.getElementById('cyc-beam').onclick = () => { state = { ...state, beamStyle: cycleValue(BEAM_STYLES, state.beamStyle) }; renderAll(); };
        document.getElementById('cyc-speed').onclick = () => { state = { ...state, speed: cycleValue(SPEED_MODES, state.speed) }; renderAll(); };
        document.getElementById('cyc-glass').onclick = () => {
          const steps = [0, 8, 16, 24];
          const nb = cycleValue(steps, steps.includes(state.glassBlur) ? state.glassBlur : 0);
          state = { ...state, glassBlur: nb, glassOpacity: nb === 0 ? 0.72 : 0.62 };
          renderAll();
        };
        document.getElementById('cyc-zone').onclick = () => { state = { ...state, glowZone: cycleValue(GLOW_ZONES, state.glowZone) }; renderAll(); };
        document.getElementById('cyc-buddy').onclick = () => {
          const ids = ['bongocat', 'doubao', 'deepseek', 'pikachu', 'umbreon', 'gengar', 'eevee', 'none'];
          const nextId = cycleValue(ids, state.companion);
          state = withEffectToggle({ ...state, companion: nextId }, 'buddy', nextId !== 'none');
          renderAll();
        };
        document.getElementById('cyc-core').onclick = () => { state = { ...state, core: cycleValue(CORE_STYLES, state.core) }; renderAll(); };
        document.getElementById('cyc-reactive').onclick = () => { state = { ...state, reactive: !state.reactive }; renderAll(); };
        document.getElementById('cyc-state').onclick = () => cyclePreviewState();
        return;
      }

      // Tab: Create / Edit Mod (create)
      if (studioTab === 'create') {
        const starters = ['apple-glass', 'braun-industrial', 'pixel-craft', 'swiss-bauhaus', 'crt-phosphor', 'nordic-frost'];
        const activeAcc = (state.customColors?.accent || '').toLowerCase();

        root.innerHTML =
          taskLineHtml +
          '<div class="placed-row">' +
          '<span class="placed-title">✦ Create / Edit Mod</span>' +
          '<span class="placed-dim">' + escapeHtml(resolved.label) + '</span>' +
          '<button class="placed-btn" id="tab-back-home">' + iconSvg('i-left') + ' Home</button>' +
          '<button class="placed-btn is-on" id="act-save-mod">Save Mod</button>' +
          '<button class="placed-btn" id="act-chat-synth">' + iconSvg('i-chat') + ' Chat-to-Mod Demo</button>' +
          '<button class="placed-btn" id="tab-close">✕</button>' +
          '</div>' +
          '<div class="placed-row">' +
          starters.map(id => {
            const p = BUILTIN_PRESETS.find(x => x.id === id);
            if (!p) return '';
            const short = p.shortLabel.replace(/^[^A-Za-z0-9]+/, '').trim();
            return '<button class="placed-btn' + (state.preset === id ? ' is-active' : '') + '" data-starter="' + id + '">' +
              (state.preset === id ? '✓ ' : '') + escapeHtml(short) + '</button>';
          }).join('') +
          '</div>' +
          '<div class="placed-row">' +
          CREATE_SWATCHES.map(sw =>
            '<button class="placed-btn' + (activeAcc === sw.accent ? ' is-active' : '') + '" data-swatch="' + sw.id + '">' +
            '<span class="placed-orb" style="background:' + sw.accent + '"></span>' + escapeHtml(sw.label) + '</button>'
          ).join('') +
          '<button class="placed-btn" id="act-surprise">✦ Surprise Mix</button>' +
          '</div>';

        document.getElementById('tab-back-home').onclick = () => { studioTab = 'browse'; renderAll(); };
        document.getElementById('tab-close').onclick = () => { studioOpen = false; renderAll(); };
        root.querySelectorAll('[data-starter]').forEach(b => {
          b.onclick = () => {
            const next = configForPreset(b.dataset.starter, customThemes, state.reactive);
            state = { ...next, companion: state.companion, ...(state.effects ? { effects: state.effects } : {}) };
            renderAll();
          };
        });
        root.querySelectorAll('[data-swatch]').forEach(b => {
          b.onclick = () => {
            const sw = CREATE_SWATCHES.find(s => s.id === b.dataset.swatch);
            if (!sw) return;
            state = {
              ...state,
              customColors: { ...(state.customColors || {}), accent: sw.accent, beamPrimary: sw.beamPrimary, beamSecondary: sw.beamSecondary },
            };
            renderAll();
          };
        });
        document.getElementById('act-surprise').onclick = () => {
          const bases = BUILTIN_PRESETS.slice(0, 9);
          const base = bases[Math.floor(Math.random() * bases.length)];
          const sw = CREATE_SWATCHES[Math.floor(Math.random() * CREATE_SWATCHES.length)];
          state = {
            ...configForPreset(base.id, customThemes, state.reactive),
            companion: state.companion === 'none' ? 'bongocat' : state.companion,
            customColors: { accent: sw.accent, beamPrimary: sw.beamPrimary, beamSecondary: sw.beamSecondary },
          };
          showGlassToast('Surprise Mix: ' + base.label + ' + ' + sw.label);
          renderAll();
        };
        document.getElementById('act-save-mod').onclick = () => {
          const idx = Object.keys(customThemes).length + 1;
          const id = 'my-aurora-' + idx;
          const res = resolveThemePreset(state.preset, customThemes);
          customThemes[id] = {
            id,
            label: 'My Aurora #' + idx,
            basePreset: res.base.id,
            mode: res.mode,
            config: { ...state },
          };
          state = { ...state, preset: id };
          showGlassToast('Saved ~/.claude/aurora-themes/' + id + '.json (update-safe!)');
          renderAll();
        };
        document.getElementById('act-chat-synth').onclick = () => window.playChatBuilderDemo('cyber-rain');
        return;
      }

      // Default: Clean 3-Row Studio Home (browse)
      root.innerHTML =
        taskLineHtml +
        '<div class="placed-row">' +
        '<span class="placed-title">✦ Claude Aurora</span>' +
        '<span class="placed-dim">' + escapeHtml(resolved.label) + ' (' + resolved.mode + ')</span>' +
        '<button class="placed-btn is-on" id="home-power">● ON</button>' +
        '<button class="placed-btn' + (isEcoActive(state) ? ' is-active' : '') + '" id="home-eco">' + (isEcoActive(state) ? '✓ Eco' : 'Eco') + '</button>' +
        '<button class="placed-btn" id="home-reset">' + iconSvg('i-reset') + ' Reset</button>' +
        '<button class="placed-btn" id="home-close">✕</button>' +
        '</div>' +
        '<div class="placed-row">' +
        '<button class="placed-btn" id="go-mods">' + iconSvg('i-mods') + ' Mods (' + totalMods + ')</button>' +
        '<button class="placed-btn" id="go-buddies">' + iconSvg('i-paw') + ' Buddies</button>' +
        '<button class="placed-btn" id="go-settings">' + iconSvg('i-gear') + ' Style &amp; Motion</button>' +
        '<button class="placed-btn" id="go-create">✦ Create</button>' +
        (fxBuddy
          ? '<button class="placed-btn is-tap" id="home-tap">✦ ' + escapeHtml(bName) + ' · Tap ' + buddyTap.count + (tierInfo.tier > 0 ? ' · ★T' + tierInfo.tier : '') + '</button>'
          : '') +
        '</div>' +
        '<div class="placed-row">' +
        '<button class="placed-btn ' + (fxBg ? 'is-on' : 'is-off') + '" id="fx-background">' + (fxBg ? '● Bg' : '○ Bg') + '</button>' +
        '<button class="placed-btn ' + (fxChat ? 'is-on' : 'is-off') + '" id="fx-composer">' + (fxChat ? '● Chat' : '○ Chat') + '</button>' +
        '<button class="placed-btn ' + (fxSide ? 'is-on' : 'is-off') + '" id="fx-sidebar">' + (fxSide ? '● Sidebar' : '○ Sidebar') + '</button>' +
        '<button class="placed-btn ' + (fxBuddy ? 'is-on' : 'is-off') + '" id="fx-buddy">' +
          (fxBuddy ? '● Buddy:' + escapeHtml(bName) : '○ Buddy') + '</button>' +
        '</div>';

      document.getElementById('home-power').onclick = () => { state = { ...state, enabled: false }; showGlassToast('Claude Aurora turned OFF'); renderAll(); };
      document.getElementById('home-eco').onclick = () => {
        if (isEcoActive(state)) {
          state = { ...state, speed: 'calm', glassBlur: 0, glassOpacity: 0.72 };
          showGlassToast('Restored calm motion');
        } else {
          state = { ...state, ...ECO_PRESET_OVERRIDES, companion: state.companion };
          showGlassToast('0fps Static Eco Mode ON');
        }
        renderAll();
      };
      document.getElementById('home-reset').onclick = () => {
        state = { ...DEFAULT_CONFIG, companion: 'bongocat' };
        showGlassToast('Reset to Apple Liquid Glass');
        renderAll();
      };
      document.getElementById('home-close').onclick = () => { studioOpen = false; renderAll(); };
      document.getElementById('go-mods').onclick = () => { studioTab = 'mods'; modPage = 0; renderAll(); };
      document.getElementById('go-buddies').onclick = () => { studioTab = 'buddies'; renderAll(); };
      document.getElementById('go-settings').onclick = () => { studioTab = 'settings'; renderAll(); };
      document.getElementById('go-create').onclick = () => { studioTab = 'create'; renderAll(); };
      const ht = document.getElementById('home-tap');
      if (ht) ht.onclick = () => window.tapBuddy(1);

      document.getElementById('fx-background').onclick = () => toggleEffectKey('background');
      document.getElementById('fx-composer').onclick = () => toggleEffectKey('composer');
      document.getElementById('fx-sidebar').onclick = () => toggleEffectKey('sidebar');
      document.getElementById('fx-buddy').onclick = () => toggleEffectKey('buddy');
    }

    function toggleEffectKey(key) {
      const currentlyOn = key === 'buddy'
        ? isEffectOn(state, 'buddy') && state.companion !== 'none'
        : isEffectOn(state, key);
      let next = withEffectToggle(state, key, !currentlyOn);
      if (key === 'buddy' && !currentlyOn && next.companion === 'none') {
        next = { ...next, companion: 'bongocat' };
      }
      state = next;
      renderAll();
    }

    function applyCssVars(cfg) {
      const resolved = resolveThemePreset(cfg.preset, customThemes);
      const ui = resolved.uiBase.ui;
      const sc = resolved.scene;
      const cc = cfg.customColors || {};
      const accent = cc.accent || resolved.custom?.roles?.accent || ui.roles.accent;
      const accent2 = cc.beamSecondary || sc.beamB;
      const waitCol = cc.waitingColor || sc.waitMain;
      const tint = cc.tint || sc.glassTint;
      const s0 = cc.surface || resolved.custom?.surfaces?.['surface-0'] || ui.anchors['surface-0'];
      const s1 = resolved.custom?.surfaces?.['surface-1'] || ui.anchors['surface-1'];
      const s2 = resolved.custom?.surfaces?.['surface-2'] || ui.anchors['surface-2'];

      const root = document.documentElement.style;
      root.setProperty('--surface0', s0);
      root.setProperty('--surface1', s1);
      root.setProperty('--surface2', s2);
      root.setProperty('--text1', resolved.custom?.surfaces?.['text-primary'] || ui.anchors['text-primary']);
      root.setProperty('--text2', resolved.custom?.surfaces?.['text-secondary'] || ui.anchors['text-secondary']);
      root.setProperty('--text3', resolved.custom?.surfaces?.['text-muted'] || ui.anchors['text-muted']);
      root.setProperty('--accent', accent);
      root.setProperty('--accent2', accent2);
      root.setProperty('--wait', waitCol);
      root.setProperty('--glass-tint', hexToRgbTuple(tint));
      root.setProperty('--glass-opacity', String(cfg.glassOpacity));
      root.setProperty('--glass-blur', cfg.glassBlur + 'px');

      document.body.classList.toggle('aurora-off', !cfg.enabled);
      document.body.classList.toggle('light', cfg.enabled && resolved.mode === 'light');
      const scCls = cfg.enabled ? styleClassFor(cfg) : null;
      STYLE_CLASSES.forEach(c => document.body.classList.toggle(c, c === scCls));

      const isCustom = Object.prototype.hasOwnProperty.call(customThemes, cfg.preset) || Boolean(customBuddies[cfg.companion]);
      document.getElementById('brand-name').textContent = cfg.enabled ? resolved.label : 'Aurora OFF';
      document.getElementById('brand-tag').hidden = !cfg.enabled || !isCustom;

      document.getElementById('col-accent').value = accent;
      document.getElementById('col-b1').value = cc.beamPrimary || sc.beamA;
      document.getElementById('col-b2').value = cc.beamSecondary || sc.beamB;
      document.getElementById('col-wait').value = waitCol;
      document.getElementById('col-tint').value = tint;
    }

    function renderAll() {
      applyCssVars(state);
      const effMode = state.reactive ? previewMode : 'working';
      const z = state.glowZone || 'composer-tasks';
      const fxBg = isEffectOn(state, 'background');
      const fxChat = isEffectOn(state, 'composer');
      const fxSide = isEffectOn(state, 'sidebar');
      const fxBuddy = isEffectOn(state, 'buddy') && state.companion !== 'none';

      document.body.classList.toggle('waiting', effMode === 'waiting');
      document.body.classList.toggle('error', effMode === 'error');
      document.body.classList.toggle('fx-bg', fxBg);
      document.body.classList.toggle('fx-composer', fxChat);
      document.body.classList.toggle('fx-sidebar', fxSide);
      document.body.classList.toggle('fx-buddy', fxBuddy);
      document.body.classList.toggle('zone-composer', z === 'composer-tasks' || z === 'composer' || z === 'all');
      document.body.classList.toggle('zone-tasks',    z === 'composer-tasks' || z === 'tasks'    || z === 'all');
      document.body.classList.toggle('zone-frame',    z === 'frame' || z === 'all');
      document.body.classList.toggle('zone-off',      z === 'off');

      const activeStatuses = effMode === 'error'
        ? ['error', 'waiting']
        : effMode === 'waiting'
          ? ['waiting', 'running']
          : ['running', 'waiting'];

      if (state.enabled) {
        const pureBackdrop = document.body.classList.contains('no-glass');
        const svgCfg = pureBackdrop
          ? state
          : { ...state, glowZone: z === 'frame' || z === 'all' ? 'frame' : 'off' };
        document.getElementById('stage').innerHTML = buildScene({
          mode: effMode,
          burst: effMode === 'waiting' || effMode === 'error' ? burstCounter : undefined,
          config: svgCfg,
          customThemes,
          customBuddies,
          buddyTap: fxBuddy ? buddyTap : undefined,
          activeTasks: activeStatuses,
          taskCards: [
            { status: activeStatuses[0], title: 'githubupdate', subCount: 2, steps: 148, project: 'claude-aurora-mod' },
            { status: activeStatuses[1], title: 'shader-audit-pass', subCount: 1, steps: 32, project: 'Bash' },
          ],
        });
      } else {
        document.getElementById('stage').innerHTML = '';
      }

      const bName = buddyDisplayName(state.companion);
      const tierInfo = milestoneTierFor(buddyTap.count);

      document.getElementById('zone-badge').textContent = 'Zone: ' + z;
      document.getElementById('composer-chip').textContent = state.beamStyle + ' · ' + z;
      document.getElementById('lbl-blur').textContent = state.glassBlur + 'px';
      document.getElementById('lbl-op').textContent = Math.round(state.glassOpacity * 100) + '%';
      document.getElementById('rng-blur').value = String(state.glassBlur);
      document.getElementById('rng-op').value = String(Math.round(state.glassOpacity * 100));

      const stateLabels = { working: 'State: Run', tool: 'State: Tool', waiting: 'State: Wait', error: 'State: Error' };
      document.getElementById('lbl-state-btn').textContent = stateLabels[previewMode] || 'State: Run';
      document.getElementById('sb-run-badge').textContent = effMode === 'error' ? 'ERROR' : effMode === 'waiting' ? 'Waiting' : '2 sub';
      document.getElementById('sb-live-pill').textContent = fxSide ? '2 glowing' : 'glow paused';
      document.getElementById('sb-live-pill').style.color = fxSide ? '#29e09e' : 'var(--text3)';

      const statusBar = document.getElementById('ui-status-bar');
      statusBar.hidden = !state.enabled || !fxSide;
      const statusMap = {
        working: '● claude-aurora-mod · 2 sub · 148 steps · Bash',
        tool:    '● claude-aurora-mod · 2 sub · 149 steps · pytest',
        waiting: '◐ claude-aurora-mod · 2 sub · 148 steps · Approval',
        error:   '✕ claude-aurora-mod · 2 sub · 148 steps · Bash',
      };
      document.getElementById('ui-status-text').textContent = statusMap[effMode];

      document.getElementById('chip-buddy-status').innerHTML =
        iconSvg('i-paw') + escapeHtml(fxBuddy ? bName + ' · ' + buddyTap.count + ' taps' : 'Buddy OFF');
      document.getElementById('chip-fx-status').textContent =
        'Bg:' + (fxBg ? 'ON' : 'OFF') + ' · Chat:' + (fxChat ? 'ON' : 'OFF') +
        ' · Sidebar:' + (fxSide ? 'ON' : 'OFF') + ' · Buddy:' + (fxBuddy ? 'ON' : 'OFF');

      document.getElementById('sc-buddy-title').textContent = fxBuddy
        ? bName + ' · ' + String(buddyTap.count).padStart(4, '0') + ' taps'
        : 'Buddy Paused';
      document.getElementById('sc-buddy-tier').textContent = tierInfo.tier > 0
        ? '★ Tier ' + tierInfo.tier + ': ' + tierInfo.name + ' (Next: ' + tierInfo.next + ')'
        : 'Click Buddy → 10 / 100 / 200 / 500';

      document.getElementById('cmd-out').textContent = '/aurora import ' + exportConfigJson(state);

      renderPlacedStudio();
      syncBuddyHitbox();
    }

    function cyclePreviewState() {
      const order = ['working', 'tool', 'waiting', 'error'];
      previewMode = cycleValue(order, previewMode);
      if (previewMode === 'waiting' || previewMode === 'error') burstCounter += 17;
      renderAll();
    }

    // ── GPU-Shader-Faithful Canvas Overlay for Click Ripples & 10/100/200/500 Milestone Celebrations ──
    const fxCanvas = document.getElementById('buddy-fx-canvas');
    const fxCtx = fxCanvas.getContext('2d');
    let tapRipples = [];
    let activeCelebration = null; // { tier, startMs }

    function resizeCanvas() {
      const dpr = window.devicePixelRatio || 1;
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 820;
      fxCanvas.width = Math.round(vw * dpr);
      fxCanvas.height = Math.round(vh * dpr);
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      syncBuddyHitbox();
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    function drawFourStar(ctx, cx, cy, rOuter, rInner, rot = 0) {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 === 0 ? rOuter : rInner;
        const a = rot + (i * Math.PI) / 4 - Math.PI / 2;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    }

    function drawMiniCrown(ctx, cx, cy, s, rainbow, tSec) {
      ctx.save();
      ctx.translate(cx, cy + Math.sin(tSec * 3.0) * 3.5 * s);
      ctx.beginPath();
      ctx.moveTo(-18 * s, 8 * s);
      ctx.lineTo(-22 * s, -9 * s);
      ctx.lineTo(-9 * s, 0);
      ctx.lineTo(0, -15 * s);
      ctx.lineTo(9 * s, 0);
      ctx.lineTo(22 * s, -9 * s);
      ctx.lineTo(18 * s, 8 * s);
      ctx.closePath();
      if (rainbow) {
        const hue = (tSec * 90) % 360;
        const g = ctx.createLinearGradient(-22 * s, -14 * s, 22 * s, 8 * s);
        g.addColorStop(0, 'hsl(' + hue + ', 95%, 68%)');
        g.addColorStop(0.5, 'hsl(' + ((hue + 110) % 360) + ', 95%, 72%)');
        g.addColorStop(1, 'hsl(' + ((hue + 220) % 360) + ', 95%, 68%)');
        ctx.fillStyle = g;
      } else {
        const g = ctx.createLinearGradient(0, -15 * s, 0, 8 * s);
        g.addColorStop(0, '#fef08a');
        g.addColorStop(0.55, '#facc15');
        g.addColorStop(1, '#d97706');
        ctx.fillStyle = g;
      }
      ctx.shadowColor = rainbow ? '#67e8f9' : '#facc15';
      ctx.shadowBlur = 12 * s;
      ctx.fill();
      ctx.lineWidth = 1.6 * s;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.restore();
    }

    function renderFxFrame(nowMs) {
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 820;
      fxCtx.clearRect(0, 0, vw, vh);

      const buddyActive = state.enabled && isEffectOn(state, 'buddy') && state.companion !== 'none';
      if (!buddyActive) {
        requestAnimationFrame(renderFxFrame);
        return;
      }

      const pt = svgToScreen(1385, 805);
      const pillPt = svgToScreen(1385, 877.5);
      const z = pt.zoom;
      const tSec = nowMs / 1000;
      const tierInfo = milestoneTierFor(buddyTap.count);
      const svgHasCrown = Boolean(document.querySelector('#stage svg [id*="crown"], #stage svg .bt-crown'));
      const svgHasTier = Boolean(document.querySelector('#stage svg [id*="buddy-tier"], #stage svg [id*="milestone"], #stage svg [class*="bt-tier"]'));
      const svgHasOrbit = Boolean(document.querySelector('#stage svg #buddy-tier-supernova, #stage svg .bt-orbit'));

      // 1. Persistent Unlocked Milestone Effects (10 / 100 / 200 / 500)
      if (tierInfo.tier >= 1 && !svgHasTier) {
        // Tier 1+: Golden or Prismatic rim trim on LED counter pill
        fxCtx.save();
        const pw = 88 * z, ph = 26 * z, rx = 13 * z;
        fxCtx.beginPath();
        fxCtx.roundRect(pillPt.x - pw / 2, pillPt.y - ph / 2, pw, ph, rx);
        if (tierInfo.tier >= 4) {
          const hue = (tSec * 80) % 360;
          const pg = fxCtx.createLinearGradient(pillPt.x - pw / 2, pillPt.y, pillPt.x + pw / 2, pillPt.y);
          pg.addColorStop(0, 'hsl(' + hue + ', 95%, 66%)');
          pg.addColorStop(0.5, 'hsl(' + ((hue + 120) % 360) + ', 95%, 70%)');
          pg.addColorStop(1, 'hsl(' + ((hue + 240) % 360) + ', 95%, 66%)');
          fxCtx.strokeStyle = pg;
          fxCtx.shadowColor = '#38bdf8';
          fxCtx.shadowBlur = 12 * z;
          fxCtx.lineWidth = 2.4 * z;
        } else {
          fxCtx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
          fxCtx.shadowColor = 'rgba(250, 204, 21, 0.45)';
          fxCtx.shadowBlur = 8 * z;
          fxCtx.lineWidth = 1.8 * z;
        }
        fxCtx.stroke();
        fxCtx.restore();
      }

      if (tierInfo.tier >= 2 && !svgHasTier) {
        // Tier 2+: Cyan-violet prism aura around Buddy
        fxCtx.save();
        const rAura = 68 * z;
        const ag = fxCtx.createRadialGradient(pt.x, pt.y - 6 * z, rAura * 0.25, pt.x, pt.y - 6 * z, rAura * 1.25);
        ag.addColorStop(0, 'rgba(34, 211, 238, 0.16)');
        ag.addColorStop(0.55, 'rgba(192, 132, 252, 0.14)');
        ag.addColorStop(1, 'rgba(192, 132, 252, 0)');
        fxCtx.fillStyle = ag;
        fxCtx.beginPath();
        fxCtx.arc(pt.x, pt.y - 6 * z, rAura * 1.25, 0, Math.PI * 2);
        fxCtx.fill();
        fxCtx.restore();
      }

      if (tierInfo.tier >= 3 && !svgHasCrown) {
        // Tier 3 (200+): Floating Golden Crown; Tier 4 (500+): Rainbow Shimmering Crown + Twin Orbiting Comets
        drawMiniCrown(fxCtx, pt.x, pt.y - 76 * z, z, tierInfo.tier >= 4, tSec);
      }

      if (tierInfo.tier >= 4 && !svgHasOrbit) {
        // Twin orbiting comet sparks for Tier 4 (500+)
        for (let c = 0; c < 2; c++) {
          const ang = tSec * 2.4 + c * Math.PI;
          const ox = pt.x + Math.cos(ang) * 74 * z;
          const oy = (pt.y - 8 * z) + Math.sin(ang) * 32 * z;
          fxCtx.save();
          fxCtx.fillStyle = c === 0 ? '#67e8f9' : '#f472b6';
          fxCtx.shadowColor = fxCtx.fillStyle;
          fxCtx.shadowBlur = 10 * z;
          drawFourStar(fxCtx, ox, oy, 6.5 * z, 2.2 * z, ang);
          fxCtx.restore();
        }
      }

      // 2. Tactile Click Ripples
      tapRipples = tapRipples.filter(r => nowMs - r.t0 < 720);
      for (const r of tapRipples) {
        const p = (nowMs - r.t0) / 720;
        const alpha = Math.pow(1 - p, 1.6);
        fxCtx.save();
        fxCtx.strokeStyle = 'rgba(103, 232, 249, ' + (alpha * 0.85).toFixed(3) + ')';
        fxCtx.lineWidth = 2.2 * z;
        fxCtx.beginPath();
        fxCtx.arc(r.x, r.y, (14 + p * 86) * z, 0, Math.PI * 2);
        fxCtx.stroke();

        for (let i = 0; i < 4; i++) {
          const a = -2.3 + i * 0.54 + (r.paw === 'right' ? 0.15 : -0.15);
          const sx = r.x + Math.cos(a) * (18 + p * 64) * z;
          const sy = r.y + Math.sin(a) * (18 + p * 64) * z - p * 18 * z;
          fxCtx.fillStyle = 'rgba(253, 224, 71, ' + alpha.toFixed(3) + ')';
          drawFourStar(fxCtx, sx, sy, (6 - p * 4) * z, 2 * z, p * 2);
        }
        fxCtx.restore();
      }

      // 3. Dramatic 2.4-Second Milestone Celebration Bursts (10 / 100 / 200 / 500)
      if (activeCelebration) {
        const age = (nowMs - activeCelebration.startMs) / 1000;
        if (age > 2.4) {
          activeCelebration = null;
        } else {
          const p = age / 2.4;
          const fade = Math.sin(Math.min(1, p * 4.5) * (Math.PI / 2)) * Math.pow(1 - p, 1.15);
          const tier = activeCelebration.tier;
          const cx = pt.x;
          const cy = pt.y - 8 * z;

          fxCtx.save();
          if (tier === 1) {
            // Tier 1 (10 taps — Golden Spark): expanding golden double-ring + 6 radial gold stars + warm flash
            const fg = fxCtx.createRadialGradient(cx, cy, 4, cx, cy, 130 * z);
            fg.addColorStop(0, 'rgba(254, 240, 138, ' + (fade * 0.45).toFixed(3) + ')');
            fg.addColorStop(1, 'rgba(250, 204, 21, 0)');
            fxCtx.fillStyle = fg;
            fxCtx.beginPath(); fxCtx.arc(cx, cy, 130 * z, 0, Math.PI * 2); fxCtx.fill();

            for (let k = 0; k < 2; k++) {
              const rr = (24 + p * (135 + k * 28)) * z;
              fxCtx.strokeStyle = k === 0
                ? 'rgba(254, 240, 138, ' + (fade * 0.95).toFixed(3) + ')'
                : 'rgba(245, 158, 11, ' + (fade * 0.75).toFixed(3) + ')';
              fxCtx.lineWidth = (3.0 - k * 0.8) * z;
              fxCtx.beginPath(); fxCtx.arc(cx, cy, rr, 0, Math.PI * 2); fxCtx.stroke();
            }
            fxCtx.fillStyle = 'rgba(254, 240, 138, ' + Math.min(1, fade * 1.2).toFixed(3) + ')';
            fxCtx.shadowColor = '#facc15'; fxCtx.shadowBlur = 12 * z;
            for (let i = 0; i < 6; i++) {
              const a = (i * Math.PI * 2) / 6 + p * 0.7;
              const dist = (28 + p * 118) * z;
              drawFourStar(fxCtx, cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, 10 * z, 3.4 * z, a);
            }
          } else if (tier === 2) {
            // Tier 2 (100 taps — Neon Prism): dual-spectrum cyan+violet shockwave rings + 8 spinning diamond sparks
            const fg = fxCtx.createRadialGradient(cx, cy, 4, cx, cy, 150 * z);
            fg.addColorStop(0, 'rgba(56, 189, 248, ' + (fade * 0.42).toFixed(3) + ')');
            fg.addColorStop(0.55, 'rgba(192, 132, 252, ' + (fade * 0.28).toFixed(3) + ')');
            fg.addColorStop(1, 'rgba(192, 132, 252, 0)');
            fxCtx.fillStyle = fg;
            fxCtx.beginPath(); fxCtx.arc(cx, cy, 150 * z, 0, Math.PI * 2); fxCtx.fill();

            const r1 = (22 + p * 150) * z;
            const r2 = (14 + p * 116) * z;
            fxCtx.lineWidth = 3.2 * z;
            fxCtx.strokeStyle = 'rgba(34, 211, 238, ' + (fade * 0.95).toFixed(3) + ')';
            fxCtx.beginPath(); fxCtx.arc(cx, cy, r1, 0, Math.PI * 2); fxCtx.stroke();
            fxCtx.strokeStyle = 'rgba(192, 132, 252, ' + (fade * 0.92).toFixed(3) + ')';
            fxCtx.beginPath(); fxCtx.arc(cx, cy, r2, 0, Math.PI * 2); fxCtx.stroke();

            for (let i = 0; i < 8; i++) {
              const a = (i * Math.PI * 2) / 8 - p * 1.6;
              const dist = (30 + p * 132) * z;
              fxCtx.fillStyle = i % 2 === 0
                ? 'rgba(103, 232, 249, ' + Math.min(1, fade * 1.2).toFixed(3) + ')'
                : 'rgba(232, 121, 249, ' + Math.min(1, fade * 1.2).toFixed(3) + ')';
              drawFourStar(fxCtx, cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, 11 * z, 4.2 * z, p * 4);
            }
          } else if (tier === 3) {
            // Tier 3 (200 taps — Solar Crown): triple shockwave + 10-ray golden starburst
            const fg = fxCtx.createRadialGradient(cx, cy, 4, cx, cy, 170 * z);
            fg.addColorStop(0, 'rgba(254, 249, 195, ' + (fade * 0.55).toFixed(3) + ')');
            fg.addColorStop(0.5, 'rgba(250, 204, 21, ' + (fade * 0.28).toFixed(3) + ')');
            fg.addColorStop(1, 'rgba(245, 158, 11, 0)');
            fxCtx.fillStyle = fg;
            fxCtx.beginPath(); fxCtx.arc(cx, cy, 170 * z, 0, Math.PI * 2); fxCtx.fill();

            for (let k = 0; k < 3; k++) {
              const rr = (20 + p * (162 - k * 28)) * z;
              fxCtx.strokeStyle = 'rgba(253, 224, 71, ' + (fade * (0.95 - k * 0.2)).toFixed(3) + ')';
              fxCtx.lineWidth = (3.4 - k * 0.7) * z;
              fxCtx.beginPath(); fxCtx.arc(cx, cy, rr, 0, Math.PI * 2); fxCtx.stroke();
            }
            fxCtx.strokeStyle = 'rgba(254, 240, 138, ' + (fade * 0.9).toFixed(3) + ')';
            fxCtx.lineWidth = 2.4 * z;
            for (let i = 0; i < 10; i++) {
              const a = (i * Math.PI * 2) / 10 + p * 0.5;
              fxCtx.beginPath();
              fxCtx.moveTo(cx + Math.cos(a) * 26 * z, cy + Math.sin(a) * 26 * z);
              fxCtx.lineTo(cx + Math.cos(a) * (72 + p * 105) * z, cy + Math.sin(a) * (72 + p * 105) * z);
              fxCtx.stroke();
              fxCtx.fillStyle = 'rgba(255, 251, 235, ' + Math.min(1, fade * 1.2).toFixed(3) + ')';
              drawFourStar(fxCtx, cx + Math.cos(a) * (44 + p * 116) * z, cy + Math.sin(a) * (44 + p * 116) * z, 9.5 * z, 3.2 * z, a);
            }
          } else {
            // Tier 4 (500 taps — Celestial Supernova): rainbow aurora vortex ring + 12-star supernova + twin comets
            const fg = fxCtx.createRadialGradient(cx, cy, 4, cx, cy, 195 * z);
            fg.addColorStop(0, 'rgba(255, 255, 255, ' + (fade * 0.60).toFixed(3) + ')');
            fg.addColorStop(0.35, 'rgba(56, 189, 248, ' + (fade * 0.36).toFixed(3) + ')');
            fg.addColorStop(0.7, 'rgba(244, 114, 182, ' + (fade * 0.26).toFixed(3) + ')');
            fg.addColorStop(1, 'rgba(168, 85, 247, 0)');
            fxCtx.fillStyle = fg;
            fxCtx.beginPath(); fxCtx.arc(cx, cy, 195 * z, 0, Math.PI * 2); fxCtx.fill();

            // Rainbow vortex segments
            for (let s = 0; s < 12; s++) {
              const hue = (s * 30 + p * 260) % 360;
              const a0 = (s * Math.PI * 2) / 12 + p * 2.2;
              const rr = (30 + p * 168) * z;
              fxCtx.strokeStyle = 'hsla(' + hue + ', 96%, 68%, ' + (fade * 0.96).toFixed(3) + ')';
              fxCtx.lineWidth = 4.2 * z;
              fxCtx.beginPath();
              fxCtx.arc(cx, cy, rr, a0, a0 + 0.42);
              fxCtx.stroke();

              const dist = (32 + p * 154) * z;
              fxCtx.fillStyle = 'hsla(' + ((hue + 40) % 360) + ', 98%, 76%, ' + Math.min(1, fade * 1.25).toFixed(3) + ')';
              drawFourStar(fxCtx, cx + Math.cos(a0) * dist, cy + Math.sin(a0) * dist, 11.5 * z, 3.8 * z, a0 * 2);
            }
          }
          fxCtx.restore();
        }
      }

      requestAnimationFrame(renderFxFrame);
    }
    requestAnimationFrame(renderFxFrame);

    // ── Buddy Tap & Milestone API ──
    window.tapBuddy = function tapBuddy(delta = 1, clickCoords = null) {
      if (!state.enabled) state = { ...state, enabled: true };
      if (!isEffectOn(state, 'buddy') || state.companion === 'none') {
        state = withEffectToggle({ ...state, companion: 'bongocat' }, 'buddy', true);
      }
      const prev = buddyTap.count;
      const nextCount = Math.max(0, prev + delta);
      const nextPaw = buddyTap.paw === 'left' ? 'right' : 'left';
      buddyTap = { count: nextCount, seq: buddyTap.seq + 1, paw: nextPaw };

      const pt = clickCoords || svgToScreen(1385 + (nextPaw === 'left' ? -24 : 24), 815);
      tapRipples.push({ x: pt.x, y: pt.y, paw: nextPaw, t0: performance.now() });

      const crossed = crossedMilestone(prev, nextCount);
      if (crossed > 0) {
        const info = milestoneTierFor(nextCount);
        activeCelebration = { tier: crossed, startMs: performance.now() };
        showGlassToast('Milestone ' + nextCount + '! Tier ' + crossed + ' unlocked: ' + info.name, 2800);
      }
      renderAll();
      return buddyTap;
    };

    window.jumpToMilestone = function jumpToMilestone(target) {
      if (!state.enabled) state = { ...state, enabled: true };
      if (!isEffectOn(state, 'buddy') || state.companion === 'none') {
        state = withEffectToggle({ ...state, companion: 'bongocat' }, 'buddy', true);
      }
      const prev = target - 1;
      buddyTap = { count: prev, seq: buddyTap.seq, paw: buddyTap.paw };
      return window.tapBuddy(1);
    };

    document.getElementById('buddy-hitbox').addEventListener('click', e => {
      window.tapBuddy(1, { x: e.clientX, y: e.clientY });
    });
    document.getElementById('buddy-hitbox').addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); window.tapBuddy(1); }
    });

    // ── Demo Cursor Helper for Automated Showcase Recording ──
    window.demoClickSelector = async function demoClickSelector(sel, holdMs = 180) {
      const el = typeof sel === 'string' ? document.querySelector(sel) : sel;
      if (!el) return false;
      const r = el.getBoundingClientRect();
      const cx = Math.round(r.left + r.width / 2);
      const cy = Math.round(r.top + r.height / 2);
      const cur = document.getElementById('demo-cursor');
      cur.style.left = cx + 'px';
      cur.style.top = cy + 'px';
      cur.classList.add('visible');
      await new Promise(res => setTimeout(res, 190));
      cur.classList.add('clicking');
      el.click();
      await new Promise(res => setTimeout(res, holdMs));
      cur.classList.remove('clicking');
      return true;
    };

    window.hideDemoCursor = function hideDemoCursor() {
      document.getElementById('demo-cursor').classList.remove('visible', 'clicking');
    };

    // ── Titlebar & Inspector Controls ──
    document.getElementById('btn-state-cycle').onclick = () => cyclePreviewState();
    document.getElementById('btn-drawer').onclick = () => {
      const open = document.body.classList.toggle('drawer-open');
      document.getElementById('btn-drawer').setAttribute('aria-pressed', String(open));
    };
    document.getElementById('btn-drawer-close').onclick = () => {
      document.body.classList.remove('drawer-open');
      document.getElementById('btn-drawer').setAttribute('aria-pressed', 'false');
    };
    document.getElementById('btn-glass').onclick = () => { document.body.classList.toggle('no-glass'); renderAll(); };
    document.getElementById('rng-blur').oninput = e => { state = { ...state, glassBlur: Number(e.target.value) }; renderAll(); };
    document.getElementById('rng-op').oninput = e => { state = { ...state, glassOpacity: Number(e.target.value) / 100 }; renderAll(); };

    function setCustomColor(key, val) {
      state = { ...state, customColors: { ...(state.customColors || {}), [key]: val } };
      renderAll();
    }
    document.getElementById('col-accent').oninput = e => setCustomColor('accent', e.target.value);
    document.getElementById('col-b1').oninput = e => setCustomColor('beamPrimary', e.target.value);
    document.getElementById('col-b2').oninput = e => setCustomColor('beamSecondary', e.target.value);
    document.getElementById('col-wait').oninput = e => setCustomColor('waitingColor', e.target.value);
    document.getElementById('col-tint').oninput = e => setCustomColor('tint', e.target.value);
    document.getElementById('clear-colors').onclick = () => {
      const next = { ...state };
      delete next.customColors;
      state = next;
      renderAll();
    };

    function flashToast(msg) {
      const el = document.getElementById('toast');
      el.textContent = msg;
      setTimeout(() => { if (el.textContent === msg) el.textContent = ''; }, 2600);
    }

    function showGlassToast(msg, ms = 2400) {
      const t = document.getElementById('glass-toast');
      t.querySelector('span').textContent = msg;
      t.classList.add('in');
      clearTimeout(showGlassToast._h);
      showGlassToast._h = setTimeout(() => t.classList.remove('in'), ms);
    }

    document.getElementById('btn-copy').onclick = async () => {
      const cmd = document.getElementById('cmd-out').textContent;
      try { await navigator.clipboard.writeText(cmd); flashToast('✓ Copied — paste into Claude Desktop'); }
      catch { flashToast('Copy command from box above'); }
    };

    function cleanConfigFromState(cfg) {
      const out = { ...cfg };
      delete out.preset;
      delete out.effects;
      if (typeof out.glassOpacity === 'number' && Number.isFinite(out.glassOpacity)) {
        out.glassOpacity = Math.round(out.glassOpacity * 100) / 100;
      }
      if (!out.customColors || Object.keys(out.customColors).length === 0) delete out.customColors;
      return out;
    }

    function buildExportableCustomTheme(customDef, overrideId, overrideLabel) {
      const resolved = resolveThemePreset(state.preset, customThemes);
      const id = overrideId || (customDef && customDef.id) || ('custom-' + state.preset.slice(0, 12).replace(/-+$/, ''));
      const label = (overrideLabel || (customDef && customDef.label) || (resolved.label + ' Remix')).slice(0, 48);
      return {
        id,
        label,
        ...(customDef && customDef.description ? { description: customDef.description } : {}),
        basePreset: (customDef && customDef.basePreset) || resolved.base.id,
        mode: (customDef && customDef.mode) || resolved.mode,
        ...(customDef && customDef.roles ? { roles: { ...customDef.roles } } : {}),
        ...(customDef && customDef.surfaces ? { surfaces: { ...customDef.surfaces } } : {}),
        ...(customDef && customDef.sceneColors ? { sceneColors: { ...customDef.sceneColors } } : {}),
        config: cleanConfigFromState(state),
        ...(customDef && customDef.customSvg ? { customSvg: customDef.customSvg } : {}),
        ...(customDef && customDef.customBuddy ? { customBuddy: customDef.customBuddy } : {}),
      };
    }

    document.getElementById('btn-download').onclick = () => {
      const activeCustom = Object.prototype.hasOwnProperty.call(customThemes, state.preset) ? customThemes[state.preset] : null;
      const payload = activeCustom ? buildExportableCustomTheme(activeCustom) : buildExportableCustomTheme(null);
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = payload.id + '.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 0);
      flashToast('✓ Exported ' + payload.id + '.json');
    };

    // ── Chat-to-Mod Live Synthesis Demo ──
    const RECIPES = {
      'cyber-rain': {
        prompt: 'Create a Cyber Rain Night mod — deep slate glass, electric cyan + violet glow on dialog & running tasks — and activate it now',
        def: {
          id: 'cyber-rain', label: 'Cyber Rain Night', mode: 'dark',
          description: 'Deep slate glass, cyan + violet dual beam, warm amber wait pulse',
          basePreset: 'linear-cyber',
          roles: { accent: '#38d9f5', warning: '#f0c451', danger: '#f26476', success: '#4dd698', pro: '#a78bfa' },
          surfaces: { 'surface-0': '#070b15', 'surface-1': '#0d1323', 'surface-2': '#121a2d', 'surface-3': '#162036', 'text-primary': '#f2f8ff', 'text-secondary': '#c3d3ec', 'text-muted': '#8ea1c2' },
          sceneColors: { skyCenter: '#11203a', skyMid: '#0b1324', skyEdge: '#05080f', beamA: '#22d3ee', beamB: '#a78bfa', beamC: '#38bdf8', beamD: '#c084fc', waitMain: '#f5c851', waitHot: '#fef3c7' },
          config: {
            glowZone: 'composer-tasks', beamStyle: 'cyber', atmosphere: 'cybergrid',
            glassBlur: 0, glassOpacity: 0.72,
            customColors: { accent: '#38d9f5', beamPrimary: '#22d3ee', beamSecondary: '#a78bfa', waitingColor: '#f5c851', tint: '#070b15' },
          },
        },
      },
      'swiss-titanium': {
        prompt: 'Make a Swiss Titanium Warm mod — warm titanium paper, signal-orange beam on dialog + tasks — activate it',
        def: {
          id: 'swiss-titanium', label: 'Swiss Titanium Warm', mode: 'light',
          description: 'Warm titanium paper, signal-orange beam, editorial hairlines',
          basePreset: 'swiss-bauhaus',
          roles: { accent: '#c2410c', warning: '#985700', danger: '#c42b1f', success: '#18794e', pro: '#6d3fd6' },
          surfaces: { 'surface-0': '#fafaf7', 'surface-1': '#fdfdfb', 'surface-2': '#ffffff', 'surface-3': '#ffffff', 'text-primary': '#0c0c0b', 'text-secondary': '#3b3b38', 'text-muted': '#5d5c57' },
          sceneColors: { skyCenter: '#ffffff', skyMid: '#f7f5ef', skyEdge: '#eae6dc', beamA: '#d4572a', beamB: '#8a8f98', beamC: '#e07a4f', beamD: '#a3a8b0', waitMain: '#d99a1e', waitHot: '#fcd34d' },
          config: {
            glowZone: 'composer-tasks', beamStyle: 'swiss', atmosphere: 'swiss',
            glassBlur: 0, glassOpacity: 0.78,
            customColors: { accent: '#c2410c', beamPrimary: '#d4572a', beamSecondary: '#8a8f98', waitingColor: '#d99a1e', tint: '#fafaf7' },
          },
        },
      },
    };

    function auditRecipe(def) {
      try {
        const s = def.surfaces;
        const modeKey = def.mode === 'light' ? 'light' : 'dark';
        const { problems } = makeColors({
          label: def.label, only: modeKey,
          roles: def.roles,
          [modeKey]: { gray: { anchors: {
            'surface-0': s['surface-0'], 'surface-1': s['surface-1'], 'surface-2': s['surface-2'], 'surface-3': s['surface-3'],
            'text-primary': s['text-primary'], 'text-secondary': s['text-secondary'], 'text-muted': s['text-muted'] } } },
        });
        return problems;
      } catch (e) { return ['make-colors: ' + ((e && e.message) || e)]; }
    }

    const sleep = ms => new Promise(r => setTimeout(r, ms));

    function setChatMode(on) {
      document.body.classList.toggle('chat-mode', on);
      document.getElementById('btn-chat-mode').setAttribute('aria-pressed', String(on));
      document.getElementById('chat-builder').hidden = !on;
    }

    async function typeInto(el, text, totalMs, run) {
      const ticks = Math.max(1, Math.round(totalMs / 16));
      const per = Math.max(1, Math.ceil(text.length / ticks));
      for (let i = 0; i <= text.length; i += per) {
        if (run !== demoRun) return false;
        el.textContent = text.slice(0, i);
        await sleep(16);
      }
      el.textContent = text;
      return true;
    }

    window.playChatBuilderDemo = async function playChatBuilderDemo(recipeId = 'cyber-rain') {
      const recipe = RECIPES[recipeId]; if (!recipe) return false;
      const run = ++demoRun;
      const $ = id => document.getElementById(id);
      const def = recipe.def;
      const t0 = performance.now();
      const timer = setInterval(() => { if (run === demoRun) $('cb-timer').textContent = ((performance.now() - t0) / 1000).toFixed(1) + 's'; }, 100);
      $('chatmod-status').textContent = 'synthesising';

      setChatMode(true);
      $('cb-user').classList.remove('in'); $('cb-card').classList.remove('in'); $('cb-json').hidden = true;
      document.querySelectorAll('.cb-steps li').forEach(li => li.classList.remove('active', 'done'));
      $('cb-path').textContent = '~/.claude/aurora-themes/' + def.id + '.json';
      $('cb-problems').textContent = '…'; $('cb-ts').textContent = '';

      const composer = $('composer-box'), hint = $('composer-hint');
      const prevHint = 'Click [✦ Aurora], [Mods], [Buddies], or click Bongo Cat on the right…';
      composer.classList.add('typing');
      if (!(await typeInto(hint, recipe.prompt, 1300, run))) { clearInterval(timer); return false; }
      await sleep(180);
      if (run !== demoRun) { composer.classList.remove('typing'); hint.textContent = prevHint; clearInterval(timer); return false; }
      composer.classList.remove('typing'); hint.textContent = prevHint;
      $('cb-user').textContent = recipe.prompt; $('cb-user').classList.add('in');
      await sleep(220); if (run !== demoRun) { clearInterval(timer); return false; }
      $('cb-card').classList.add('in');

      const steps = [...document.querySelectorAll('.cb-steps li')];
      steps[0].classList.add('active'); await sleep(380);
      const problems = auditRecipe(def);
      $('cb-problems').textContent = problems.length + ' contrast problems';
      steps[0].classList.remove('active'); steps[0].classList.add('done');
      if (run !== demoRun) { clearInterval(timer); return false; }

      steps[1].classList.add('active'); await sleep(420);
      steps[1].classList.remove('active'); steps[1].classList.add('done');
      $('cb-json-name').textContent = def.id + '.json';
      $('cb-json-body').textContent = JSON.stringify({
        id: def.id, label: def.label, basePreset: def.basePreset, mode: def.mode,
        config: { glowZone: def.config.glowZone, beamStyle: def.config.beamStyle },
      }, null, 2);
      $('cb-json').hidden = false;
      if (run !== demoRun) { clearInterval(timer); return false; }

      steps[2].classList.add('active'); await sleep(320);
      const ts = DEMO_TS ?? Date.now();
      $('cb-ts').textContent = '(ts: ' + String(ts).slice(0, 5) + '…)';
      await sleep(180); if (run !== demoRun) { clearInterval(timer); return false; }

      customThemes = { ...customThemes, [def.id]: def };
      state = { ...configForPreset(def.id, customThemes, state.reactive), companion: state.companion };
      renderAll();
      steps[2].classList.remove('active'); steps[2].classList.add('done');
      showGlassToast('Applied custom mod: ' + def.label);
      $('chatmod-status').textContent = 'live · ' + def.id;
      clearInterval(timer);
      return true;
    };

    document.getElementById('btn-chat-mode').onclick = () => {
      const on = !document.body.classList.contains('chat-mode');
      if (on) window.playChatBuilderDemo('cyber-rain');
      else { demoRun++; setChatMode(false); }
    };
    document.querySelectorAll('[data-recipe]').forEach(b => {
      b.onclick = () => window.playChatBuilderDemo(b.dataset.recipe);
    });

    renderAll();
    window.__auroraReady = true;
  </script>
</body>
</html>
`

// Strict tofu-prevention check: verify zero unverified emoji / symbol codepoints in shell HTML
const ALLOWED = new Set([
  0x2500, // ─ (JS section comment line)
  0x25cf, // ●
  0x25d0, // ◐
  0x25cb, // ○
  0x2713, // ✓
  0x2726, // ✦
  0x2715, // ✕
  0x2605, // ★
  0x25b8, // ▸
  0x229e, // ⊞
  0x00b7, // ·
  0x2192, // →
  0x2014, // —
  0x2013, // –
  0x2026, // …
  0x00d7, // ×
])
const shellOnly = html
  .replace(bundledEngine, '')
  .replace(JSON.stringify(preloadedThemes), '')
  .replace(JSON.stringify(preloadedBuddies), '')
const bad = []
for (const ch of shellOnly) {
  const cp = ch.codePointAt(0)
  const risky =
    cp === 0xfe0f ||
    (cp >= 0x1f000 && cp <= 0x1faff) ||
    (cp >= 0x2190 && cp <= 0x2bff) ||
    (cp >= 0x2300 && cp <= 0x23ff)
  if (risky && !ALLOWED.has(cp)) bad.push(`U+${cp.toString(16).toUpperCase()} "${ch}"`)
}
if (bad.length) {
  console.error('Tofu-risk glyphs in preview shell:', [...new Set(bad)].join(', '))
  process.exit(1)
}

const out = resolve(ROOT, 'preview.html')
writeFileSync(out, html, 'utf8')
console.log(`Generated Claude Aurora Studio v3.7.0 at ${out} (${html.length} bytes)`)
