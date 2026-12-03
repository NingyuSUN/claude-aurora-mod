#!/usr/bin/env node
/**
 * Builds the zero-install interactive Claude Aurora Studio (`preview.html`)
 * by bundling the exact TypeScript scene engine, presets and WCAG colour audit
 * from `mods/aurora-studio/hooks/` via esbuild.
 * Styles: Apple Liquid Glass, Braun Industrial, Retro Pixel Craft, Obsidian Eclipse,
 * Linear Prism, Kyoto Washi Light, Swiss Editorial Light, Phosphor Terminal,
 * Nordic Glacier Glass (+ optional Pokémon Celestial pack).
 */

import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const ROOT = resolve(import.meta.dirname, '..')
const MOD_HOOKS = resolve(ROOT, 'mods', 'aurora-studio', 'hooks')

const entrySource = `
export { BUILTIN_PRESETS, configForPreset, resolveThemePreset } from './presets.ts';
export { buildScene } from './scene/index.ts';
export { DEFAULT_CONFIG, BEAM_STYLES, GLOW_ZONES } from './config.ts';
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
  <title>Claude Aurora Studio — Targeted Dialog &amp; Task Glow</title>
  <style>
    :root {
      --surface0: #070a12; --surface1: #0d121f; --surface2: #121828;
      --text1: #f4f7ff; --text2: #c5d1ea; --text3: #8f9fbf;
      --accent: #60a5fa; --accent2: #c084fc;
      --wait: #f5c851; --wait-deep: #d98a2b; --err: #f43f5e; --ok: #4dd698;
      --glass-tint: 8, 11, 20; --glass-opacity: .62; --glass-blur: 20px;

      /* optics */
      --hairline: rgba(255,255,255,.075);
      --hairline-strong: rgba(255,255,255,.14);
      --spec-top: rgba(255,255,255,.13);
      --inner-ring: rgba(255,255,255,.04);
      --shadow-ambient:
        0 1px 1px rgba(0,0,0,.22),
        0 6px 14px -4px rgba(0,0,0,.30),
        0 28px 56px -12px rgba(0,0,0,.48),
        0 64px 120px -24px rgba(0,0,0,.42);

      /* geometry (overridden per style) */
      --radius-shell: 18px; --radius-card: 12px; --radius-ctl: 8px; --radius-pill: 999px;
      --track-ui: -0.005em; --track-caps: .08em;
      --beam-ease: cubic-bezier(.45,0,.25,1); --beam-dur: 3.2s; --beam-steps: none;
      --ease-out: cubic-bezier(.2,.8,.2,1);

      --font-ui: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "Segoe UI", "Helvetica Neue", "DejaVu Sans", "Noto Sans", sans-serif;
      --font-mono: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, "DejaVu Sans Mono", "Noto Sans Mono", monospace;
    }
    body.light {
      --hairline: rgba(20,15,32,.09); --hairline-strong: rgba(20,15,32,.16);
      --spec-top: rgba(255,255,255,.75); --inner-ring: rgba(255,255,255,.5);
      --shadow-ambient: 0 1px 1px rgba(30,25,50,.06), 0 8px 20px -6px rgba(30,25,50,.14), 0 36px 72px -18px rgba(30,25,50,.20);
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%; height: 100%; overflow: hidden;
      background: var(--surface0); color: var(--text1);
      font-family: var(--font-ui); font-feature-settings: "ss01", "cv11"; letter-spacing: var(--track-ui);
      -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility;
    }
    .tnum, .task-badge, .task-sub span:last-child, .sb-section span:last-child, .ai-badge, .composer-chip, #lbl-blur, #lbl-op
      { font-variant-numeric: tabular-nums; }

    /* Micro-icons & liquid-prism emblem */
    .ic {
      width: 12px; height: 12px; flex: none; display: inline-block; vertical-align: -1.5px;
      fill: none; stroke: currentColor; stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round;
    }
    .ic.sm { width: 10px; height: 10px; }
    .emblem { width: 20px; height: 20px; flex: none; display: block; filter: drop-shadow(0 1px 2px rgba(0,0,0,.45)); }
    .emblem.sm { width: 16px; height: 16px; }

    /* Style-adaptive modifiers */
    body.style-industrial {
      --radius-shell: 6px; --radius-card: 4px; --radius-ctl: 3px; --radius-pill: 3px;
      --track-ui: .005em; --track-caps: .14em; --beam-ease: linear; --beam-dur: 2.6s;
      --spec-top: rgba(255,255,255,.07);
    }
    body.style-industrial .task-badge, body.style-industrial .ai-badge, body.style-industrial .composer-chip
      { font-family: var(--font-mono); letter-spacing: .06em; }

    body.style-pixel {
      --radius-shell: 2px; --radius-card: 2px; --radius-ctl: 2px; --radius-pill: 2px;
      --beam-ease: steps(12, end); --beam-dur: 2.0s; --spec-top: rgba(255,255,255,.18);
    }
    body.style-pixel .desktop-shell { box-shadow: inset 0 0 0 1px var(--hairline-strong), 4px 4px 0 rgba(0,0,0,.45); }
    body.style-pixel .task-card, body.style-pixel .composer { box-shadow: inset 0 0 0 1px var(--hairline), 2px 2px 0 rgba(0,0,0,.35); }
    body.style-pixel .task-badge, body.style-pixel .tp-preset { font-family: var(--font-mono); }

    body.style-swiss {
      --radius-shell: 2px; --radius-card: 2px; --radius-ctl: 2px; --radius-pill: 2px;
      --track-ui: -0.012em; --track-caps: .12em; --beam-ease: cubic-bezier(.7,0,.3,1); --beam-dur: 3.6s;
      --font-ui: "Helvetica Neue", "Inter", Arial, "DejaVu Sans", sans-serif;
      --spec-top: transparent; --inner-ring: transparent;
    }
    body.style-swiss .desktop-shell { box-shadow: 0 0 0 1px var(--hairline-strong), 0 30px 60px -20px rgba(0,0,0,.35); }
    body.style-swiss .sb-section { border-top: 1px solid var(--text1); padding-top: 6px; color: var(--text1); }
    body.style-swiss .task-card { border-width: 0 0 1px 0; border-radius: 0; background: transparent; }
    body.style-swiss .msg-ai { border-top: 2px solid var(--text1); border-radius: 0; }

    body.style-phosphor {
      --radius-shell: 4px; --radius-card: 3px; --radius-ctl: 2px; --radius-pill: 3px;
      --font-ui: var(--font-mono); --track-ui: 0; --beam-ease: steps(24, end); --beam-dur: 2.4s;
    }
    body.style-phosphor .desktop-shell::after {
      content: ""; position: absolute; inset: 0; pointer-events: none; border-radius: inherit;
      background: repeating-linear-gradient(0deg, rgba(0,0,0,.16) 0 1px, transparent 1px 3px); mix-blend-mode: multiply;
    }
    body.style-phosphor .task-card.is-running .task-badge,
    body.style-phosphor .ai-badge, body.style-phosphor .composer-chip, body.style-phosphor .tp-preset
      { text-shadow: 0 0 6px color-mix(in srgb, var(--accent) 70%, transparent); }

    body.style-nordic {
      --radius-shell: 22px; --radius-card: 18px; --radius-ctl: 12px;
      --beam-ease: cubic-bezier(.4,0,.2,1); --beam-dur: 4.2s;
      --spec-top: rgba(255,255,255,.22); --inner-ring: rgba(255,255,255,.08);
    }
    body.style-nordic .desktop-shell {
      backdrop-filter: blur(calc(var(--glass-blur) + 8px)) saturate(120%) brightness(1.04);
      -webkit-backdrop-filter: blur(calc(var(--glass-blur) + 8px)) saturate(120%) brightness(1.04);
    }

    .stage { position: fixed; inset: 0; }
    .stage svg { width: 100%; height: 100%; display: block; }
    body.capture .stage svg, body.capture .stage svg * { animation-play-state: paused !important; }

    /* Claude Desktop Shell */
    .desktop-shell {
      position: fixed; inset: 16px; border-radius: var(--radius-shell); overflow: hidden;
      display: grid; grid-template-rows: 42px 1fr;
      background: rgba(var(--glass-tint), var(--glass-opacity));
      backdrop-filter: blur(var(--glass-blur)) saturate(145%);
      -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(145%);
      border: 1px solid var(--hairline);
      box-shadow: inset 0 1px 0 var(--spec-top), inset 0 0 0 1px var(--inner-ring), var(--shadow-ambient);
      transition: opacity .28s ease, border-color .3s ease, border-radius .25s var(--ease-out), box-shadow .3s ease;
    }
    .desktop-shell::before {
      content: ""; position: absolute; inset: 0 0 auto 0; height: 120px; pointer-events: none; z-index: 0;
      background: linear-gradient(180deg, color-mix(in srgb, #fff 5%, transparent), transparent);
      border-radius: inherit;
    }
    .desktop-shell > * { position: relative; z-index: 1; }
    body.zone-frame .desktop-shell {
      border-color: color-mix(in srgb, var(--accent) 46%, var(--hairline));
      box-shadow: inset 0 1px 0 var(--spec-top), inset 0 0 0 1px var(--inner-ring),
                  0 0 0 1px color-mix(in srgb, var(--accent) 18%, transparent),
                  0 0 48px color-mix(in srgb, var(--accent) 16%, transparent), var(--shadow-ambient);
    }
    body.no-glass .desktop-shell { opacity: 0; pointer-events: none; }

    .titlebar {
      display: grid; grid-template-columns: 110px 1fr 130px; align-items: center; padding: 0 14px;
      border-bottom: 1px solid var(--hairline); background: color-mix(in srgb, var(--surface1) 42%, transparent);
      transition: padding-right .24s ease;
    }
    body:not(.studio-collapsed) .titlebar { padding-right: 372px; }
    .traffic { display: flex; gap: 7px; align-items: center; }
    .traffic span { width: 10px; height: 10px; border-radius: 50%; opacity: 0.78; }
    .t-r { background: #ff5f57; } .t-y { background: #febc2e; } .t-g { background: #28c840; }
    .title-pill {
      justify-self: center; display: inline-flex; align-items: center; gap: 8px;
      height: 28px; padding: 0 12px 0 5px; border-radius: var(--radius-pill);
      font-size: 12px; font-weight: 600; letter-spacing: var(--track-ui); color: var(--text2);
      background: color-mix(in srgb, var(--text1) 4.5%, transparent);
      border: 1px solid var(--hairline); box-shadow: inset 0 1px 0 var(--spec-top);
    }
    .tp-brand { color: var(--text1); font-weight: 650; }
    .tp-sep { width: 1px; height: 12px; background: var(--hairline-strong); }
    .tp-preset { font-variant-numeric: tabular-nums; transition: opacity .2s ease; }
    .tp-tag {
      font-size: 9.5px; font-weight: 700; letter-spacing: .6px; text-transform: uppercase;
      padding: 2px 6px; border-radius: var(--radius-pill);
      color: var(--accent); background: color-mix(in srgb, var(--accent) 14%, transparent);
      border: 1px solid color-mix(in srgb, var(--accent) 34%, transparent);
    }
    .live-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 10px var(--accent); }
    body.waiting .live-dot { background: var(--wait); box-shadow: 0 0 12px var(--wait); }
    body.error .live-dot { background: var(--err); box-shadow: 0 0 12px var(--err); }
    .title-actions { justify-self: end; }
    .tb-btn {
      display: inline-flex; align-items: center; gap: 6px; height: 24px; padding: 0 9px;
      border-radius: var(--radius-ctl); border: 1px solid var(--hairline); cursor: pointer;
      background: color-mix(in srgb, var(--text1) 4%, transparent); color: var(--text2);
      font: 600 11px/1 var(--font-ui); transition: background .15s, color .15s, border-color .15s;
    }
    .tb-btn:hover { color: var(--text1); background: color-mix(in srgb, var(--text1) 8%, transparent); }
    .tb-btn[aria-pressed="true"] {
      color: var(--accent); border-color: color-mix(in srgb, var(--accent) 50%, transparent);
      background: color-mix(in srgb, var(--accent) 12%, transparent);
    }

    .workspace { display: grid; grid-template-columns: 252px 1fr; min-height: 0; }
    .sidebar {
      border-right: 1px solid var(--hairline);
      padding: 14px 12px; display: flex; flex-direction: column; gap: 8px;
      background: color-mix(in srgb, var(--surface1) 40%, transparent);
    }
    .sb-section {
      font-size: 10px; font-weight: 700; letter-spacing: var(--track-caps); text-transform: uppercase;
      color: var(--text3); padding: 4px 6px 2px; display: flex; justify-content: space-between;
    }

    @keyframes beam-slide { from { transform: translateX(-110%); } to { transform: translateX(230%); } }
    @keyframes dot-pulse  { 0%,100% { transform: scale(.82); opacity: .55; } 50% { transform: scale(1); opacity: 1; } }
    @keyframes wait-breathe {
      0%,100% { box-shadow: 0 0 0 1px rgba(245,200,81,.38), 0 0 14px rgba(245,200,81,.12), inset 2px 0 0 var(--wait); }
      50%     { box-shadow: 0 0 0 1px rgba(245,200,81,.70), 0 0 26px rgba(245,200,81,.26), inset 2px 0 0 var(--wait); }
    }

    .task-card {
      position: relative; overflow: hidden; isolation: isolate;
      padding: 9px 11px 9px 13px; border-radius: var(--radius-card);
      border: 1px solid var(--hairline);
      background: color-mix(in srgb, var(--text1) 2.5%, transparent);
      box-shadow: inset 0 1px 0 color-mix(in srgb, var(--spec-top) 60%, transparent);
      display: flex; flex-direction: column; gap: 3px;
      transition: opacity .25s ease, border-color .25s ease, box-shadow .3s ease, background .25s ease, border-radius .25s var(--ease-out);
    }
    .task-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 12px; font-weight: 600; color: var(--text1); }
    .tt-l { display: inline-flex; align-items: center; gap: 7px; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .task-sub { font-size: 10.5px; color: var(--text3); display: flex; justify-content: space-between; padding-left: 13px; }
    .task-badge { font-size: 9px; font-weight: 700; letter-spacing: .06em; padding: 2px 6px; border-radius: var(--radius-pill); white-space: nowrap; }
    .t-dot { width: 6px; height: 6px; border-radius: 50%; flex: none; background: var(--text3); }

    /* RUNNING */
    .task-card.is-running {
      background: color-mix(in srgb, var(--accent) 9%, transparent);
      border-color: color-mix(in srgb, var(--accent) 30%, transparent);
    }
    .task-card.is-running::before {
      content: ""; position: absolute; left: 0; top: 7px; bottom: 7px; width: 2px; border-radius: 2px;
      background: linear-gradient(180deg, var(--accent), var(--accent2));
      box-shadow: 0 0 8px var(--accent);
    }
    .task-card.is-running .t-dot { background: var(--accent); box-shadow: 0 0 6px var(--accent); }
    .task-card.is-running .task-badge {
      background: color-mix(in srgb, var(--accent) 18%, transparent); color: var(--accent);
      box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--accent) 30%, transparent);
    }
    body.zone-tasks .task-card.is-running {
      border-color: color-mix(in srgb, var(--accent) 66%, transparent);
      box-shadow: inset 0 1px 0 var(--spec-top), 0 0 0 1px color-mix(in srgb, var(--accent) 16%, transparent),
                  0 8px 24px -8px color-mix(in srgb, var(--accent) 40%, transparent);
    }
    body.zone-tasks .task-card.is-running::after {
      content: ""; position: absolute; left: 0; bottom: 0; width: 46%; height: 2px; pointer-events: none;
      background: linear-gradient(90deg, transparent, var(--accent), #fff 50%, var(--accent2), transparent);
      animation: beam-slide calc(var(--beam-dur) * .75) var(--beam-ease) infinite;
    }
    body.zone-tasks .task-card.is-running .t-dot { animation: dot-pulse 1.3s ease-in-out infinite; }
    body.zone-tasks.style-pixel .task-card.is-running::after,
    body.zone-tasks.style-phosphor .task-card.is-running::after {
      height: 3px; background: repeating-linear-gradient(90deg, var(--accent) 0 6px, transparent 6px 9px);
    }
    body.error .task-card.is-running { border-color: rgba(244,63,94,.55); background: rgba(244,63,94,.08); }
    body.error .task-card.is-running::before { background: var(--err); box-shadow: 0 0 8px var(--err); }
    body.error .task-card.is-running .t-dot { background: var(--err); box-shadow: 0 0 6px var(--err); }
    body.error .task-card.is-running .task-badge { background: rgba(244,63,94,.18); color: #fda4af; }
    body.error.zone-tasks .task-card.is-running {
      border-color: rgba(244,63,94,.8);
      box-shadow: 0 0 0 1px rgba(244,63,94,.2), 0 8px 26px -8px rgba(244,63,94,.5);
    }
    body.error.zone-tasks .task-card.is-running::after {
      background: linear-gradient(90deg, transparent, var(--err), #fecdd3, var(--err), transparent);
      animation-duration: 1.2s;
    }

    /* WAITING */
    .task-card.is-waiting { background: rgba(245,200,81,.07); border-color: rgba(245,200,81,.30); }
    .task-card.is-waiting::before {
      content: ""; position: absolute; left: 0; top: 7px; bottom: 7px; width: 2px; border-radius: 2px; background: var(--wait);
    }
    .task-card.is-waiting .t-dot { background: var(--wait); box-shadow: 0 0 6px var(--wait); }
    .task-card.is-waiting .task-badge {
      color: #1a1204; background: linear-gradient(180deg, #ffe08a, var(--wait)); letter-spacing: .08em;
      box-shadow: 0 0 0 1px rgba(245,200,81,.55), 0 0 10px rgba(245,200,81,.35);
    }
    body.zone-tasks .task-card.is-waiting { border-color: rgba(245,200,81,.62); animation: wait-breathe 1.8s ease-in-out infinite; }
    body.zone-tasks .task-card.is-waiting .t-dot { animation: dot-pulse .9s ease-in-out infinite; }
    body.zone-tasks .task-card.is-waiting::after {
      content: ""; position: absolute; left: 0; bottom: 0; width: 42%; height: 2px; pointer-events: none;
      background: linear-gradient(90deg, transparent, var(--wait-deep), #fef3c7, var(--wait), transparent);
      animation: beam-slide 3s ease-in-out infinite;
    }
    body.light .task-card.is-waiting .task-badge { color: #3a2a00; }

    /* IDLE / DONE */
    .task-card.is-idle {
      opacity: .54; background: transparent; box-shadow: none; filter: saturate(.6);
      border-color: color-mix(in srgb, var(--hairline) 80%, transparent);
    }
    .task-card.is-idle::before, .task-card.is-idle::after { content: none; }
    .task-card.is-idle .task-badge { background: color-mix(in srgb, var(--text1) 7%, transparent); color: var(--text3); }
    .task-card.is-done .ic { color: var(--ok); }

    .sb-meta {
      margin-top: auto; padding: 10px; border-radius: var(--radius-card);
      background: color-mix(in srgb, var(--text1) 3%, transparent);
      border: 1px solid var(--hairline); font-size: 10.5px; color: var(--text3); line-height: 1.5;
    }
    .sb-meta strong { color: var(--text2); display: block; margin-bottom: 2px; }

    /* Main Chat & Targeted Composer Glow */
    .main { display: flex; flex-direction: column; justify-content: space-between; padding: 22px 28px 20px; max-width: 670px; min-height: 0; }
    .chat { display: flex; flex-direction: column; gap: 14px; }
    .msg-user {
      align-self: flex-end; max-width: 86%;
      padding: 10px 15px; border-radius: 14px 14px 4px 14px;
      font-size: 13px; line-height: 1.55; font-weight: 500;
      background: color-mix(in srgb, var(--accent) 16%, transparent);
      border: 1px solid color-mix(in srgb, var(--accent) 30%, transparent);
    }
    .msg-ai {
      display: flex; flex-direction: column; gap: 10px;
      padding: 15px 17px; border-radius: var(--radius-card);
      background: color-mix(in srgb, var(--surface1) 66%, transparent);
      border: 1px solid var(--hairline);
      box-shadow: inset 0 1px 0 var(--spec-top), inset 0 0 0 1px var(--inner-ring);
    }
    .ai-head { display: flex; align-items: center; justify-content: space-between; font-size: 11.5px; color: var(--text3); }
    .ai-badge {
      font-size: 10.5px; font-weight: 600; padding: 3px 9px; border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--accent) 16%, transparent);
      color: var(--accent); border: 1px solid color-mix(in srgb, var(--accent) 30%, transparent);
    }
    .ai-copy { font-size: 13px; line-height: 1.62; color: var(--text2); }
    .ai-copy strong { color: var(--text1); }

    .code-card {
      border-radius: var(--radius-ctl); overflow: hidden; border: 1px solid var(--hairline);
      background: color-mix(in srgb, var(--surface0) 80%, transparent);
      font-family: var(--font-mono); font-size: 11px; line-height: 1.65;
    }
    .code-bar { display: flex; justify-content: space-between; padding: 5px 11px; border-bottom: 1px solid var(--hairline); font-size: 10.5px; color: var(--text3); }
    .code-body { padding: 9px 11px; color: var(--text2); }
    .c-kw { color: var(--accent2); } .c-fn { color: var(--accent); } .c-str { color: #4dd698; } .c-cm { color: var(--text3); }
    .c-add { background: rgba(77, 214, 152, 0.11); display: block; margin: 0 -11px; padding: 0 11px; border-left: 2px solid #4dd698; }

    /* Chat-to-Mod live synthesis view */
    body.chat-mode #chat-default { display: none; }
    body.chat-mode #chat-builder { display: flex; }
    .cb-user { min-height: 0; opacity: 0; transform: translateY(6px); transition: opacity .3s var(--ease-out), transform .3s var(--ease-out); }
    .cb-user.in { opacity: 1; transform: none; }
    .cb-card { opacity: 0; transform: translateY(8px) scale(.99); transition: opacity .35s var(--ease-out), transform .35s var(--ease-out); }
    .cb-card.in { opacity: 1; transform: none; }
    .cb-head-l { display: inline-flex; align-items: center; gap: 6px; color: var(--text2); }
    .cb-head-l .ic { color: var(--accent); }
    .cb-steps { list-style: none; display: flex; flex-direction: column; gap: 7px; font-size: 12.5px; color: var(--text2); }
    .cb-steps li { display: flex; gap: 9px; align-items: flex-start; opacity: .32; transition: opacity .25s ease; }
    .cb-steps li.active, .cb-steps li.done { opacity: 1; }
    .cb-steps code {
      font: 11px/1.4 var(--font-mono); padding: 1px 5px; border-radius: 4px;
      background: color-mix(in srgb, var(--text1) 6%, transparent); border: 1px solid var(--hairline); color: var(--text1);
    }
    .cb-steps b { color: var(--text1); font-weight: 650; }
    .cb-ico {
      width: 16px; height: 16px; flex: none; display: grid; place-items: center; border-radius: 50%;
      border: 1px solid var(--hairline-strong); margin-top: 1px;
    }
    .cb-ico .ic { display: none; width: 10px; height: 10px; stroke-width: 1.8; }
    .cb-spin {
      width: 9px; height: 9px; border-radius: 50%; border: 1.5px solid color-mix(in srgb, var(--accent) 25%, transparent);
      border-top-color: var(--accent); display: none; animation: cb-rot .7s linear infinite;
    }
    @keyframes cb-rot { to { transform: rotate(360deg); } }
    .cb-steps li.active .cb-spin { display: block; }
    .cb-steps li.done .cb-ico { background: var(--ok); border-color: var(--ok); color: #04130b; }
    .cb-steps li.done .cb-ico .ic { display: block; }
    .cb-ts { color: var(--text3); font: 10.5px var(--font-mono); }
    .cb-json .code-body { max-height: 82px; overflow: hidden; white-space: pre; font-size: 10.5px; }
    .cb-ok { color: var(--ok); font-weight: 600; }

    .glass-toast {
      position: fixed; left: 50%; bottom: 116px; z-index: 40; transform: translate(-50%, 14px); opacity: 0;
      display: inline-flex; align-items: center; gap: 8px; height: 34px; padding: 0 14px 0 11px; border-radius: 999px;
      font: 600 12.5px/1 var(--font-ui); color: var(--text1); pointer-events: none;
      background: color-mix(in srgb, var(--surface1) 76%, transparent);
      backdrop-filter: blur(18px) saturate(160%); -webkit-backdrop-filter: blur(18px) saturate(160%);
      border: 1px solid var(--hairline-strong);
      box-shadow: inset 0 1px 0 var(--spec-top), 0 12px 32px -8px rgba(0,0,0,.5), 0 0 0 1px color-mix(in srgb, var(--accent) 14%, transparent);
      transition: opacity .3s var(--ease-out), transform .3s var(--ease-out);
    }
    .glass-toast .ic { color: var(--ok); }
    .glass-toast.in { opacity: 1; transform: translate(-50%, 0); }

    /* Live AbovePrompt Task Strip + Focused Composer */
    .composer-stack { display: flex; flex-direction: column; gap: 7px; }
    .above-prompt {
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      padding: 6px 12px; border-radius: var(--radius-card); font-size: 11px;
      background: color-mix(in srgb, var(--surface1) 74%, transparent);
      border: 1px solid var(--hairline); color: var(--text2);
      transition: opacity 0.2s ease;
    }
    body:not(.zone-tasks) .above-prompt, body.zone-off .above-prompt { opacity: 0.45; }
    .ap-pills { display: flex; gap: 10px; align-items: center; }
    .ap-run { color: var(--accent); font-weight: 700; }
    .ap-wait { color: var(--wait); font-weight: 700; }

    .composer {
      position: relative; overflow: hidden;
      border-radius: var(--radius-card); padding: 13px 16px;
      background: color-mix(in srgb, var(--surface1) 86%, transparent);
      border: 1px solid var(--hairline);
      display: flex; justify-content: space-between; align-items: center; gap: 12px;
      transition: border-color 0.3s ease, box-shadow 0.3s ease;
    }
    body.zone-composer .composer {
      border-color: color-mix(in srgb, var(--accent) 68%, transparent);
      box-shadow: inset 0 1px 0 var(--spec-top), 0 0 28px color-mix(in srgb, var(--accent) 24%, transparent);
    }
    body.zone-composer .composer::before, body.zone-composer .composer::after {
      content: ""; position: absolute; height: 2.5px; width: 42%; pointer-events: none;
      background: linear-gradient(90deg, transparent, var(--accent), #ffffff, var(--accent2), transparent);
    }
    body.zone-composer .composer::before { top: 0; left: 0; animation: beam-slide var(--beam-dur) var(--beam-ease) infinite; }
    body.zone-composer .composer::after  { bottom: 0; left: 0; animation: beam-slide var(--beam-dur) var(--beam-ease) calc(var(--beam-dur) / 2) infinite; }
    body.zone-composer:is(.style-pixel,.style-phosphor) .composer::before,
    body.zone-composer:is(.style-pixel,.style-phosphor) .composer::after {
      height: 3px; background: repeating-linear-gradient(90deg, var(--accent) 0 10px, transparent 10px 14px);
    }
    body.zone-composer.waiting .composer {
      border-color: rgba(245, 200, 81, 0.78);
      box-shadow: inset 0 1px 0 var(--spec-top), 0 0 32px rgba(245, 200, 81, 0.28);
    }
    body.zone-composer.waiting .composer::before, body.zone-composer.waiting .composer::after {
      background: linear-gradient(90deg, transparent, var(--wait-deep), #fef3c7, var(--wait), transparent);
    }
    body.zone-composer.error .composer {
      border-color: rgba(244, 63, 94, 0.82);
      box-shadow: inset 0 1px 0 var(--spec-top), 0 0 32px rgba(244, 63, 94, 0.3);
    }
    body.zone-composer.error .composer::before, body.zone-composer.error .composer::after {
      background: linear-gradient(90deg, transparent, var(--err), #fecdd3, var(--err), transparent);
      animation-duration: 1.5s;
    }
    .composer-text { font-size: 12.5px; color: var(--text2); min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .composer.typing .composer-text { color: var(--text1); white-space: normal; }
    .composer.typing .composer-text::after {
      content: ""; display: inline-block; width: 1.5px; height: 1.05em;
      margin-left: 1px; vertical-align: -2px; background: var(--accent); animation: caret 1s steps(1) infinite;
    }
    @keyframes caret { 50% { opacity: 0; } }
    .composer-chip {
      font-size: 10.5px; font-weight: 700; padding: 4px 10px; border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--accent) 18%, transparent); color: var(--accent); white-space: nowrap;
    }

    @media (max-height: 720px) {
      .main { padding: 14px 24px 14px; }
      .chat { gap: 10px; }
      .msg-user { padding: 8px 13px; font-size: 12.2px; }
      .msg-ai { padding: 11px 14px; gap: 7px; }
      .ai-copy { font-size: 12px; line-height: 1.48; }
      .code-body { padding: 6px 10px; font-size: 10.5px; line-height: 1.5; }
      .composer { padding: 11px 14px; }
      .sidebar { padding: 11px 10px; gap: 6px; }
    }

    @media (prefers-reduced-motion: reduce) {
      body:not(.capture) .task-card::after, body:not(.capture) .composer::before, body:not(.capture) .composer::after { animation: none; opacity: 0; }
      body:not(.capture) .t-dot, body:not(.capture) .task-card.is-waiting { animation: none; }
    }

    /* Floating Studio Inspector */
    .studio {
      position: fixed; top: 24px; right: 24px; z-index: 30;
      width: 348px; max-height: calc(100vh - 48px); overflow-y: auto;
      padding: 11px 13px; border-radius: 16px;
      display: flex; flex-direction: column; gap: 7px;
      background: rgba(9, 12, 22, 0.88); color: #f4f7ff;
      border: 1px solid rgba(255, 255, 255, 0.12);
      backdrop-filter: blur(26px) saturate(165%); -webkit-backdrop-filter: blur(26px) saturate(165%);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 24px 60px rgba(0, 0, 0, 0.55);
      transition: transform 0.24s ease;
    }
    .studio::-webkit-scrollbar { width: 4px; }
    .studio::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.16); border-radius: 4px; }
    body.studio-collapsed .studio { transform: translateX(calc(100% + 36px)); }
    .studio-fab { position: fixed; top: 24px; right: 24px; z-index: 29; display: none; align-items: center; gap: 5px; }
    body.studio-collapsed .studio-fab { display: inline-flex; }

    .st-head { display: flex; justify-content: space-between; align-items: center; padding-bottom: 5px; border-bottom: 1px solid rgba(255,255,255,0.08); }
    .st-title { font-size: 12.5px; font-weight: 700; color: #f8fafc; display: flex; align-items: center; gap: 7px; }
    .st-ver {
      font: 600 9.5px/1 var(--font-mono); color: #8c9bb8; padding: 2px 5px;
      border: 1px solid rgba(255,255,255,.1); border-radius: 4px; font-variant-numeric: tabular-nums;
    }
    .st-head-btns { display: flex; gap: 5px; }

    .sec { display: flex; flex-direction: column; gap: 4px; }
    .sec-hd {
      font-size: 9.8px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.7px;
      color: #8c9bb8; display: flex; justify-content: space-between; align-items: center;
    }
    .link { cursor: pointer; color: #60a5fa; text-transform: none; letter-spacing: 0; }

    .preset-grid { display: grid; grid-template-columns: repeat(2, 1fr); grid-auto-rows: 26px; gap: 4px; }
    .preset-card {
      cursor: pointer; height: 26px; padding: 0 8px; gap: 7px; border-radius: 8px; text-align: left;
      background: rgba(255, 255, 255, 0.04); color: #dce5f7;
      border: 1px solid rgba(255, 255, 255, 0.08); font: 600 11px/1 var(--font-ui);
      display: flex; align-items: center; letter-spacing: -.005em; white-space: nowrap; overflow: hidden;
      transition: all 0.15s ease;
    }
    .preset-card:hover { background: rgba(255, 255, 255, 0.08); }
    .preset-card.active {
      background: rgba(96, 165, 250, 0.18); color: #ffffff; border-color: rgba(96, 165, 250, 0.7);
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.16);
    }
    .preset-card .pc-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    .preset-card .pc-meta { display: inline-flex; align-items: center; gap: 4px; color: #7f8daa; }
    .preset-card .opt-tag {
      font: 700 8.5px/1 var(--font-mono); letter-spacing: .04em; padding: 2px 4px; border-radius: 3px;
      color: #8c9bb8; border: 1px solid rgba(255,255,255,.12);
    }
    .preset-card.is-missing { opacity: .35; pointer-events: none; }
    .p-orb { width: 12px; height: 12px; border-radius: 50%; flex: none; box-shadow: inset 0 0 0 1px rgba(255,255,255,.28), 0 0 6px rgba(0,0,0,.4); }

    .chip-row { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; }
    .prompt-chip {
      display: flex; align-items: center; gap: 6px; height: 25px; padding: 0 8px; cursor: pointer;
      border-radius: 8px; border: 1px dashed rgba(255,255,255,.18); background: rgba(255,255,255,.03);
      color: #dce5f7; font: 600 10.5px/1 var(--font-ui); transition: all .15s ease; white-space: nowrap; overflow: hidden;
    }
    .prompt-chip:hover { border-style: solid; background: rgba(255,255,255,.07); }
    .prompt-chip.running { border-style: solid; border-color: rgba(96,165,250,.7); background: rgba(96,165,250,.14); color: #fff; }
    .pc-orb { width: 10px; height: 10px; border-radius: 50%; flex: none; box-shadow: inset 0 0 0 1px rgba(255,255,255,.3); }

    .seg {
      display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 3px;
      padding: 3px; border-radius: 9px; background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.07);
    }
    #seg-zone { grid-template-columns: 1.55fr 1fr 1fr 1fr .8fr .8fr; grid-auto-flow: row; }
    .seg.seg-4 { grid-auto-flow: row; grid-template-columns: repeat(4, 1fr); }
    .seg-btn {
      cursor: pointer; border: none; border-radius: 6px; height: 20px; padding: 0 3px;
      display: inline-flex; align-items: center; justify-content: center; gap: 4px;
      font: 600 10px/1 var(--font-ui); background: transparent; color: #9aa8c4; transition: all 0.15s ease; white-space: nowrap;
    }
    .seg-btn:hover { color: #e2e8f0; }
    .seg-btn.active { background: rgba(255, 255, 255, 0.15); color: #ffffff; }
    .seg-btn.wait.active { background: rgba(245, 200, 81, 0.28); color: #fef08a; }
    .seg-btn.err.active { background: rgba(244, 63, 94, 0.32); color: #ffe4e6; }
    .seg-btn.off.active { background: rgba(255,255,255,.08); color: #9aa8c4; box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }
    .seg-btn[disabled] { opacity: .3; cursor: not-allowed; }

    .btn {
      cursor: pointer; border: 1px solid rgba(255, 255, 255, 0.12); border-radius: 8px;
      padding: 5px 8px; font: 600 10.5px/1 var(--font-ui);
      display: inline-flex; align-items: center; justify-content: center; gap: 5px;
      background: rgba(255, 255, 255, 0.06); color: #e2e8f0; transition: all 0.15s ease;
    }
    .btn:hover { background: rgba(255, 255, 255, 0.1); }
    .btn.icon { width: 24px; height: 24px; padding: 0; display: grid; place-items: center; }
    .btn.primary { background: linear-gradient(135deg, #60a5fa, #818cf8); color: #060914; border: none; padding: 6.5px 10px; font-weight: 700; }
    .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
    input[type="range"] { -webkit-appearance: none; appearance: none; width: 100%; height: 4px; border-radius: 999px; background: rgba(255,255,255,0.14); }
    input[type="range"]::-webkit-slider-thumb { -webkit-appearance: none; width: 12px; height: 12px; border-radius: 50%; background: #ffffff; border: 2px solid #60a5fa; cursor: pointer; }
    .swatches { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; }
    .sw { display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: 9px; color: #9aa8c4; }
    .sw input[type="color"] { width: 100%; height: 19px; border: 1px solid rgba(255,255,255,0.18); border-radius: 6px; background: transparent; cursor: pointer; padding: 1px; }
    .cmd-out {
      font-family: var(--font-mono); font-size: 9.6px;
      background: rgba(4, 7, 16, 0.78); color: #93c5fd; padding: 4px 7px; border-radius: 7px;
      border: 1px solid rgba(96, 165, 250, 0.22); word-break: break-all; max-height: 32px; overflow-y: auto;
    }
    .toast { font-size: 10px; color: #4dd698; min-height: 11px; }

    .opt-pack summary { cursor: pointer; list-style: none; padding-top: 2px; }
    .opt-pack summary::-webkit-details-marker { display: none; }
    .opt-pack[open] summary span:first-child { color: #dce5f7; }
  </style>
</head>
<body>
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

    <symbol id="i-run"      viewBox="0 0 12 12"><path d="M4 2.5v7l5.5-3.5z" fill="currentColor" stroke="none"/></symbol>
    <symbol id="i-tool"     viewBox="0 0 12 12"><circle cx="6" cy="6" r="2"/><path d="M6 1v1.6M6 9.4V11M1 6h1.6M9.4 6H11M2.5 2.5l1.1 1.1M8.4 8.4l1.1 1.1M2.5 9.5l1.1-1.1M8.4 3.6l1.1-1.1"/></symbol>
    <symbol id="i-wait"     viewBox="0 0 12 12"><circle cx="6" cy="6" r="4.6"/><path d="M6 3.4V6l1.8 1.2"/></symbol>
    <symbol id="i-err"      viewBox="0 0 12 12"><path d="M6 1.6 11 10.4H1z"/><path d="M6 5v2.4M6 8.9v.1"/></symbol>
    <symbol id="i-check"    viewBox="0 0 12 12"><path d="M2.4 6.4 4.9 8.8 9.8 3.4"/></symbol>
    <symbol id="i-spark"    viewBox="0 0 12 12"><path d="M6 1 7.1 4.9 11 6 7.1 7.1 6 11 4.9 7.1 1 6 4.9 4.9z" fill="currentColor" stroke="none"/></symbol>
    <symbol id="i-close"    viewBox="0 0 12 12"><path d="M3 3l6 6M9 3 3 9"/></symbol>
    <symbol id="i-glass"    viewBox="0 0 12 12"><rect x="1.5" y="1.5" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="4" width="6.5" height="6.5" rx="1.6" fill="currentColor" fill-opacity=".18"/></symbol>
    <symbol id="i-copy"     viewBox="0 0 12 12"><rect x="4" y="4" width="6.5" height="6.5" rx="1.4"/><path d="M8 4V2.8A1.3 1.3 0 0 0 6.7 1.5H2.8A1.3 1.3 0 0 0 1.5 2.8v3.9A1.3 1.3 0 0 0 2.8 8H4"/></symbol>
    <symbol id="i-download" viewBox="0 0 12 12"><path d="M6 1.5v6.2M3.4 5.2 6 7.8l2.6-2.6M2 10.5h8"/></symbol>
    <symbol id="i-chat"     viewBox="0 0 12 12"><path d="M2 2.5h8a1 1 0 0 1 1 1v4.6a1 1 0 0 1-1 1H5.4L3 10.8V9.1H2a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1z"/><path d="M6 4.3v2.6M4.7 5.6h2.6"/></symbol>
    <symbol id="i-sun"      viewBox="0 0 12 12"><circle cx="6" cy="6" r="2.2"/><path d="M6 .8v1.3M6 9.9v1.3M.8 6h1.3M9.9 6h1.3M2.3 2.3l.9.9M8.8 8.8l.9.9M2.3 9.7l.9-.9M8.8 3.2l.9-.9"/></symbol>
    <symbol id="i-grid"     viewBox="0 0 12 12"><rect x="1.5" y="1.5" width="3.8" height="3.8" rx=".8"/><rect x="6.7" y="1.5" width="3.8" height="3.8" rx=".8"/><rect x="1.5" y="6.7" width="3.8" height="3.8" rx=".8"/><rect x="6.7" y="6.7" width="3.8" height="3.8" rx=".8"/></symbol>
    <symbol id="i-file"     viewBox="0 0 12 12"><path d="M3 1.5h4l2.5 2.5v6.5H3z"/><path d="M7 1.5V4h2.5"/></symbol>
    <symbol id="i-bolt-off" viewBox="0 0 12 12"><circle cx="6" cy="6" r="4.6"/><path d="M2.8 9.2 9.2 2.8"/></symbol>
  </svg>

  <div id="stage" class="stage"></div>

  <div class="desktop-shell">
    <header class="titlebar">
      <div class="traffic"><span class="t-r"></span><span class="t-y"></span><span class="t-g"></span></div>

      <div class="title-pill" id="title-pill">
        <svg class="emblem" aria-label="Claude Aurora"><use href="#aurora-emblem"/></svg>
        <span class="tp-brand">Claude Aurora</span>
        <span class="tp-sep" aria-hidden="true"></span>
        <span class="live-dot"></span>
        <span id="brand-name" class="tp-preset">Apple Liquid Glass</span>
        <span id="brand-tag" class="tp-tag" hidden>Custom Mod</span>
      </div>

      <div class="title-actions">
        <button id="btn-chat-mode" class="tb-btn" data-demo="chat-builder" aria-pressed="false" title="Chat to Create Mod">
          <svg class="ic"><use href="#i-chat"/></svg><span>Chat to Mod</span>
        </button>
      </div>
    </header>

    <div class="workspace">
      <aside class="sidebar">
        <div class="sb-section"><span>Active Tasks</span><span style="color:var(--accent)">2 live</span></div>

        <div class="task-card is-running">
          <div class="task-top"><span class="tt-l"><span class="t-dot"></span>Refactor Auth API</span><span class="task-badge">RUN</span></div>
          <div class="task-sub"><span>Bash · pytest</span><span id="run-elapsed">00:14</span></div>
        </div>

        <div class="task-card is-waiting">
          <div class="task-top"><span class="tt-l"><span class="t-dot"></span>Deploy Staging</span><span class="task-badge">WAIT · APPROVE</span></div>
          <div class="task-sub"><span>git push origin staging</span><span>00:41</span></div>
        </div>

        <div class="sb-section" style="margin-top:6px"><span>Idle / Finished</span><span>2</span></div>

        <div class="task-card is-idle">
          <div class="task-top"><span class="tt-l"><span class="t-dot"></span>Docs Cleanup</span><span class="task-badge">IDLE</span></div>
          <div class="task-sub"><span>No glow · calm</span><span>3m</span></div>
        </div>

        <div class="task-card is-idle is-done">
          <div class="task-top"><span class="tt-l"><svg class="ic sm"><use href="#i-check"/></svg>Unit Tests</span><span class="task-badge">DONE</span></div>
          <div class="task-sub"><span>27/27 passing</span><span>8m</span></div>
        </div>

        <div class="sb-meta">
          <strong>Targeted Task Glow</strong>
          Only active tasks &amp; the dialog box glow — idle threads stay quiet.
        </div>
      </aside>

      <main class="main">
        <div class="chat" id="chat-default">
          <div class="msg-user">/aurora — target only running tasks &amp; dialog box, or chat to build a custom mod</div>
          <div class="msg-ai">
            <div class="ai-head">
              <span>Claude Code · Desktop Mod</span>
              <span class="ai-badge" id="zone-badge">Zone: composer-tasks</span>
            </div>
            <div class="ai-copy">
              <strong>Claude Aurora Mod</strong> illuminates only what matters: your active <strong>Dialog Box</strong> and <strong>Running / Waiting Tasks</strong> while idle threads stay calm. Switch across <strong>10 curated design movements</strong> — <strong>Apple Liquid Glass</strong>, <strong>Braun Industrial</strong>, <strong>Retro Pixel</strong>, <strong>Swiss Editorial</strong>, <strong>Phosphor Terminal</strong>, <strong>Obsidian Eclipse</strong>, <strong>Kyoto Washi</strong>, <strong>Nordic Frost</strong>, and <strong>Linear Prism</strong> — or <strong>describe any look in chat</strong> to live-apply your own mod via <code>.activate.json</code>.
            </div>
            <div class="code-card">
              <div class="code-bar"><span>mods/aurora-studio/hooks/register.tsx</span><span style="color:#4dd698;font-weight:600">27/27 tests passing</span></div>
              <div class="code-body">
                <div><span class="c-cm">// Target glow to active zones + auto-apply conversational mods</span></div>
                <div class="c-add"><span class="c-kw">await</span> <span class="c-fn">maybeAutoActivate</span>($) <span class="c-cm">// ~/.claude/aurora-themes/.activate.json</span></div>
                <div><span class="c-fn">beams</span>(ctx, config.beamStyle, config.glowZone) <span class="c-cm">// composer-tasks</span></div>
              </div>
            </div>
          </div>
        </div>

        <div class="chat" id="chat-builder" hidden>
          <div class="msg-user cb-user" id="cb-user"></div>
          <div class="msg-ai cb-card" id="cb-card">
            <div class="ai-head">
              <span class="cb-head-l"><svg class="ic"><use href="#i-spark"/></svg>Claude · Synthesising mod</span>
              <span class="ai-badge tnum" id="cb-timer">0.0s</span>
            </div>
            <ol class="cb-steps">
              <li data-step="1"><span class="cb-ico"><span class="cb-spin"></span><svg class="ic"><use href="#i-check"/></svg></span>
                <span class="cb-txt"><code>make-colors.js</code> WCAG AA audit → <b id="cb-problems">…</b></span></li>
              <li data-step="2"><span class="cb-ico"><span class="cb-spin"></span><svg class="ic"><use href="#i-check"/></svg></span>
                <span class="cb-txt">Saved <code id="cb-path">~/.claude/aurora-themes/cyber-rain.json</code></span></li>
              <li data-step="3"><span class="cb-ico"><span class="cb-spin"></span><svg class="ic"><use href="#i-check"/></svg></span>
                <span class="cb-txt">Triggered <code>~/.claude/aurora-themes/.activate.json</code> <span class="cb-ts tnum" id="cb-ts"></span>
                → <b>Auto-applied live in session (zero manual reload)</b></span></li>
            </ol>
            <div class="code-card cb-json" id="cb-json" hidden>
              <div class="code-bar"><span><svg class="ic sm"><use href="#i-file"/></svg> <span id="cb-json-name">cyber-rain.json</span></span><span class="cb-ok">0 problems</span></div>
              <div class="code-body" id="cb-json-body"></div>
            </div>
          </div>
        </div>

        <div class="composer-stack">
          <div class="above-prompt">
            <div class="ap-pills">
              <span class="ap-run" id="ap-run-label">● Refactor Auth API [RUNNING · Bash]</span>
              <span class="ap-wait">◐ Deploy Staging [WAITING]</span>
            </div>
            <span style="color:var(--text3)">/aurora</span>
          </div>
          <div class="composer">
            <span class="composer-text" id="composer-hint">Dialog glow tracks active state — or describe a custom mod in chat…</span>
            <span class="composer-chip" id="composer-chip">liquid · composer-tasks</span>
          </div>
        </div>
      </main>
    </div>
  </div>

  <div class="glass-toast" id="glass-toast" role="status" aria-live="polite"><svg class="ic"><use href="#i-check"/></svg><span></span></div>

  <button id="btn-expand" class="btn primary studio-fab"><svg class="ic"><use href="#i-spark"/></svg> Studio</button>

  <aside class="studio">
    <div class="st-head">
      <div class="st-title">
        <svg class="emblem sm"><use href="#aurora-emblem"/></svg>
        <span>Aurora Studio</span><span class="st-ver">v3.0</span>
      </div>
      <div class="st-head-btns">
        <button id="btn-glass" class="btn icon" title="Toggle glass shell"><svg class="ic"><use href="#i-glass"/></svg></button>
        <button id="btn-collapse" class="btn icon" title="Hide Studio"><svg class="ic"><use href="#i-close"/></svg></button>
      </div>
    </div>

    <div class="sec">
      <div class="sec-hd"><span>Style Presets · <span class="tnum">10</span></span></div>
      <div class="preset-grid" id="preset-grid"></div>
    </div>

    <div class="sec" id="sec-chatmod">
      <div class="sec-hd"><span>Chat to Create Mod</span><span id="chatmod-status" class="tnum">ready</span></div>
      <div class="chip-row">
        <button class="prompt-chip" data-demo="chat-builder" data-recipe="cyber-rain">
          <span class="pc-orb" style="background:linear-gradient(135deg,#22d3ee,#a78bfa)"></span>Cyber Rain Night
        </button>
        <button class="prompt-chip" data-demo="chat-builder" data-recipe="swiss-titanium">
          <span class="pc-orb" style="background:linear-gradient(135deg,#d4572a,#9aa0a6)"></span>Swiss Titanium Warm
        </button>
      </div>
    </div>

    <div class="sec">
      <div class="sec-hd"><span>Glow Target</span><span id="zone-lbl" class="tnum">composer-tasks</span></div>
      <div class="seg" id="seg-zone">
        <button class="seg-btn" data-val="composer-tasks">Dialog+Tasks</button>
        <button class="seg-btn" data-val="composer">Dialog</button>
        <button class="seg-btn" data-val="tasks">Tasks</button>
        <button class="seg-btn" data-val="frame">Frame</button>
        <button class="seg-btn" data-val="all">All</button>
        <button class="seg-btn off" data-val="off">Off</button>
      </div>
    </div>

    <div class="sec">
      <div class="sec-hd"><span>Task State Preview</span><span id="reactive-toggle" class="link">Reactive: On</span></div>
      <div class="seg" id="mode-seg">
        <button class="seg-btn active" data-mode="working"><svg class="ic sm"><use href="#i-run"/></svg> Run</button>
        <button class="seg-btn" data-mode="tool"><svg class="ic sm"><use href="#i-tool"/></svg> Tool</button>
        <button class="seg-btn wait" data-mode="waiting"><svg class="ic sm"><use href="#i-wait"/></svg> Wait</button>
        <button class="seg-btn err" data-mode="error"><svg class="ic sm"><use href="#i-err"/></svg> Error</button>
      </div>
    </div>

    <div class="sec">
      <div class="sec-hd"><span>Beam Engine</span><span id="beam-lbl" class="tnum">liquid</span></div>
      <div class="seg seg-4" id="seg-beam">
        <button class="seg-btn" data-val="liquid">Liquid</button>
        <button class="seg-btn" data-val="industrial">Industrial</button>
        <button class="seg-btn" data-val="pixel">Pixel</button>
        <button class="seg-btn" data-val="swiss">Swiss</button>
        <button class="seg-btn" data-val="phosphor">Phosphor</button>
        <button class="seg-btn" data-val="frost">Frost</button>
        <button class="seg-btn" data-val="cyber">Cyber</button>
        <button class="seg-btn" data-val="minimal">Minimal</button>
      </div>
    </div>

    <div class="row2">
      <div class="sec">
        <div class="sec-hd"><span>Blur</span><span id="lbl-blur">20px</span></div>
        <input id="rng-blur" type="range" min="0" max="32" step="1" value="20" />
      </div>
      <div class="sec">
        <div class="sec-hd"><span>Glass</span><span id="lbl-op">62%</span></div>
        <input id="rng-op" type="range" min="20" max="88" step="2" value="62" />
      </div>
    </div>

    <div class="sec">
      <div class="sec-hd"><span>Custom Colors</span><span id="clear-colors" class="link">Reset</span></div>
      <div class="swatches">
        <label class="sw">Accent<input id="col-accent" type="color" value="#60a5fa" /></label>
        <label class="sw">Beam 1<input id="col-b1" type="color" value="#60a5fa" /></label>
        <label class="sw">Beam 2<input id="col-b2" type="color" value="#c084fc" /></label>
        <label class="sw">Wait<input id="col-wait" type="color" value="#f5c851" /></label>
        <label class="sw">Tint<input id="col-tint" type="color" value="#080b14" /></label>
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

    <details class="opt-pack sec">
      <summary class="sec-hd"><span>▸ Optional pack · core &amp; buddy</span><span id="opt-pack-lbl" class="tnum">off</span></summary>
      <div class="row2">
        <div class="seg" id="seg-core">
          <button class="seg-btn" data-val="none">Off</button>
          <button class="seg-btn" data-val="pokeball">Poké</button>
          <button class="seg-btn" data-val="masterball">Master</button>
        </div>
        <div class="seg" id="seg-companion">
          <button class="seg-btn" data-val="none">Off</button>
          <button class="seg-btn" data-val="pikachu">Pika</button>
          <button class="seg-btn" data-val="umbreon">Umb</button>
        </div>
      </div>
    </details>
  </aside>

  <script>
${bundledEngine}
  </script>
  <script>
    const { BUILTIN_PRESETS, configForPreset, resolveThemePreset, buildScene, DEFAULT_CONFIG, makeColors } = window.AuroraEngine;
    const QS = new URLSearchParams(location.search);
    if (QS.get('capture') === 'gif') document.body.classList.add('capture');

    let customThemes = {};
    let state = { ...DEFAULT_CONFIG };
    let previewMode = 'working';
    let burstCounter = 250025;
    let demoRun = 0;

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

      document.body.classList.toggle('light', resolved.mode === 'light');
      const scCls = styleClassFor(cfg);
      STYLE_CLASSES.forEach(c => document.body.classList.toggle(c, c === scCls));

      const isCustom = Object.prototype.hasOwnProperty.call(customThemes, cfg.preset);
      document.getElementById('brand-name').textContent = resolved.label;
      document.getElementById('brand-tag').hidden = !isCustom;
      document.getElementById('title-pill').title = isCustom ? resolved.label + ' · Custom Mod' : resolved.label;

      document.getElementById('col-accent').value = accent;
      document.getElementById('col-b1').value = cc.beamPrimary || sc.beamA;
      document.getElementById('col-b2').value = cc.beamSecondary || sc.beamB;
      document.getElementById('col-wait').value = waitCol;
      document.getElementById('col-tint').value = tint;
    }

    function syncSeg(id, val) {
      document.querySelectorAll('#' + id + ' .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.val === val));
    }

    function renderAll() {
      applyCssVars(state);
      const effMode = state.reactive ? previewMode : 'working';
      const z = state.glowZone || 'composer-tasks';
      document.body.classList.toggle('waiting', effMode === 'waiting');
      document.body.classList.toggle('error', effMode === 'error');
      document.body.classList.toggle('zone-composer', z === 'composer-tasks' || z === 'composer' || z === 'all');
      document.body.classList.toggle('zone-tasks',    z === 'composer-tasks' || z === 'tasks'    || z === 'all');
      document.body.classList.toggle('zone-frame',    z === 'frame' || z === 'all');
      document.body.classList.toggle('zone-off',      z === 'off');

      document.getElementById('stage').innerHTML = buildScene({
        mode: effMode,
        burst: effMode === 'waiting' || effMode === 'error' ? burstCounter : undefined,
        config: state,
        customThemes,
      });

      const runLabels = {
        working: '● Refactor Auth API [RUNNING · Bash]',
        tool:    '▸ Refactor Auth API [TOOL · pytest]',
        waiting: '◐ Refactor Auth API [WAIT · APPROVE]',
        error:   '✕ Refactor Auth API [ERROR · exit 1]',
      };
      document.getElementById('ap-run-label').textContent = runLabels[effMode];
      document.getElementById('zone-badge').textContent = 'Zone: ' + z;
      document.getElementById('zone-lbl').textContent = z;
      document.getElementById('beam-lbl').textContent = state.beamStyle;
      document.getElementById('composer-chip').textContent = state.beamStyle + ' · ' + z;
      document.getElementById('reactive-toggle').textContent = state.reactive ? 'Reactive: On' : 'Reactive: Off';
      document.getElementById('lbl-blur').textContent = state.glassBlur + 'px';
      document.getElementById('lbl-op').textContent = Math.round(state.glassOpacity * 100) + '%';
      document.getElementById('rng-blur').value = String(state.glassBlur);
      document.getElementById('rng-op').value = String(Math.round(state.glassOpacity * 100));
      document.getElementById('opt-pack-lbl').textContent =
        state.core === 'none' && state.companion === 'none' ? 'off' : state.core + '/' + state.companion;

      syncSeg('seg-zone', z);
      syncSeg('seg-beam', state.beamStyle);
      syncSeg('seg-core', state.core);
      syncSeg('seg-companion', state.companion);

      document.querySelectorAll('#preset-grid .preset-card').forEach(b => b.classList.toggle('active', b.dataset.preset === state.preset));
      document.querySelectorAll('#mode-seg .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.mode === previewMode));

      const activeCustom = Object.prototype.hasOwnProperty.call(customThemes, state.preset) ? customThemes[state.preset] : null;
      if (activeCustom) {
        document.getElementById('cmd-out').textContent = '/aurora import ' + JSON.stringify(buildExportableCustomTheme(activeCustom));
      } else {
        const exportObj = { ...state };
        if (!exportObj.customColors || Object.keys(exportObj.customColors).length === 0) delete exportObj.customColors;
        document.getElementById('cmd-out').textContent = '/aurora import ' + JSON.stringify(exportObj);
      }
    }

    const hasPreset = id => BUILTIN_PRESETS.some(p => p.id === id);
    const pickPreset = (id, fb) => (hasPreset(id) ? id : fb);
    const pickBeam = (b, fb) => ((window.AuroraEngine.BEAM_STYLES || []).includes(b) ? b : fb);

    function setChatMode(on) {
      document.body.classList.toggle('chat-mode', on);
      document.getElementById('btn-chat-mode').setAttribute('aria-pressed', String(on));
      document.getElementById('chat-builder').hidden = !on;
    }

    const PRESET_ORDER = [
      'apple-glass', 'braun-industrial',
      'pixel-craft', 'obsidian-eclipse',
      'linear-cyber', 'kyoto-paper',
      'swiss-bauhaus', 'crt-phosphor',
      'nordic-frost', 'pokemon-volt',
    ];
    const OPTIONAL = new Set(['pokemon-volt']);
    const FALLBACK_LABEL = { 'swiss-bauhaus': 'Swiss Bauhaus', 'crt-phosphor': 'CRT Phosphor', 'nordic-frost': 'Nordic Frost' };

    const grid = document.getElementById('preset-grid');
    grid.innerHTML = '';
    PRESET_ORDER.forEach(id => {
      const p = BUILTIN_PRESETS.find(x => x.id === id);
      const btn = document.createElement('button');
      btn.className = 'preset-card' + (p ? '' : ' is-missing');
      btn.dataset.preset = id;
      btn.title = p ? p.label : FALLBACK_LABEL[id] + ' (engine update pending)';
      const orb = document.createElement('span'); orb.className = 'p-orb';
      orb.style.background = p ? 'linear-gradient(135deg, ' + p.scene.beamA + ', ' + p.scene.beamB + ')' : '#334';
      const name = document.createElement('span'); name.className = 'pc-name';
      name.textContent = p ? p.shortLabel.replace(/^[^A-Za-z0-9]+/, '') : FALLBACK_LABEL[id];
      const meta = document.createElement('span'); meta.className = 'pc-meta';
      if (p && p.mode === 'light') meta.insertAdjacentHTML('beforeend', '<svg class="ic sm"><use href="#i-sun"/></svg>');
      if (OPTIONAL.has(id)) meta.insertAdjacentHTML('beforeend', '<span class="opt-tag">Opt.</span>');
      btn.append(orb, name, meta);
      if (p) btn.onclick = () => {
        demoRun++;
        setChatMode(false);
        document.getElementById('chatmod-status').textContent = 'ready';
        document.querySelectorAll('.prompt-chip').forEach(c => c.classList.remove('running'));
        state = configForPreset(id, customThemes, state.reactive);
        renderAll();
      };
      grid.appendChild(btn);
    });
    if (PRESET_ORDER.some(id => !hasPreset(id))) console.warn('[aurora] presets missing from engine:', PRESET_ORDER.filter(id => !hasPreset(id)));

    function bindSeg(id, field) {
      document.querySelectorAll('#' + id + ' .seg-btn').forEach(b => {
        b.onclick = () => { state[field] = b.dataset.val; renderAll(); };
      });
    }
    bindSeg('seg-zone', 'glowZone');
    bindSeg('seg-beam', 'beamStyle');
    bindSeg('seg-core', 'core');
    bindSeg('seg-companion', 'companion');

    const KNOWN_BEAMS = window.AuroraEngine.BEAM_STYLES;
    if (KNOWN_BEAMS) document.querySelectorAll('#seg-beam .seg-btn').forEach(b => {
      if (!KNOWN_BEAMS.includes(b.dataset.val)) { b.disabled = true; b.title = 'Needs engine v3 beam renderer'; }
    });

    document.querySelectorAll('#mode-seg .seg-btn').forEach(b => {
      b.onclick = () => {
        previewMode = b.dataset.mode;
        if (previewMode === 'waiting' || previewMode === 'error') burstCounter += 17;
        renderAll();
      };
    });

    document.getElementById('btn-glass').onclick = () => document.body.classList.toggle('no-glass');
    document.getElementById('btn-collapse').onclick = () => document.body.classList.add('studio-collapsed');
    document.getElementById('btn-expand').onclick = () => document.body.classList.remove('studio-collapsed');
    document.getElementById('reactive-toggle').onclick = () => { state.reactive = !state.reactive; renderAll(); };
    document.getElementById('rng-blur').oninput = e => { state.glassBlur = Number(e.target.value); renderAll(); };
    document.getElementById('rng-op').oninput = e => { state.glassOpacity = Number(e.target.value) / 100; renderAll(); };

    function setCustomColor(key, val) { state.customColors = { ...(state.customColors || {}), [key]: val }; renderAll(); }
    document.getElementById('col-accent').oninput = e => setCustomColor('accent', e.target.value);
    document.getElementById('col-b1').oninput = e => setCustomColor('beamPrimary', e.target.value);
    document.getElementById('col-b2').oninput = e => setCustomColor('beamSecondary', e.target.value);
    document.getElementById('col-wait').oninput = e => setCustomColor('waitingColor', e.target.value);
    document.getElementById('col-tint').oninput = e => setCustomColor('tint', e.target.value);
    document.getElementById('clear-colors').onclick = () => { delete state.customColors; renderAll(); };

    function flashToast(msg) {
      const el = document.getElementById('toast');
      el.textContent = msg;
      setTimeout(() => { if (el.textContent === msg) el.textContent = ''; }, 2600);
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

    const RECIPES = {
      'cyber-rain': {
        prompt: 'Create a Cyber Rain Night mod — deep slate glass, electric cyan + violet dual beam on dialog & running tasks, warm amber wait pulse — and activate it now',
        def: {
          id: 'cyber-rain', label: 'Cyber Rain Night', mode: 'dark',
          description: 'Deep slate glass, cyan + violet dual beam, warm amber wait pulse',
          basePreset: pickPreset('linear-cyber', 'apple-glass'),
          roles: { accent: '#38d9f5', warning: '#f0c451', danger: '#f26476', success: '#4dd698', pro: '#a78bfa' },
          surfaces: { 'surface-0': '#070b15', 'surface-1': '#0d1323', 'surface-2': '#121a2d', 'surface-3': '#162036', 'text-primary': '#f2f8ff', 'text-secondary': '#c3d3ec', 'text-muted': '#8ea1c2' },
          sceneColors: { skyCenter: '#11203a', skyMid: '#0b1324', skyEdge: '#05080f', beamA: '#22d3ee', beamB: '#a78bfa', beamC: '#38bdf8', beamD: '#c084fc', waitMain: '#f5c851', waitHot: '#fef3c7' },
          config: {
            glowZone: 'composer-tasks', beamStyle: pickBeam('cyber', 'liquid'), atmosphere: 'cybergrid',
            glassBlur: 22, glassOpacity: 0.66,
            customColors: { accent: '#38d9f5', beamPrimary: '#22d3ee', beamSecondary: '#a78bfa', waitingColor: '#f5c851', tint: '#070b15' },
          },
        },
      },
      'swiss-titanium': {
        prompt: 'Make a Swiss Titanium Warm mod — warm titanium paper, signal-orange single beam on the dialog only, hairline rules — activate it',
        def: {
          id: 'swiss-titanium', label: 'Swiss Titanium Warm', mode: 'light',
          description: 'Warm titanium paper, signal-orange beam, editorial hairlines',
          basePreset: pickPreset('swiss-bauhaus', 'kyoto-paper'),
          roles: { accent: '#c2410c', warning: '#985700', danger: '#c42b1f', success: '#18794e', pro: '#6d3fd6' },
          surfaces: { 'surface-0': '#fafaf7', 'surface-1': '#fdfdfb', 'surface-2': '#ffffff', 'surface-3': '#ffffff', 'text-primary': '#0c0c0b', 'text-secondary': '#3b3b38', 'text-muted': '#5d5c57' },
          sceneColors: { skyCenter: '#ffffff', skyMid: '#f7f5ef', skyEdge: '#eae6dc', beamA: '#d4572a', beamB: '#8a8f98', beamC: '#e07a4f', beamD: '#a3a8b0', waitMain: '#d99a1e', waitHot: '#fcd34d' },
          config: {
            glowZone: 'composer', beamStyle: pickBeam('swiss', 'minimal'), atmosphere: hasPreset('swiss-bauhaus') ? 'swiss' : 'aurora',
            glassBlur: 14, glassOpacity: 0.78,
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

    const DEMO_TS = Number(QS.get('demoTs')) || null;
    const sleep = ms => new Promise(r => setTimeout(r, ms));

    function showGlassToast(msg, ms = 2600) {
      const t = document.getElementById('glass-toast');
      t.querySelector('span').textContent = msg;
      t.classList.add('in');
      clearTimeout(showGlassToast._h);
      showGlassToast._h = setTimeout(() => t.classList.remove('in'), ms);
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
      document.querySelectorAll('.prompt-chip').forEach(c => c.classList.toggle('running', c.dataset.recipe === recipeId));
      $('chatmod-status').textContent = 'synthesising';

      setChatMode(true);
      $('cb-user').classList.remove('in'); $('cb-card').classList.remove('in'); $('cb-json').hidden = true;
      document.querySelectorAll('.cb-steps li').forEach(li => li.classList.remove('active', 'done'));
      $('cb-path').textContent = '~/.claude/aurora-themes/' + def.id + '.json';
      $('cb-problems').textContent = '…'; $('cb-ts').textContent = '';

      const composer = document.querySelector('.composer'), hint = $('composer-hint');
      const prevHint = 'Dialog glow tracks active state — or describe a custom mod in chat…';
      composer.classList.add('typing');
      if (!(await typeInto(hint, recipe.prompt, 1600, run))) { clearInterval(timer); return false; }
      await sleep(220);
      if (run !== demoRun) { composer.classList.remove('typing'); hint.textContent = prevHint; clearInterval(timer); return false; }
      composer.classList.remove('typing'); hint.textContent = prevHint;
      $('cb-user').textContent = recipe.prompt; $('cb-user').classList.add('in');
      await sleep(260); if (run !== demoRun) { clearInterval(timer); return false; }
      $('cb-card').classList.add('in');

      const steps = [...document.querySelectorAll('.cb-steps li')];
      const finish = async (i, before) => {
        steps[i].classList.add('active'); await sleep(before);
        steps[i].classList.remove('active'); steps[i].classList.add('done');
      };
      steps[0].classList.add('active'); await sleep(450);
      const problems = auditRecipe(def);
      $('cb-problems').textContent = problems.length + ' contrast problem' + (problems.length === 1 ? '' : 's');
      if (problems.length) console.warn('[aurora] audit', def.id, problems);
      steps[0].classList.remove('active'); steps[0].classList.add('done');
      if (run !== demoRun) { clearInterval(timer); return false; }

      await finish(1, 520);
      $('cb-json-name').textContent = def.id + '.json';
      $('cb-json-body').textContent = JSON.stringify({
        id: def.id, label: def.label, basePreset: def.basePreset, mode: def.mode,
        sceneColors: { beamA: def.sceneColors.beamA, beamB: def.sceneColors.beamB, waitMain: def.sceneColors.waitMain },
        config: { glowZone: def.config.glowZone, beamStyle: def.config.beamStyle },
      }, null, 2);
      $('cb-json').querySelector('.cb-ok').textContent = problems.length + ' problems';
      $('cb-json').hidden = false;
      if (run !== demoRun) { clearInterval(timer); return false; }

      steps[2].classList.add('active'); await sleep(380);
      const ts = DEMO_TS ?? Date.now();
      $('cb-ts').textContent = '(ts: ' + String(ts).slice(0, 5) + '…)';
      await sleep(220); if (run !== demoRun) { clearInterval(timer); return false; }

      customThemes = { ...customThemes, [def.id]: def };
      state = configForPreset(def.id, customThemes, state.reactive);
      renderAll();
      steps[2].classList.remove('active'); steps[2].classList.add('done');
      showGlassToast('Applied custom mod: ' + def.label);
      $('chatmod-status').textContent = 'live · ' + def.id;
      document.querySelectorAll('.prompt-chip').forEach(c => c.classList.remove('running'));
      clearInterval(timer);
      return true;
    };

    document.getElementById('btn-chat-mode').onclick = () => {
      const on = !document.body.classList.contains('chat-mode');
      if (on) window.playChatBuilderDemo('cyber-rain');
      else { demoRun++; setChatMode(false); }
    };
    document.querySelectorAll('.prompt-chip[data-recipe]').forEach(c => { c.onclick = () => window.playChatBuilderDemo(c.dataset.recipe); });

    renderAll();
    window.__auroraReady = true;
  </script>
</body>
</html>
`

