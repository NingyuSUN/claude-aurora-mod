#!/usr/bin/env node
/**
 * Builds the zero-install interactive Luxury Visual Studio (`preview.html`)
 * by bundling the exact TypeScript scene engine & presets from `mods/pokemon-aurora/hooks/`
 * via esbuild — showcasing Apple Liquid Glass, Braun Industrial, Retro Pixel,
 * Obsidian Gold, Linear Prism, Kyoto Light, and optional Pokémon styles
 * with Agy-Powertools style targeted Composer + Running-Task glows.
 */

import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const ROOT = resolve(import.meta.dirname, '..')
const MOD_HOOKS = resolve(ROOT, 'mods', 'pokemon-aurora', 'hooks')

const entrySource = `
export { BUILTIN_PRESETS, configForPreset, resolveThemePreset } from './presets.ts';
export { buildScene } from './scene/index.ts';
export { DEFAULT_CONFIG } from './config.ts';
`

const bundledEngine = execFileSync(
  'npx',
  [
    '--yes',
    'esbuild',
    '--bundle',
    '--format=iife',
    '--global-name=AuroraEngine',
    '--loader=ts',
    '--target=es2022',
    '--minify-whitespace',
  ],
  {
    cwd: MOD_HOOKS,
    input: entrySource,
    encoding: 'utf8',
    maxBuffer: 10 * 1024 * 1024,
  }
)

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Claude Aurora Mod — Targeted Task & Dialog Glow Studio</title>
  <style>
    :root {
      --surface0: #070a12;
      --surface1: #0d121f;
      --surface2: #121828;
      --text1: #f4f7ff;
      --text2: #c5d1ea;
      --text3: #8f9fbf;
      --accent: #60a5fa;
      --accent2: #c084fc;
      --wait: #f5c851;
      --err: #f43f5e;
      --glass-tint: 8, 11, 20;
      --glass-opacity: 0.62;
      --glass-blur: 20px;
      --hairline: rgba(255, 255, 255, 0.08);
      --spec-top: rgba(255, 255, 255, 0.13);
      --radius-shell: 18px;
      --radius-card: 12px;
    }
    body.light {
      --hairline: rgba(20, 15, 32, 0.09);
      --spec-top: rgba(255, 255, 255, 0.72);
    }
    body.style-industrial { --radius-shell: 8px; --radius-card: 5px; }
    body.style-pixel { --radius-shell: 4px; --radius-card: 2px; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%; height: 100%; overflow: hidden;
      background: var(--surface0); color: var(--text1);
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "PingFang SC", "Segoe UI", sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .stage { position: fixed; inset: 0; }
    .stage svg { width: 100%; height: 100%; display: block; }

    /* Claude Desktop Shell — stays calm unless Full-App Frame glow is turned on */
    .desktop-shell {
      position: fixed; inset: 16px; border-radius: var(--radius-shell);
      background: rgba(var(--glass-tint), var(--glass-opacity));
      backdrop-filter: blur(var(--glass-blur)) saturate(145%);
      -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(145%);
      border: 1px solid var(--hairline);
      box-shadow: inset 0 1px 0 var(--spec-top), 0 24px 64px rgba(0, 0, 0, 0.44);
      display: grid; grid-template-rows: 42px 1fr; overflow: hidden;
      transition: opacity 0.28s ease, border-color 0.3s ease, border-radius 0.25s ease;
    }
    body.zone-frame .desktop-shell { border-color: color-mix(in srgb, var(--accent) 42%, var(--hairline)); }
    body.no-glass .desktop-shell { opacity: 0; pointer-events: none; }

    .titlebar {
      display: flex; align-items: center; justify-content: space-between;
      padding: 0 16px; border-bottom: 1px solid var(--hairline);
      background: color-mix(in srgb, var(--surface1) 46%, transparent);
    }
    .traffic { display: flex; gap: 7px; align-items: center; }
    .traffic span { width: 10px; height: 10px; border-radius: 50%; opacity: 0.78; }
    .t-r { background: #ff5f57; } .t-y { background: #febc2e; } .t-g { background: #28c840; }
    .title-pill {
      display: inline-flex; align-items: center; gap: 8px;
      font-size: 12px; font-weight: 600; color: var(--text2);
      padding: 4px 12px; border-radius: 999px;
      background: color-mix(in srgb, var(--text1) 5%, transparent);
      border: 1px solid var(--hairline);
    }
    .live-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 10px var(--accent); }
    body.waiting .live-dot { background: var(--wait); box-shadow: 0 0 12px var(--wait); }
    body.error .live-dot { background: var(--err); box-shadow: 0 0 12px var(--err); }
    .title-spacer { width: 52px; }

    .workspace { display: grid; grid-template-columns: 238px 1fr; min-height: 0; }
    .sidebar {
      border-right: 1px solid var(--hairline);
      padding: 14px 12px; display: flex; flex-direction: column; gap: 8px;
      background: color-mix(in srgb, var(--surface1) 44%, transparent);
    }
    .sb-section { font-size: 10px; font-weight: 700; letter-spacing: 0.9px; text-transform: uppercase; color: var(--text3); padding: 4px 6px 2px; display: flex; justify-content: space-between; }

    /* Task Cards: crystal-clear Running vs Waiting vs Idle visual separation! */
    @keyframes beam-slide { 0% { transform: translateX(-110%); } 100% { transform: translateX(220%); } }
    @keyframes dot-pulse { 0%, 100% { opacity: 0.45; } 50% { opacity: 1; } }

    .task-card {
      position: relative; overflow: hidden;
      padding: 9px 11px; border-radius: var(--radius-card);
      border: 1px solid var(--hairline);
      background: color-mix(in srgb, var(--text1) 3%, transparent);
      display: flex; flex-direction: column; gap: 3px;
      transition: all 0.25s ease;
    }
    .task-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 12px; font-weight: 600; color: var(--text1); }
    .task-sub { font-size: 10.5px; color: var(--text3); display: flex; justify-content: space-between; }
    .task-badge { font-size: 9.5px; font-weight: 700; letter-spacing: 0.5px; padding: 2px 6px; border-radius: 999px; }

    /* RUNNING task card — glows brightly ONLY when tasks glow zone is enabled */
    .task-card.is-running {
      background: color-mix(in srgb, var(--accent) 11%, transparent);
      border-color: color-mix(in srgb, var(--accent) 32%, transparent);
    }
    .task-card.is-running .task-badge { background: color-mix(in srgb, var(--accent) 20%, transparent); color: var(--accent); }
    body.zone-tasks .task-card.is-running {
      border-color: color-mix(in srgb, var(--accent) 72%, transparent);
      box-shadow: 0 0 22px color-mix(in srgb, var(--accent) 26%, transparent), inset 2px 0 0 var(--accent);
    }
    body.zone-tasks .task-card.is-running::after {
      content: ""; position: absolute; left: 0; bottom: 0; width: 48%; height: 2.5px;
      background: linear-gradient(90deg, transparent, var(--accent), #ffffff, var(--accent2), transparent);
      animation: beam-slide 2.4s linear infinite;
    }
    body.zone-tasks.style-pixel .task-card.is-running::after {
      height: 3px; background: repeating-linear-gradient(90deg, var(--accent) 0 8px, transparent 8px 12px);
      animation: beam-slide 2.0s steps(12) infinite;
    }
    body.zone-tasks .task-card.is-running .t-dot { animation: dot-pulse 1.3s ease-in-out infinite; }
    body.error.zone-tasks .task-card.is-running {
      border-color: rgba(244, 63, 94, 0.78);
      box-shadow: 0 0 24px rgba(244, 63, 94, 0.3), inset 2px 0 0 #f43f5e;
    }
    body.error.zone-tasks .task-card.is-running::after {
      background: linear-gradient(90deg, transparent, #f43f5e, #fecdd3, #f43f5e, transparent);
      animation-duration: 1.2s;
    }

    /* WAITING task card — amber highlight for approval needed */
    .task-card.is-waiting {
      background: rgba(245, 200, 81, 0.08);
      border-color: rgba(245, 200, 81, 0.28);
    }
    .task-card.is-waiting .task-badge { background: rgba(245, 200, 81, 0.2); color: var(--wait); }
    body.zone-tasks .task-card.is-waiting {
      border-color: rgba(245, 200, 81, 0.65);
      box-shadow: 0 0 18px rgba(245, 200, 81, 0.2), inset 2px 0 0 var(--wait);
    }
    body.zone-tasks .task-card.is-waiting::after {
      content: ""; position: absolute; left: 0; bottom: 0; width: 45%; height: 2px;
      background: linear-gradient(90deg, transparent, #d98a2b, #fef3c7, #f5c851, transparent);
      animation: beam-slide 3.0s ease-in-out infinite;
    }

    /* IDLE / DONE task cards — explicitly ZERO glow so user immediately distinguishes active vs idle */
    .task-card.is-idle { opacity: 0.56; }
    .task-card.is-idle .task-badge { background: color-mix(in srgb, var(--text1) 8%, transparent); color: var(--text3); }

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
      align-self: flex-end; max-width: 84%;
      padding: 10px 15px; border-radius: 14px 14px 4px 14px;
      font-size: 13px; line-height: 1.55; font-weight: 500;
      background: color-mix(in srgb, var(--accent) 16%, transparent);
      border: 1px solid color-mix(in srgb, var(--accent) 30%, transparent);
    }
    .msg-ai {
      display: flex; flex-direction: column; gap: 10px;
      padding: 15px 17px; border-radius: var(--radius-card);
      background: color-mix(in srgb, var(--surface1) 66%, transparent);
      border: 1px solid var(--hairline); box-shadow: inset 0 1px 0 var(--spec-top);
    }
    .ai-head { display: flex; align-items: center; justify-content: space-between; font-size: 11.5px; color: var(--text3); }
    .ai-badge {
      font-size: 10.5px; font-weight: 600; padding: 3px 9px; border-radius: 999px;
      background: color-mix(in srgb, var(--accent) 16%, transparent);
      color: var(--accent); border: 1px solid color-mix(in srgb, var(--accent) 30%, transparent);
    }
    .ai-copy { font-size: 13px; line-height: 1.62; color: var(--text2); }
    .ai-copy strong { color: var(--text1); }

    .code-card {
      border-radius: 9px; overflow: hidden; border: 1px solid var(--hairline);
      background: color-mix(in srgb, var(--surface0) 80%, transparent);
      font-family: ui-monospace, "JetBrains Mono", Menlo, monospace; font-size: 11px; line-height: 1.65;
    }
    .code-bar { display: flex; justify-content: space-between; padding: 5px 11px; border-bottom: 1px solid var(--hairline); font-size: 10.5px; color: var(--text3); }
    .code-body { padding: 9px 11px; color: var(--text2); }
    .c-kw { color: var(--accent2); } .c-fn { color: var(--accent); } .c-str { color: #4dd698; } .c-cm { color: var(--text3); }
    .c-add { background: rgba(77, 214, 152, 0.11); display: block; margin: 0 -11px; padding: 0 11px; border-left: 2px solid #4dd698; }

    /* Live AbovePrompt Task Strip right above composer */
    .composer-stack { display: flex; flex-direction: column; gap: 7px; }
    .above-prompt {
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      padding: 6px 12px; border-radius: 10px; font-size: 11px;
      background: color-mix(in srgb, var(--surface1) 74%, transparent);
      border: 1px solid var(--hairline); color: var(--text2);
      transition: opacity 0.2s ease;
    }
    body:not(.zone-tasks) .above-prompt { opacity: 0.45; }
    .ap-pills { display: flex; gap: 10px; align-items: center; }
    .ap-run { color: var(--accent); font-weight: 700; }
    .ap-wait { color: var(--wait); font-weight: 700; }

    /* Focused Dialog / Composer Box with Agy-Powertools Border Beam */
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
    body.zone-composer .composer::before { top: 0; left: 0; animation: beam-slide 3.2s ease-in-out infinite; }
    body.zone-composer .composer::after { bottom: 0; left: 0; animation: beam-slide 3.2s ease-in-out 1.6s infinite; }
    body.zone-composer.style-pixel .composer::before, body.zone-composer.style-pixel .composer::after {
      height: 3px; background: repeating-linear-gradient(90deg, var(--accent) 0 10px, transparent 10px 14px);
      animation-timing-function: steps(14);
    }
    body.zone-composer.waiting .composer {
      border-color: rgba(245, 200, 81, 0.78);
      box-shadow: inset 0 1px 0 var(--spec-top), 0 0 32px rgba(245, 200, 81, 0.28);
    }
    body.zone-composer.waiting .composer::before, body.zone-composer.waiting .composer::after {
      background: linear-gradient(90deg, transparent, #d98a2b, #fef3c7, #f5c851, transparent);
    }
    body.zone-composer.error .composer {
      border-color: rgba(244, 63, 94, 0.82);
      box-shadow: inset 0 1px 0 var(--spec-top), 0 0 32px rgba(244, 63, 94, 0.3);
    }
    body.zone-composer.error .composer::before, body.zone-composer.error .composer::after {
      background: linear-gradient(90deg, transparent, #f43f5e, #fecdd3, #f43f5e, transparent);
      animation-duration: 1.5s;
    }
    .composer-text { font-size: 12.5px; color: var(--text2); }
    .composer-chip {
      font-size: 10.5px; font-weight: 700; padding: 4px 10px; border-radius: 999px;
      background: color-mix(in srgb, var(--accent) 18%, transparent); color: var(--accent); white-space: nowrap;
    }

    /* Floating Studio Inspector */
    .studio {
      position: fixed; top: 24px; right: 24px; z-index: 30;
      width: 348px; max-height: calc(100vh - 48px); overflow-y: auto;
      padding: 12px 13px; border-radius: 16px;
      display: flex; flex-direction: column; gap: 8px;
      background: rgba(9, 12, 22, 0.88); color: #f4f7ff;
      border: 1px solid rgba(255, 255, 255, 0.12);
      backdrop-filter: blur(26px) saturate(165%); -webkit-backdrop-filter: blur(26px) saturate(165%);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 24px 60px rgba(0, 0, 0, 0.55);
      transition: transform 0.24s ease;
    }
    .studio::-webkit-scrollbar { width: 4px; }
    .studio::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.16); border-radius: 4px; }
    body.studio-collapsed .studio { transform: translateX(calc(100% + 36px)); }
    .studio-fab { position: fixed; top: 24px; right: 24px; z-index: 29; display: none; }
    body.studio-collapsed .studio-fab { display: inline-flex; }

    .st-head { display: flex; justify-content: space-between; align-items: center; padding-bottom: 4px; border-bottom: 1px solid rgba(255,255,255,0.08); }
    .st-title { font-size: 12.5px; font-weight: 700; color: #f8fafc; display: flex; align-items: center; gap: 6px; }
    .st-title-dot { width: 8px; height: 8px; border-radius: 50%; background: linear-gradient(135deg, #60a5fa, #ff7847); }
    .st-head-btns { display: flex; gap: 5px; }

    .sec { display: flex; flex-direction: column; gap: 4px; }
    .sec-hd { font-size: 9.8px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.7px; color: #8c9bb8; display: flex; justify-content: space-between; align-items: center; }

    .preset-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 5px; }
    .preset-card {
      cursor: pointer; display: flex; align-items: center; gap: 7px;
      padding: 6px 8px; border-radius: 9px; text-align: left;
      background: rgba(255, 255, 255, 0.04); color: #dce5f7;
      border: 1px solid rgba(255, 255, 255, 0.08); font-size: 11px; font-weight: 600; transition: all 0.15s ease;
    }
    .preset-card:hover { background: rgba(255, 255, 255, 0.08); }
    .preset-card.active {
      background: rgba(96, 165, 250, 0.18); color: #ffffff; border-color: rgba(96, 165, 250, 0.7);
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.16);
    }
    .p-orb { width: 13px; height: 13px; border-radius: 50%; flex-shrink: 0; border: 1px solid rgba(255,255,255,0.3); }

    .seg {
      display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 3px;
      padding: 3px; border-radius: 9px; background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.07);
    }
    .seg-btn {
      cursor: pointer; border: none; border-radius: 6px; padding: 4.5px 3px;
      font-size: 10px; font-weight: 600; background: transparent; color: #9aa8c4; transition: all 0.15s ease; white-space: nowrap;
    }
    .seg-btn:hover { color: #e2e8f0; }
    .seg-btn.active { background: rgba(255, 255, 255, 0.15); color: #ffffff; }
    .seg-btn.wait.active { background: rgba(245, 200, 81, 0.28); color: #fef08a; }
    .seg-btn.err.active { background: rgba(244, 63, 94, 0.32); color: #ffe4e6; }

    .btn {
      cursor: pointer; border: 1px solid rgba(255, 255, 255, 0.12); border-radius: 8px;
      padding: 5px 8px; font-size: 10.5px; font-weight: 600;
      background: rgba(255, 255, 255, 0.06); color: #e2e8f0; transition: all 0.15s ease;
    }
    .btn.primary { background: linear-gradient(135deg, #60a5fa, #818cf8); color: #060914; border: none; padding: 6.5px 10px; font-weight: 700; }
    .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
    input[type="range"] { -webkit-appearance: none; appearance: none; width: 100%; height: 4px; border-radius: 999px; background: rgba(255,255,255,0.14); }
    input[type="range"]::-webkit-slider-thumb { -webkit-appearance: none; width: 12px; height: 12px; border-radius: 50%; background: #ffffff; border: 2px solid #60a5fa; cursor: pointer; }
    .swatches { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; }
    .sw { display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: 9px; color: #9aa8c4; }
    .sw input[type="color"] { width: 100%; height: 20px; border: 1px solid rgba(255,255,255,0.18); border-radius: 6px; background: transparent; cursor: pointer; padding: 1px; }
    .cmd-out {
      font-family: ui-monospace, Menlo, monospace; font-size: 9.8px;
      background: rgba(4, 7, 16, 0.78); color: #93c5fd; padding: 5px 7px; border-radius: 7px;
      border: 1px solid rgba(96, 165, 250, 0.22); word-break: break-all; max-height: 38px; overflow-y: auto;
    }
    .toast { font-size: 10px; color: #4dd698; min-height: 13px; }
  </style>
</head>
<body>
  <div id="stage" class="stage"></div>

  <div class="desktop-shell">
    <header class="titlebar">
      <div class="traffic"><span class="t-r"></span><span class="t-y"></span><span class="t-g"></span></div>
      <div class="title-pill"><span class="live-dot"></span><span id="brand-name">Apple Liquid Glass</span></div>
      <div class="title-spacer"></div>
    </header>
    <div class="workspace">
      <aside class="sidebar">
        <div class="sb-section"><span>Active Tasks</span><span style="color:var(--accent)">2 live</span></div>

        <div class="task-card is-running">
          <div class="task-top"><span><span class="t-dot" style="color:var(--accent)">●</span> Refactor Auth API</span><span class="task-badge">RUN</span></div>
          <div class="task-sub"><span>Bash · pytest</span><span>14s</span></div>
        </div>

        <div class="task-card is-waiting">
          <div class="task-top"><span><span style="color:var(--wait)">◐</span> Deploy Staging</span><span class="task-badge">WAIT</span></div>
          <div class="task-sub"><span>Needs approval</span><span>git push</span></div>
        </div>

        <div class="sb-section" style="margin-top:6px"><span>Idle / Finished</span><span>quiet</span></div>

        <div class="task-card is-idle">
          <div class="task-top"><span>○ Docs Cleanup</span><span class="task-badge">IDLE</span></div>
          <div class="task-sub"><span>No glow · calm</span><span>3m ago</span></div>
        </div>

        <div class="task-card is-idle">
          <div class="task-top"><span>✓ Unit Tests</span><span class="task-badge">DONE</span></div>
          <div class="task-sub"><span>21/21 passing</span><span>8m ago</span></div>
        </div>

        <div class="sb-meta">
          <strong>Targeted Task Glow</strong>
          Only active tasks &amp; the dialog box glow — idle threads stay quiet.
        </div>
      </aside>

      <main class="main">
        <div class="chat">
          <div class="msg-user">/aurora — switch styles &amp; target only running tasks + dialog box</div>
          <div class="msg-ai">
            <div class="ai-head">
              <span>Claude Code · Desktop Mod</span>
              <span class="ai-badge" id="zone-badge">Zone: composer-tasks</span>
            </div>
            <div class="ai-copy">
              <strong>Claude Aurora Mod</strong> illuminates only what matters: your active <strong>Dialog Box</strong> and <strong>Running / Waiting Tasks</strong>. Pick from <strong>Apple Liquid Glass</strong>, <strong>Braun Industrial</strong>, <strong>Retro Pixel</strong>, <strong>Obsidian Gold</strong>, <strong>Linear Prism</strong>, <strong>Kyoto Light</strong>, or the optional <strong>Pokémon</strong> pack.
            </div>
            <div class="code-card">
              <div class="code-bar"><span>hooks/register.tsx</span><span style="color:#4dd698;font-weight:600">21/21 tests passing</span></div>
              <div class="code-body">
                <div><span class="c-cm">// Track running subagents &amp; target glow strictly to active zones</span></div>
                <div class="c-add"><span class="c-kw">on</span>(<span class="c-str">'agent.spawn'</span>, ($) =&gt; <span class="c-fn">upsertTask</span>($, id, { status: <span class="c-str">'running'</span> }))</div>
                <div><span class="c-fn">beams</span>(ctx, config.beamStyle, config.glowZone) <span class="c-cm">// composer-tasks</span></div>
              </div>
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
            <span class="composer-text" id="composer-hint">Dialog glow tracks active state — idle stays calm…</span>
            <span class="composer-chip" id="composer-chip">liquid · composer-tasks</span>
          </div>
        </div>
      </main>
    </div>
  </div>

  <button id="btn-expand" class="btn primary studio-fab">✦ Studio</button>

  <aside class="studio">
    <div class="st-head">
      <div class="st-title"><span class="st-title-dot"></span>Claude Aurora Studio</div>
      <div class="st-head-btns">
        <button id="btn-glass" class="btn">◫ Glass</button>
        <button id="btn-collapse" class="btn">✕</button>
      </div>
    </div>

    <div class="sec">
      <div class="sec-hd"><span>Style Presets · 7 Curated Looks</span></div>
      <div class="preset-grid" id="preset-grid"></div>
    </div>

    <div class="sec">
      <div class="sec-hd"><span>Glow Target · Selectable Zones</span></div>
      <div class="seg" id="seg-zone">
        <button class="seg-btn" data-val="composer-tasks">Dialog+Tasks</button>
        <button class="seg-btn" data-val="composer">Dialog</button>
        <button class="seg-btn" data-val="tasks">Tasks</button>
        <button class="seg-btn" data-val="frame">Frame</button>
        <button class="seg-btn" data-val="all">All</button>
      </div>
    </div>

    <div class="sec">
      <div class="sec-hd"><span>Task State Preview</span><span id="reactive-toggle" style="cursor:pointer;color:#60a5fa">Reactive: On</span></div>
      <div class="seg" id="mode-seg">
        <button class="seg-btn active" data-mode="working">⚡ Run</button>
        <button class="seg-btn" data-mode="tool">⚙ Tool</button>
        <button class="seg-btn wait" data-mode="waiting">★ Wait</button>
        <button class="seg-btn err" data-mode="error">▲ Error</button>
      </div>
    </div>

    <div class="sec">
      <div class="sec-hd"><span>Beam Engine</span></div>
      <div class="seg" id="seg-beam">
        <button class="seg-btn" data-val="liquid">Liquid</button>
        <button class="seg-btn" data-val="industrial">Indust.</button>
        <button class="seg-btn" data-val="pixel">Pixel</button>
        <button class="seg-btn" data-val="aurora">Aurora</button>
        <button class="seg-btn" data-val="minimal">Minimal</button>
      </div>
    </div>

    <div class="sec">
      <div class="sec-hd"><span>Optional Anime Pack (Core / Buddy)</span></div>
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
      <div class="sec-hd"><span>Custom Colors</span><span id="clear-colors" style="cursor:pointer;color:#60a5fa">Reset</span></div>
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
        <button id="btn-copy" class="btn primary">⧉ Copy /aurora</button>
        <button id="btn-download" class="btn">↓ Export .json</button>
      </div>
      <div class="toast" id="toast"></div>
    </div>
  </aside>

  <script>
${bundledEngine}
  </script>
  <script>
    const { BUILTIN_PRESETS, configForPreset, resolveThemePreset, buildScene, DEFAULT_CONFIG } = window.AuroraEngine;

    let customThemes = {};
    let state = { ...DEFAULT_CONFIG };
    let previewMode = 'working';
    let burstCounter = 250025;

    function hexToRgbTuple(hex) {
      const h = (hex || '#080b14').replace('#', '');
      return parseInt(h.slice(0,2),16) + ', ' + parseInt(h.slice(2,4),16) + ', ' + parseInt(h.slice(4,6),16);
    }

    function applyCssVars(cfg) {
      const resolved = resolveThemePreset(cfg.preset, customThemes);
      const ui = resolved.uiBase.ui;
      const sc = resolved.scene;
      const cc = cfg.customColors || {};
      const accent = cc.accent || resolved.custom?.roles?.accent || ui.roles.accent;
      const accent2 = cc.beamSecondary || sc.beamB;
      const tint = cc.tint || sc.glassTint;
      const s0 = cc.surface || resolved.custom?.surfaces?.['surface-0'] || ui.anchors['surface-0'];

      const root = document.documentElement.style;
      root.setProperty('--surface0', s0);
      root.setProperty('--surface1', ui.anchors['surface-1']);
      root.setProperty('--surface2', ui.anchors['surface-2']);
      root.setProperty('--text1', resolved.custom?.surfaces?.['text-primary'] || ui.anchors['text-primary']);
      root.setProperty('--text2', ui.anchors['text-secondary']);
      root.setProperty('--text3', ui.anchors['text-muted']);
      root.setProperty('--accent', accent);
      root.setProperty('--accent2', accent2);
      root.setProperty('--glass-tint', hexToRgbTuple(tint));
      root.setProperty('--glass-opacity', String(cfg.glassOpacity));
      root.setProperty('--glass-blur', cfg.glassBlur + 'px');

      document.body.classList.toggle('light', resolved.mode === 'light');
      document.body.classList.toggle('style-industrial', cfg.atmosphere === 'industrial' || cfg.beamStyle === 'industrial');
      document.body.classList.toggle('style-pixel', cfg.atmosphere === 'pixel' || cfg.beamStyle === 'pixel');
      document.getElementById('brand-name').textContent = resolved.label;
      document.getElementById('col-accent').value = accent;
      document.getElementById('col-b1').value = cc.beamPrimary || sc.beamA;
      document.getElementById('col-b2').value = cc.beamSecondary || sc.beamB;
      document.getElementById('col-wait').value = cc.waitingColor || sc.waitMain;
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
      document.body.classList.toggle('zone-tasks', z === 'composer-tasks' || z === 'tasks' || z === 'all');
      document.body.classList.toggle('zone-frame', z === 'frame' || z === 'all');

      document.getElementById('stage').innerHTML = buildScene({
        mode: effMode,
        burst: effMode === 'waiting' || effMode === 'error' ? burstCounter : undefined,
        config: state,
        customThemes,
      });

      const runLabels = {
        working: '● Refactor Auth API [RUNNING · Bash]',
        tool: '⚙ Refactor Auth API [OVERDRIVE · pytest]',
        waiting: '★ Refactor Auth API [WAITING APPROVAL]',
        error: '▲ Refactor Auth API [ERROR · exit 1]',
      };
      document.getElementById('ap-run-label').textContent = runLabels[effMode];
      document.getElementById('zone-badge').textContent = 'Zone: ' + z;
      document.getElementById('composer-chip').textContent = state.beamStyle + ' · ' + z;
      document.getElementById('reactive-toggle').textContent = state.reactive ? 'Reactive: On' : 'Reactive: Off';
      document.getElementById('lbl-blur').textContent = state.glassBlur + 'px';
      document.getElementById('lbl-op').textContent = Math.round(state.glassOpacity * 100) + '%';
      document.getElementById('rng-blur').value = String(state.glassBlur);
      document.getElementById('rng-op').value = String(Math.round(state.glassOpacity * 100));

      syncSeg('seg-zone', z);
      syncSeg('seg-beam', state.beamStyle);
      syncSeg('seg-core', state.core);
      syncSeg('seg-companion', state.companion);

      document.querySelectorAll('#preset-grid .preset-card').forEach(b => b.classList.toggle('active', b.dataset.preset === state.preset));
      document.querySelectorAll('#mode-seg .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.mode === previewMode));

      const exportObj = { ...state };
      if (!exportObj.customColors || Object.keys(exportObj.customColors).length === 0) delete exportObj.customColors;
      document.getElementById('cmd-out').textContent = '/aurora import ' + JSON.stringify(exportObj);
    }

    const grid = document.getElementById('preset-grid');
    BUILTIN_PRESETS.forEach(p => {
      const btn = document.createElement('button');
      btn.className = 'preset-card';
      btn.dataset.preset = p.id;
      const orb = document.createElement('span');
      orb.className = 'p-orb';
      orb.style.background = 'linear-gradient(135deg, ' + p.scene.beamA + ', ' + p.scene.beamB + ')';
      const txt = document.createElement('span');
      txt.textContent = p.shortLabel.replace(/^[^A-Za-z0-9]+/, '') + (p.mode === 'light' ? ' ☀' : '');
      btn.appendChild(orb);
      btn.appendChild(txt);
      btn.onclick = () => { state = configForPreset(p.id, customThemes, state.reactive); renderAll(); };
      grid.appendChild(btn);
    });

    function bindSeg(id, field) {
      document.querySelectorAll('#' + id + ' .seg-btn').forEach(b => {
        b.onclick = () => { state[field] = b.dataset.val; renderAll(); };
      });
    }
    bindSeg('seg-zone', 'glowZone');
    bindSeg('seg-beam', 'beamStyle');
    bindSeg('seg-core', 'core');
    bindSeg('seg-companion', 'companion');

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

    document.getElementById('btn-download').onclick = () => {
      const resolved = resolveThemePreset(state.preset, customThemes);
      const id = 'custom-' + state.preset.slice(0, 12);
      const payload = { id, label: resolved.label + ' Remix', basePreset: resolved.base.id, mode: resolved.mode, config: { ...state } };
      delete payload.config.preset;
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = id + '.json';
      a.click();
      flashToast('✓ Exported ' + id + '.json');
    };

    renderAll();
  </script>
</body>
</html>
`

const out = resolve(ROOT, 'preview.html')
writeFileSync(out, html, 'utf8')
console.log(`Generated v2.0 Targeted Task & Dialog Glow Studio at ${out} (${html.length} bytes)`)
