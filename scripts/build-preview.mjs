#!/usr/bin/env node
/**
 * Builds the zero-install interactive Luxury Visual Studio (`preview.html`)
 * by bundling the exact TypeScript scene engine & presets from `mods/pokemon-aurora/hooks/`
 * via esbuild — guaranteeing 100% visual parity with the live Claude Desktop mod.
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
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Claude Aurora Mod — Luxury Flowing-Light Theme Studio</title>
  <style>
    :root {
      --surface0: #070a12;
      --surface1: #0d121f;
      --surface2: #121828;
      --text1: #f4f7ff;
      --text2: #c5d1ea;
      --text3: #8f9fbf;
      --accent: #60a5fa;
      --accent2: #818cf8;
      --glass-tint: 7, 10, 20;
      --glass-opacity: 0.58;
      --glass-blur: 18px;
      --hairline: rgba(255, 255, 255, 0.09);
      --spec-top: rgba(255, 255, 255, 0.14);
    }
    body.light {
      --hairline: rgba(20, 15, 32, 0.09);
      --spec-top: rgba(255, 255, 255, 0.72);
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%; height: 100%; overflow: hidden;
      background: var(--surface0); color: var(--text1);
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "PingFang SC", "Segoe UI", sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .stage { position: fixed; inset: 0; }
    .stage svg { width: 100%; height: 100%; display: block; }

    /* Luxury Liquid-Glass Claude Desktop Frame */
    .desktop-shell {
      position: fixed; inset: 16px; border-radius: 18px;
      background: rgba(var(--glass-tint), var(--glass-opacity));
      backdrop-filter: blur(var(--glass-blur)) saturate(145%);
      -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(145%);
      border: 1px solid color-mix(in srgb, var(--accent) 26%, var(--hairline));
      box-shadow:
        inset 0 1px 0 var(--spec-top),
        0 24px 64px rgba(0, 0, 0, 0.42),
        0 0 0 1px rgba(0, 0, 0, 0.25);
      display: grid; grid-template-rows: 42px 1fr; overflow: hidden;
      transition: opacity 0.28s ease, border-color 0.35s ease, box-shadow 0.35s ease;
    }
    body.waiting .desktop-shell { border-color: rgba(246, 200, 81, 0.48); }
    body.error .desktop-shell { border-color: rgba(244, 63, 94, 0.56); }
    body.no-glass .desktop-shell { opacity: 0; pointer-events: none; }

    /* Minimal macOS / Desktop Titlebar */
    .titlebar {
      display: flex; align-items: center; justify-content: space-between;
      padding: 0 16px;
      border-bottom: 1px solid var(--hairline);
      background: color-mix(in srgb, var(--surface1) 46%, transparent);
    }
    .traffic { display: flex; gap: 7px; align-items: center; }
    .traffic span { width: 10px; height: 10px; border-radius: 50%; opacity: 0.78; }
    .t-r { background: #ff5f57; } .t-y { background: #febc2e; } .t-g { background: #28c840; }
    .title-pill {
      display: inline-flex; align-items: center; gap: 8px;
      font-size: 12px; font-weight: 600; letter-spacing: 0.2px;
      color: var(--text2); padding: 4px 12px; border-radius: 999px;
      background: color-mix(in srgb, var(--text1) 5%, transparent);
      border: 1px solid var(--hairline);
    }
    .live-dot {
      width: 7px; height: 7px; border-radius: 50%;
      background: var(--accent); box-shadow: 0 0 10px var(--accent);
      transition: background 0.25s ease, box-shadow 0.25s ease;
    }
    body.waiting .live-dot { background: #f6c851; box-shadow: 0 0 12px #f6c851; }
    body.error .live-dot { background: #f43f5e; box-shadow: 0 0 12px #f43f5e; }
    .title-spacer { width: 52px; }

    .workspace { display: grid; grid-template-columns: 214px 1fr; min-height: 0; }
    .sidebar {
      border-right: 1px solid var(--hairline);
      padding: 16px 12px; display: flex; flex-direction: column; gap: 6px;
      background: color-mix(in srgb, var(--surface1) 38%, transparent);
    }
    .sb-section { font-size: 10px; font-weight: 700; letter-spacing: 0.9px; text-transform: uppercase; color: var(--text3); padding: 8px 10px 4px; }
    .nav-item {
      display: flex; align-items: center; gap: 9px;
      font-size: 12.5px; font-weight: 500; padding: 8px 10px; border-radius: 10px;
      color: var(--text2); transition: all 0.2s ease;
    }
    .nav-item.active {
      background: color-mix(in srgb, var(--accent) 16%, transparent);
      color: var(--text1);
      border: 1px solid color-mix(in srgb, var(--accent) 32%, transparent);
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.08);
    }
    body.waiting .nav-item.active { background: rgba(246, 200, 81, 0.16); border-color: rgba(246, 200, 81, 0.42); }
    body.error .nav-item.active { background: rgba(244, 63, 94, 0.16); border-color: rgba(244, 63, 94, 0.45); }
    .sb-meta {
      margin-top: auto; padding: 10px; border-radius: 11px;
      background: color-mix(in srgb, var(--text1) 4%, transparent);
      border: 1px solid var(--hairline);
      font-size: 11px; color: var(--text3); line-height: 1.5;
    }
    .sb-meta strong { color: var(--text2); font-weight: 600; display: block; margin-bottom: 2px; }

    /* Main Chat Area */
    .main {
      display: flex; flex-direction: column; justify-content: space-between;
      padding: 24px 30px 22px; max-width: 680px; min-height: 0;
    }
    .chat { display: flex; flex-direction: column; gap: 16px; }
    .msg-user {
      align-self: flex-end; max-width: 82%;
      padding: 11px 16px; border-radius: 16px 16px 4px 16px;
      font-size: 13.5px; line-height: 1.55; font-weight: 500;
      background: color-mix(in srgb, var(--accent) 17%, transparent);
      border: 1px solid color-mix(in srgb, var(--accent) 32%, transparent);
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.1);
    }
    .msg-ai {
      display: flex; flex-direction: column; gap: 11px;
      padding: 16px 18px; border-radius: 16px;
      background: color-mix(in srgb, var(--surface1) 66%, transparent);
      border: 1px solid var(--hairline);
      box-shadow: inset 0 1px 0 var(--spec-top);
    }
    .ai-head { display: flex; align-items: center; justify-content: space-between; font-size: 12px; color: var(--text3); }
    .ai-badge {
      display: inline-flex; align-items: center; gap: 6px;
      font-size: 11px; font-weight: 600; padding: 3px 9px; border-radius: 999px;
      background: color-mix(in srgb, var(--accent) 16%, transparent);
      color: var(--accent); border: 1px solid color-mix(in srgb, var(--accent) 30%, transparent);
    }
    .ai-copy { font-size: 13.5px; line-height: 1.65; color: var(--text2); }
    .ai-copy strong { color: var(--text1); }

    /* Sleek Syntax-Highlighted Code Diff Card */
    .code-card {
      border-radius: 11px; overflow: hidden;
      border: 1px solid var(--hairline);
      background: color-mix(in srgb, var(--surface0) 78%, transparent);
      font-family: ui-monospace, "JetBrains Mono", "SF Mono", Menlo, monospace;
      font-size: 11.5px; line-height: 1.65;
    }
    .code-bar {
      display: flex; justify-content: space-between; align-items: center;
      padding: 6px 12px; border-bottom: 1px solid var(--hairline);
      font-size: 11px; color: var(--text3);
      background: color-mix(in srgb, var(--text1) 3%, transparent);
    }
    .code-diff-pill { color: #4dd698; font-weight: 600; }
    .code-body { padding: 10px 12px; color: var(--text2); }
    .c-kw { color: var(--accent2); } .c-fn { color: var(--accent); } .c-str { color: #4dd698; } .c-cm { color: var(--text3); }
    .c-add { background: rgba(77, 214, 152, 0.11); display: block; margin: 0 -12px; padding: 0 12px; border-left: 2px solid #4dd698; }

    /* Agy-Powertools Luminous Floating Composer */
    .composer {
      border-radius: 15px; padding: 12px 16px;
      background: color-mix(in srgb, var(--surface1) 82%, transparent);
      border: 1px solid color-mix(in srgb, var(--accent) 44%, transparent);
      box-shadow:
        inset 0 1px 0 var(--spec-top),
        0 0 28px color-mix(in srgb, var(--accent) 18%, transparent);
      display: flex; justify-content: space-between; align-items: center; gap: 12px;
      transition: border-color 0.3s ease, box-shadow 0.3s ease;
    }
    body.waiting .composer {
      border-color: rgba(246, 200, 81, 0.68);
      box-shadow: inset 0 1px 0 var(--spec-top), 0 0 32px rgba(246, 200, 81, 0.24);
    }
    body.error .composer {
      border-color: rgba(244, 63, 94, 0.72);
      box-shadow: inset 0 1px 0 var(--spec-top), 0 0 32px rgba(244, 63, 94, 0.26);
    }
    .composer-text { font-size: 12.5px; color: var(--text2); }
    .composer-chip {
      font-size: 11px; font-weight: 600; padding: 4px 10px; border-radius: 999px;
      background: color-mix(in srgb, var(--accent) 18%, transparent);
      color: var(--accent); white-space: nowrap;
    }

    /* Luxury Floating Studio Inspector (Apple / Raycast Style) */
    .studio {
      position: fixed; top: 24px; right: 24px; z-index: 30;
      width: 344px; max-height: calc(100vh - 48px); overflow-y: auto;
      padding: 13px 14px; border-radius: 16px;
      display: flex; flex-direction: column; gap: 9px;
      background: rgba(9, 13, 24, 0.86); color: #f4f7ff;
      border: 1px solid rgba(255, 255, 255, 0.12);
      backdrop-filter: blur(26px) saturate(165%);
      -webkit-backdrop-filter: blur(26px) saturate(165%);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 24px 60px rgba(0, 0, 0, 0.55);
      transition: transform 0.24s ease;
    }
    .studio::-webkit-scrollbar { width: 4px; }
    .studio::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.16); border-radius: 4px; }
    body.studio-collapsed .studio { transform: translateX(calc(100% + 34px)); }
    .studio-fab { position: fixed; top: 24px; right: 24px; z-index: 29; display: none; }
    body.studio-collapsed .studio-fab { display: inline-flex; }

    .st-head { display: flex; justify-content: space-between; align-items: center; padding-bottom: 4px; border-bottom: 1px solid rgba(255,255,255,0.08); }
    .st-title { font-size: 12.5px; font-weight: 700; letter-spacing: 0.2px; color: #f8fafc; display: flex; align-items: center; gap: 6px; }
    .st-title-dot { width: 8px; height: 8px; border-radius: 50%; background: linear-gradient(135deg, #60a5fa, #c084fc); box-shadow: 0 0 10px rgba(96,165,250,0.7); }
    .st-head-btns { display: flex; gap: 5px; }

    .sec { display: flex; flex-direction: column; gap: 5px; }
    .sec-hd { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.75px; color: #8c9bb8; display: flex; justify-content: space-between; align-items: center; }

    /* Visual Preset Cards with Gradient Orbs */
    .preset-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; }
    .preset-card {
      cursor: pointer; display: flex; align-items: center; gap: 8px;
      padding: 7px 9px; border-radius: 10px; text-align: left;
      background: rgba(255, 255, 255, 0.04); color: #dce5f7;
      border: 1px solid rgba(255, 255, 255, 0.08);
      font-size: 11.5px; font-weight: 600; transition: all 0.16s ease;
    }
    .preset-card:hover { background: rgba(255, 255, 255, 0.08); border-color: rgba(255, 255, 255, 0.18); }
    .preset-card.active {
      background: rgba(96, 165, 250, 0.16); color: #ffffff;
      border-color: rgba(96, 165, 250, 0.65);
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.16), 0 0 14px rgba(96,165,250,0.18);
    }
    .p-orb { width: 14px; height: 14px; border-radius: 50%; flex-shrink: 0; border: 1px solid rgba(255,255,255,0.3); }

    /* Sleek Segmented Controls */
    .seg {
      display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 3px;
      padding: 3px; border-radius: 10px;
      background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.07);
    }
    .seg-btn {
      cursor: pointer; border: none; border-radius: 7px; padding: 5px 4px;
      font-size: 10.5px; font-weight: 600; background: transparent; color: #9aa8c4;
      transition: all 0.15s ease; white-space: nowrap;
    }
    .seg-btn:hover { color: #e2e8f0; }
    .seg-btn.active { background: rgba(255, 255, 255, 0.14); color: #ffffff; box-shadow: inset 0 1px 0 rgba(255,255,255,0.15); }
    .seg-btn.wait.active { background: rgba(246, 200, 81, 0.26); color: #fef08a; }
    .seg-btn.err.active { background: rgba(244, 63, 94, 0.3); color: #ffe4e6; }

    .btn {
      cursor: pointer; border: 1px solid rgba(255, 255, 255, 0.12); border-radius: 8px;
      padding: 5px 9px; font-size: 11px; font-weight: 600;
      background: rgba(255, 255, 255, 0.06); color: #e2e8f0; transition: all 0.15s ease;
    }
    .btn:hover { background: rgba(255, 255, 255, 0.12); border-color: rgba(255, 255, 255, 0.24); }
    .btn.primary {
      background: linear-gradient(135deg, #60a5fa, #818cf8); color: #060914; border: none;
      padding: 7px 11px; font-weight: 700; box-shadow: 0 4px 16px rgba(96, 165, 250, 0.32);
    }

    .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
    input[type="range"] {
      -webkit-appearance: none; appearance: none; width: 100%; height: 4px;
      border-radius: 999px; background: rgba(255,255,255,0.14); outline: none;
    }
    input[type="range"]::-webkit-slider-thumb {
      -webkit-appearance: none; width: 13px; height: 13px; border-radius: 50%;
      background: #ffffff; border: 2px solid #60a5fa; cursor: pointer;
    }
    .swatches { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; }
    .sw { display: flex; flex-direction: column; align-items: center; gap: 3px; font-size: 9.5px; color: #9aa8c4; }
    .sw input[type="color"] {
      width: 100%; height: 22px; border: 1px solid rgba(255,255,255,0.18);
      border-radius: 7px; background: transparent; cursor: pointer; padding: 1px;
    }

    .imp-row { display: flex; gap: 5px; }
    .imp-input {
      flex: 1; background: rgba(255,255,255,0.05); color: #f1f5f9;
      border: 1px solid rgba(255,255,255,0.1); border-radius: 8px;
      padding: 5px 8px; font-size: 11px; outline: none;
    }
    .cmd-out {
      font-family: ui-monospace, Menlo, monospace; font-size: 10px;
      background: rgba(4, 7, 16, 0.78); color: #93c5fd; padding: 6px 8px; border-radius: 8px;
      border: 1px solid rgba(96, 165, 250, 0.22); word-break: break-all; max-height: 44px; overflow-y: auto;
    }
    .toast { font-size: 10.5px; color: #4dd698; min-height: 14px; }
    @media (max-width: 1120px) {
      .workspace { grid-template-columns: 170px 1fr; }
      .main { padding: 16px 20px; padding-right: 364px; max-width: none; }
      body.studio-collapsed .main { padding-right: 22px; }
    }
  </style>
</head>
<body>
  <div id="stage" class="stage"></div>

  <div class="desktop-shell">
    <header class="titlebar">
      <div class="traffic"><span class="t-r"></span><span class="t-y"></span><span class="t-g"></span></div>
      <div class="title-pill"><span class="live-dot"></span><span id="brand-name">Celestial Volt · Pokémon</span></div>
      <div class="title-spacer"></div>
    </header>
    <div class="workspace">
      <aside class="sidebar">
        <div class="sb-section">Session</div>
        <div class="nav-item active" id="status-pill">⚡ Working · 极光流转</div>
        <div class="nav-item">◇ /aurora 面板</div>
        <div class="nav-item">✦ create-aurora-theme</div>
        <div class="sb-section">Workspace</div>
        <div class="nav-item">hooks/scene/sky.ts</div>
        <div class="nav-item">hooks/scene/beams.ts</div>
        <div class="sb-meta">
          <strong>Claude Aurora Mod</strong>
          官方 Function Hooks · 零脚本<br />WCAG AA 零告警 · 跨平台支持
        </div>
      </aside>
      <main class="main">
        <div class="chat">
          <div class="msg-user">/aurora — 切换高级流光主题，自由混搭图层</div>
          <div class="msg-ai">
            <div class="ai-head">
              <span>Claude Code · Desktop Backdrop</span>
              <span class="ai-badge" id="scene-badge">✦ 7-Layer Studio · 0 Warnings</span>
            </div>
            <div class="ai-copy">
              已启用 <strong>Claude Aurora Mod</strong>：支持<strong>黑金月蚀、星穹电光、紫晶霓虹、极境翡翠、熔金绯阳、樱雪瓷白</strong> 6 套电影级配色，并可将宝可梦能量核心与动漫剪影作为独立图层自由开关。
            </div>
            <div class="code-card">
              <div class="code-bar"><span>hooks/register.tsx</span><span class="code-diff-pill">+20/20 tests passing</span></div>
              <div class="code-body">
                <div><span class="c-cm">// Live Desktop Backdrop + AbovePrompt Studio Strip</span></div>
                <div class="c-add"><span class="c-kw">await</span> $.<span class="c-fn">theme</span>.<span class="c-fn">set</span>({ colors, backdrop: { scene: <span class="c-str">'pokemon-aurora'</span>, glass } })</div>
                <div><span class="c-kw">return</span> &lt;<span class="c-fn">Svg</span> source={<span class="c-fn">sceneFor</span>(signal, config)} isInteractive /&gt;</div>
              </div>
            </div>
          </div>
        </div>
        <div class="composer">
          <span class="composer-text" id="composer-hint">输入 /aurora 打开悬浮切换条，或在右侧调色台自由混搭后一键同步…</span>
          <span class="composer-chip" id="composer-chip">Aurora · 18px Glass</span>
        </div>
      </main>
    </div>
  </div>

  <button id="btn-expand" class="btn primary studio-fab">✦ Studio</button>

  <aside class="studio">
    <div class="st-head">
      <div class="st-title"><span class="st-title-dot"></span>Claude Aurora Studio</div>
      <div class="st-head-btns">
        <button id="btn-glass" class="btn">◫ 毛玻璃</button>
        <button id="btn-collapse" class="btn">✕</button>
      </div>
    </div>

    <div class="sec">
      <div class="sec-hd"><span>Presets · 主题预设 (Dark / Light)</span></div>
      <div class="preset-grid" id="preset-grid"></div>
    </div>

    <div class="sec">
      <div class="sec-hd"><span>Reactive State · 四态实时预览</span><span id="reactive-toggle" style="cursor:pointer;color:#60a5fa">联动: 开</span></div>
      <div class="seg" id="mode-seg">
        <button class="seg-btn active" data-mode="working">⚡ Working</button>
        <button class="seg-btn" data-mode="tool">⚙ Tool</button>
        <button class="seg-btn wait" data-mode="waiting">★ Waiting</button>
        <button class="seg-btn err" data-mode="error">▲ Error</button>
      </div>
    </div>

    <div class="sec">
      <div class="sec-hd"><span>Flowing Beams · 流光边框</span></div>
      <div class="seg" id="seg-beam">
        <button class="seg-btn" data-val="aurora">Aurora</button>
        <button class="seg-btn" data-val="pulse">Pulse</button>
        <button class="seg-btn" data-val="cyber">Cyber</button>
        <button class="seg-btn" data-val="minimal">Minimal</button>
        <button class="seg-btn" data-val="off">Off</button>
      </div>
    </div>

    <div class="sec">
      <div class="sec-hd"><span>Atmosphere · 天空氛围</span></div>
      <div class="seg" id="seg-sky">
        <button class="seg-btn" data-val="aurora">Silk</button>
        <button class="seg-btn" data-val="starfall">Comet</button>
        <button class="seg-btn" data-val="cybergrid">Cyber</button>
        <button class="seg-btn" data-val="calm">Eclipse</button>
      </div>
    </div>

    <div class="sec">
      <div class="sec-hd"><span>Energy Core · 精灵球核心（可选）</span></div>
      <div class="seg" id="seg-core">
        <button class="seg-btn" data-val="none">None</button>
        <button class="seg-btn" data-val="pokeball">Poké</button>
        <button class="seg-btn" data-val="masterball">Master</button>
        <button class="seg-btn" data-val="greatball">Great</button>
        <button class="seg-btn" data-val="ultraball">Ultra</button>
      </div>
    </div>

    <div class="sec">
      <div class="sec-hd"><span>Companion · 动漫伙伴（可选）</span></div>
      <div class="seg" id="seg-companion">
        <button class="seg-btn" data-val="none">None</button>
        <button class="seg-btn" data-val="pikachu">Pikachu</button>
        <button class="seg-btn" data-val="umbreon">Umbreon</button>
        <button class="seg-btn" data-val="gengar">Gengar</button>
        <button class="seg-btn" data-val="eevee">Eevee</button>
      </div>
    </div>

    <div class="row2">
      <div class="sec">
        <div class="sec-hd"><span>Blur</span><span id="lbl-blur">18px</span></div>
        <input id="rng-blur" type="range" min="0" max="32" step="1" value="18" />
      </div>
      <div class="sec">
        <div class="sec-hd"><span>Glass</span><span id="lbl-op">58%</span></div>
        <input id="rng-op" type="range" min="20" max="88" step="2" value="58" />
      </div>
    </div>

    <div class="sec">
      <div class="sec-hd"><span>Custom Colors</span><span id="clear-colors" style="cursor:pointer;color:#60a5fa">Reset</span></div>
      <div class="swatches">
        <label class="sw">Accent<input id="col-accent" type="color" value="#60a5fa" /></label>
        <label class="sw">Beam 1<input id="col-b1" type="color" value="#60a5fa" /></label>
        <label class="sw">Beam 2<input id="col-b2" type="color" value="#818cf8" /></label>
        <label class="sw">Wait<input id="col-wait" type="color" value="#f6c851" /></label>
        <label class="sw">Tint<input id="col-tint" type="color" value="#070a14" /></label>
      </div>
    </div>

    <div class="sec">
      <div class="imp-row">
        <input id="imp-box" class="imp-input" type="text" placeholder="粘贴 /aurora import ... 或 JSON" />
        <button id="btn-import" class="btn">导入</button>
      </div>
      <div class="cmd-out" id="cmd-out"></div>
      <div class="row2">
        <button id="btn-copy" class="btn primary">⧉ 复制 /aurora 命令</button>
        <button id="btn-download" class="btn">↓ 导出 .json</button>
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
      const h = (hex || '#070a14').replace('#', '');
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
      document.body.classList.toggle('waiting', effMode === 'waiting');
      document.body.classList.toggle('error', effMode === 'error');
      document.getElementById('stage').innerHTML = buildScene({
        mode: effMode,
        burst: effMode === 'waiting' || effMode === 'error' ? burstCounter : undefined,
        config: state,
        customThemes,
      });

      const labels = {
        working: '⚡ Working · 极光流转',
        tool: '⚙ Tool Surge · 超频加速',
        waiting: '★ Waiting · 琥珀金星芒',
        error: '▲ Error · 绯红警示',
      };
      document.getElementById('status-pill').textContent = labels[effMode];
      document.getElementById('composer-chip').textContent = state.beamStyle + ' · ' + state.glassBlur + 'px Glass';
      document.getElementById('reactive-toggle').textContent = state.reactive ? '联动: 开' : '联动: 关';
      document.getElementById('lbl-blur').textContent = state.glassBlur + 'px';
      document.getElementById('lbl-op').textContent = Math.round(state.glassOpacity * 100) + '%';
      document.getElementById('rng-blur').value = String(state.glassBlur);
      document.getElementById('rng-op').value = String(Math.round(state.glassOpacity * 100));

      syncSeg('seg-beam', state.beamStyle);
      syncSeg('seg-sky', state.atmosphere);
      syncSeg('seg-core', state.core);
      syncSeg('seg-companion', state.companion);

      document.querySelectorAll('#preset-grid .preset-card').forEach(b => b.classList.toggle('active', b.dataset.preset === state.preset));
      document.querySelectorAll('#mode-seg .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.mode === previewMode));

      const exportObj = { ...state };
      if (!exportObj.customColors || Object.keys(exportObj.customColors).length === 0) delete exportObj.customColors;
      const cmd = '/aurora import ' + JSON.stringify(exportObj);
      document.getElementById('cmd-out').textContent = cmd;
      try { history.replaceState(null, '', '#cfg=' + encodeURIComponent(JSON.stringify(exportObj))); } catch {}
    }

    // Build preset cards with luminous 2-tone gradient orbs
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
      btn.onclick = () => {
        state = configForPreset(p.id, customThemes, state.reactive);
        renderAll();
      };
      grid.appendChild(btn);
    });

    function bindSeg(id, field) {
      document.querySelectorAll('#' + id + ' .seg-btn').forEach(b => {
        b.onclick = () => { state[field] = b.dataset.val; renderAll(); };
      });
    }
    bindSeg('seg-beam', 'beamStyle');
    bindSeg('seg-sky', 'atmosphere');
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

    function setCustomColor(key, val) {
      state.customColors = { ...(state.customColors || {}), [key]: val };
      renderAll();
    }
    document.getElementById('col-accent').oninput = e => setCustomColor('accent', e.target.value);
    document.getElementById('col-b1').oninput = e => setCustomColor('beamPrimary', e.target.value);
    document.getElementById('col-b2').oninput = e => setCustomColor('beamSecondary', e.target.value);
    document.getElementById('col-wait').oninput = e => setCustomColor('waitingColor', e.target.value);
    document.getElementById('col-tint').oninput = e => setCustomColor('tint', e.target.value);
    document.getElementById('clear-colors').onclick = () => { delete state.customColors; renderAll(); };

    function flashToast(msg) {
      const el = document.getElementById('toast');
      el.textContent = msg;
      setTimeout(() => { if (el.textContent === msg) el.textContent = ''; }, 2800);
    }

    document.getElementById('btn-import').onclick = () => {
      const raw = document.getElementById('imp-box').value.trim().replace(/^\\/aurora\\s+import\\s+/i, '');
      if (!raw) return;
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.id === 'string' && parsed.config) {
          customThemes[parsed.id] = parsed;
          state = configForPreset(parsed.id, customThemes, state.reactive);
          flashToast('✓ 已导入主题: ' + (parsed.label || parsed.id));
        } else if (parsed && typeof parsed === 'object') {
          state = { ...state, ...parsed };
          flashToast('✓ 已应用导入配置');
        }
        renderAll();
      } catch {
        flashToast('× 无效 JSON 格式');
      }
    };

    document.getElementById('btn-copy').onclick = async () => {
      const cmd = document.getElementById('cmd-out').textContent;
      try { await navigator.clipboard.writeText(cmd); flashToast('✓ 已复制，直接粘贴到 Claude Desktop 即可生效'); }
      catch { flashToast('请手动复制上方命令'); }
    };

    document.getElementById('btn-download').onclick = () => {
      const resolved = resolveThemePreset(state.preset, customThemes);
      const id = 'custom-' + state.preset.slice(0, 12);
      const payload = {
        id,
        label: resolved.label + ' Remix',
        description: 'Exported from Claude Aurora Studio',
        basePreset: resolved.base.id,
        mode: resolved.mode,
        config: {
          beamStyle: state.beamStyle,
          core: state.core,
          companion: state.companion,
          atmosphere: state.atmosphere,
          glassBlur: state.glassBlur,
          glassOpacity: state.glassOpacity,
          speed: state.speed,
          reactive: state.reactive,
          ...(state.customColors ? { customColors: state.customColors } : {}),
        },
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = id + '.json';
      a.click();
      flashToast('✓ 已导出 ' + id + '.json');
    };

    // Hydrate from URL hash if present
    try {
      const m = location.hash.match(/cfg=([^&]+)/);
      if (m) { state = { ...state, ...JSON.parse(decodeURIComponent(m[1])) }; }
    } catch {}

    renderAll();
  </script>
</body>
</html>
`

const out = resolve(ROOT, 'preview.html')
writeFileSync(out, html, 'utf8')
console.log(`Generated Luxury Studio preview.html (${html.length} bytes, zero-drift esbuild bundle)`)