const ALLOWED = new Set([0x25CF, 0x25D0, 0x25CB, 0x2713, 0x2726, 0x2715, 0x25B8, 0x229E, 0x00B7, 0x2192, 0x2014, 0x2013, 0x2026, 0x00D7])
const shellOnly = html.replace(bundledEngine, '')
const bad = []
for (const ch of shellOnly) {
  const cp = ch.codePointAt(0)
  const risky = cp === 0xFE0F || (cp >= 0x1F000 && cp <= 0x1FAFF) || (cp >= 0x2190 && cp <= 0x2BFF) || (cp >= 0x2300 && cp <= 0x23FF)
  if (risky && !ALLOWED.has(cp)) bad.push(`U+${cp.toString(16).toUpperCase()} "${ch}"`)
}
if (bad.length) {
  console.error('Tofu-risk glyphs in preview shell:', [...new Set(bad)].join(', '))
  process.exit(1)
}
const shellNoPack = shellOnly.replace(/<details class="opt-pack[^"]*"[\s\S]*?<\/details>/, '')
if (/pok[eé]mon|pikachu|pok[eé]ball/i.test(shellNoPack.replace(/pokemon-volt/g, ''))) {
  console.error('Pokémon reference outside the optional pack')
  process.exit(1)
}

const out = resolve(ROOT, 'preview.html')
writeFileSync(out, html, 'utf8')
console.log(`Generated Claude Aurora Studio v3.0 at ${out} (${html.length} bytes)`)
