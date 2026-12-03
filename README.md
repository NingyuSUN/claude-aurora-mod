<div align="center">
  <img src="mods/aurora-studio/.claude-plugin/icon.png" width="84" height="84" alt="Claude Aurora Mod Icon" />
  <h1>Claude Aurora Mod</h1>
  <p><strong>Targeted Dialog &amp; Running-Task Glow · Conversational Mod Builder · 10 Curated Design Styles for Claude Desktop</strong></p>
  <p>Illuminate only your active <strong>Composer Dialog Box</strong> and <strong>Running / Waiting Tasks</strong> while idle threads stay calm · <strong>Chat in Claude Code to generate &amp; auto-apply custom mods live</strong> · <strong>10 WCAG-AA verified styles</strong> (Apple Liquid Glass · Braun Industrial · Retro Pixel · Swiss Editorial Light · Phosphor Terminal · Obsidian Eclipse · Kyoto Washi Light · Nordic Frost · Linear Prism · optional pack)</p>
  <p>
    <strong>English</strong> | <a href="README_ZH.md">简体中文</a>
  </p>
  <p>
    <img src="https://img.shields.io/badge/Claude%20Desktop-2.1.325%E2%80%932.1.335%2B-60a5fa?style=flat-square" alt="Claude Desktop 2.1.325–2.1.335+" />
    <img src="https://img.shields.io/badge/Platform-macOS%20%7C%20Windows%20%7C%20Linux-818cf8?style=flat-square" alt="Platform" />
    <img src="https://img.shields.io/badge/Styles-10%20WCAG--AA%20Presets-38bdf8?style=flat-square" alt="10 Presets" />
    <img src="https://img.shields.io/badge/Tests-48%2F48%20Passing-10b981?style=flat-square" alt="Tests" />
    <img src="https://img.shields.io/badge/License-MIT-34d399?style=flat-square" alt="MIT License" />
  </p>
</div>

<p align="center">
  <a href="docs/v4/demo.mp4">
    <img src="docs/v4/demo.gif" alt="Claude Aurora Mod v3.0 — 10 Design Styles, Targeted Dialog & Running-Task Glow Zones, and Live Chat-to-Mod Synthesis" width="100%" />
  </a>
  <br />
  <sub>Switching Apple Liquid Glass, Braun Industrial, Retro Pixel, Swiss Editorial Light, Phosphor Terminal, Obsidian Eclipse &amp; Kyoto Light — plus selectable Glow Zones and live conversational mod synthesis (click for the <a href="docs/v4/demo.mp4">1120p HD MP4</a>)</sub>
</p>

---

## 1. Targeted Glow Zones — Know Instantly Which Tasks Are Running

Unlike full-screen glow themes that wash the entire window in distracting motion, **Claude Aurora Mod** follows the `agy-powertools` high-signal philosophy: **illuminate only the active zones that demand attention**, so you can tell at a glance which tasks are actively running, which need approval, and which are idle or finished.

<p align="center">
  <img src="docs/v4/glow-zones.gif" alt="Selectable Glow Zones: Dialog+Tasks, Dialog Only, Tasks Only, Full Frame, Waiting Amber Beacon, Error Crimson & Quiet Off" width="92%" />
</p>

| Glow Zone (`glowZone`) | What Glows | Best For |
| --- | --- | --- |
| **`composer-tasks`** *(Default)* | Active **Composer Dialog Box** + live **Running / Waiting Task Bar** | Everyday multitasking — crisp signal, calm workspace |
| **`composer`** | Active **Dialog Box** border beam only | Minimal distraction while writing &amp; reading code |
| **`tasks`** | **Running / Waiting Task** indicators only | Monitoring parallel background subagents at a glance |
| **`frame`** | Subtle perimeter window edge | Ambient status awareness |
| **`all`** | Dialog Box + Running Tasks + subtle outer frame | Full showcase / multi-monitor visibility |
| **`off`** | Zero animated glow beams (clean static palette &amp; frosted glass) | Maximum focus / battery saver |

- **Live Multi-Task &amp; Subagent Tracking (`agent.spawn`)**: Automatically renders an `AbovePrompt` status bar distinguishing **● RUNNING** (style-tailored active beam), **◐ WAITING** (warm amber approval beacon), **✕ ERROR** (crimson alert), and quiet **IDLE / DONE** threads.

---

## 2. Chat in Claude Code to Generate &amp; Apply Your Own Mod (Zero Manual Reload)

Describe any workspace look or live adjustment in plain English or Chinese right inside your Claude Desktop / Claude Code chat — **no manual JSON editing, no `/aurora reload`, and no restart required**:

<p align="center">
  <img src="docs/v4/chat-builder.gif" alt="Chat in Claude Code to synthesize, WCAG-AA audit, and auto-activate a custom mod live via .activate.json" width="92%" />
</p>

- **Full Custom Mod from Natural Language**:
  > *"Create a Cyber Rain Night mod with deep slate glass, electric cyan + violet glow on the dialog and running tasks, and warm amber wait pulse — activate it now."*
  > *"帮我做一个温润钛白包豪斯亮色主题，只让底部输入框发信号橙色流光并立即启用。"*
- **Instant Live Tweak (`configPatch`) Without Creating a File**:
  > *"Make only running tasks glow and slow the motion down to calm."*
- **How Auto-Activation Works Under the Hood**:
  1. The bundled **`create-aurora-theme`** skill designs a cohesive dark or light palette, targeted `glowZone`, beam engine, and optional vector `customSvg`.
  2. Before activating, Claude runs the zero-dependency **`scripts/validate-theme.mjs`** CLI against `make-colors.js` and Desktop SVG sandbox rules to guarantee **0 WCAG AA contrast problems** and 100% sanitizer safety.
  3. Claude writes `~/.claude/aurora-themes/<id>.json` and atomically updates `~/.claude/aurora-themes/.activate.json` (`{ "id": "<id>", "ts": <epoch_ms> }` or `{ "configPatch": { ... }, "ts": <epoch_ms> }`).
  4. On `tool.call`, `turn.complete`, and `session.start`, `aurora-studio` detects the new timestamp watermark, reloads disk themes, applies the look immediately in the current session, persists state via `$.store`, and fires a confirmation toast (`Applied custom mod: <Label>`).

---

## 3. 10 Curated Design Styles (Dark, Light, Industrial, Editorial &amp; Retro Hardware)

Built 100% on **official Claude Code Function Hooks &amp; the `Backdrop` API** — zero `<script>`, pure hardware-accelerated CSS, WCAG AA contrast verified (`0 problems` across all 10 presets), and full `prefers-reduced-motion` support:

| | | |
| :---: | :---: | :---: |
| <img src="docs/v4/apple-glass.gif" alt="Apple Liquid Glass" width="100%" /><br />**◉ Apple Liquid Glass** *(Default · Minimal)*<br /><sub>Cupertino titanium glass · Siri-prism liquid beam</sub> | <img src="docs/v4/braun-industrial.gif" alt="Braun Industrial" width="100%" /><br />**▣ Braun Industrial** *(Hardware · Rams / TE)*<br /><sub>Machined matte charcoal · Vernier ticks · Safety-orange LED</sub> | <img src="docs/v4/pixel-craft.gif" alt="Retro Pixel Craft" width="100%" /><br />**▦ Retro Pixel Craft** *(8-Bit · Crisp)*<br /><sub>Crisp pixel skyline · Stepped emerald pixel-block runner</sub> |
| <img src="docs/v4/swiss-bauhaus.gif" alt="Swiss Editorial Light" width="100%" /><br />**⊞ Swiss Editorial Light** *(Light Mode)*<br /><sub>Warm archival grid paper · Hairline rules · Vermilion signal</sub> | <img src="docs/v4/crt-phosphor.gif" alt="Phosphor Terminal" width="100%" /><br />**▸ Phosphor Terminal** *(Oscilloscope · CRT)*<br /><sub>Vector graticule telemetry · Stepped phosphor trace</sub> | <img src="docs/v4/obsidian-eclipse.gif" alt="Obsidian Eclipse" width="100%" /><br />**☾ Obsidian Eclipse** *(Quiet Luxury Dark)*<br /><sub>Burnished champagne-gold eclipse · Subtle obsidian sheen</sub> |
| <img src="docs/v4/kyoto-paper.gif" alt="Kyoto Washi Light" width="100%" /><br />**❀ Kyoto Washi Light** *(Light Mode)*<br /><sub>Daylight porcelain alabaster · Ink-wash sakura silk</sub> | <img src="docs/v4/nordic-frost.gif" alt="Nordic Glacier Glass" width="100%" /><br />**❖ Nordic Glacier Glass** *(Arctic Minimal)*<br /><sub>Frosted slate-blue glass · Glacial ice refraction</sub> | <img src="docs/v4/linear-cyber.gif" alt="Linear Prism" width="100%" /><br />**◆ Linear Prism** *(Developer Precision)*<br /><sub>Isometric indigo grid · Razor-sharp dual-rail beam</sub> |

> **Optional 10th Pack (`pokemon-volt`)**: All 9 primary design styles above run with `core: "none"` and `companion: "none"` (zero anime overlays). For users who want a playful companion look, `/aurora pokemon` enables **Pokémon Celestial** as an optional 10th pack.

---

## Why Claude Aurora Mod?

| Dimension | Traditional Theme Mods | **Claude Aurora Mod (`aurora-studio` v3.0)** |
| --- | --- | --- |
| **Glow Precision** | Whole-window styling with no task-level signal | **Selectable Glow Zones (`composer-tasks`, `composer`, `tasks`, `frame`, `all`, `off`)** + live **Running / Waiting / Error / Idle** subagent tracker |
| **Conversational Modding** | Manual file editing + manual reload/restart | **Chat to Create &amp; Auto-Apply**: natural language -> `validate-theme.mjs` WCAG AA check -> `.activate.json` instant hot-apply |
| **Design Craft** | Single aesthetic or static CSS overrides | **10 distinct WCAG-AA presets** across Cupertino glass, Braun industrial, Swiss editorial light, CRT phosphor, pixel craft, Nordic frost &amp; Kyoto light |
| **Architecture &amp; OS** | Unofficial CSS injection; brittle across updates | **100% official Claude Code Function Hooks &amp; `Backdrop` API** — native on **macOS, Windows &amp; Linux** (`--strict --profile directory` 0 warnings) |
| **Modular Freedom** | Monolithic whole-theme switches | **8 independently mixable layers**: 10 presets × 6 glow zones × 11 beam engines × 10 atmospheres × glass blur/opacity × speed × Hex overrides + sanitized `customSvg` |

---

## Quick Install

> Requirement: **Claude Code `2.1.325+`** (Claude Desktop **Code** tab).

### Option 1: Claude Desktop GUI (Easiest)

1. Open **Claude Desktop** → **Settings → Plugins**
2. Click **Add → Add marketplace**
3. Enter: `https://github.com/NingyuSUN/claude-aurora-mod.git`
4. Install **`aurora-studio`** (**Claude Aurora Mod**), restart Claude Desktop, and start a session in the Code tab!

### Option 2: Claude Code CLI

```sh
claude plugin marketplace add NingyuSUN/claude-aurora-mod
claude plugin install aurora-studio@claude-aurora-mod
```

### Option 3: Try Without Installing

```sh
git clone https://github.com/NingyuSUN/claude-aurora-mod.git
claude --plugin-dir ./claude-aurora-mod/mods/aurora-studio
```

---

## In-App `/aurora` Studio &amp; Commands

Every change is automatically persisted via `$.store` across restarts:

| Command | Description |
| --- | --- |
| `/aurora` | Toggle the full **Aurora Studio** panel (or click the always-visible **`[✦ Aurora]`** / **`[✦ Create]`** / **`[● ON]`** Quick Dock right above your prompt — zero typing required!) |
| `/aurora on \| off` | Master power switch — completely turn Claude Aurora **OFF** (`$.theme.clear()`, zero background overhead) or back **ON** anytime |
| `/aurora create [idea]` | Open visual **Create / Edit Mode** directly above your prompt (base styles, live color swatches, custom clickable **Buddy** support & one-click Save Mod; aliases: `make`, `build`) |
| `/aurora tap [reset]` | Tap your active **Buddy** (Steam **Bongo Cat** style bounce, paw-slap ripple, `+1` spark & persistent LED counter — supports `bongocat`, `gengar`, `pikachu`, `umbreon`, `eevee`, or your own **`customBuddy`** SVG; aliases: `bongo`, `pet`) |
| `/aurora eco [on\|off]` | Toggle **0fps Static Eco Mode** (ships in **0px-blur low-memory mode** by default; `/aurora eco off` enables frosted glass blur) |
| `/aurora <style>` | Switch instantly (`apple` / `industrial` / `braun` / `pixel` / `swiss` / `phosphor` / `crt` / `obsidian` / `linear` / `kyoto` / `light` / `nordic` / `pokemon` or any custom ID) |
| `/aurora set zone <zone>` | Choose exact glow target: `composer-tasks` · `composer` · `tasks` · `frame` · `all` · `off` |
| `/aurora set <key> <value>` | Fine-tune any single layer without resetting the rest |
| `/aurora save <id> [label]` | Save your current mix to plugin Store and `~/.claude/aurora-themes/<id>.json` |
| `/aurora delete <id>` | Delete a saved custom theme (aliases: `rm`, `remove`) |
| `/aurora reload` | Manually re-scan `~/.claude/aurora-themes/*.json` (automatic when chatting via `.activate.json`) |
| `/aurora test <state>` | Preview live states: `working` / `tool` / `waiting` / `error` |
| `/aurora export` | Export a one-line `/aurora import ...` share command |
| `/aurora import <json>` | Import a config snippet or a full custom theme JSON (e.g. [`examples/doubao-prism.json`](examples/doubao-prism.json), [`examples/deepseek-abyss.json`](examples/deepseek-abyss.json), [`examples/lucario-aura.json`](examples/lucario-aura.json)) |
| `/aurora list` / `/aurora reset` | Inspect active setup &amp; available themes / restore defaults |

<details>
<summary><strong>All <code>/aurora set</code> parameters</strong></summary>

- **`zone`** *(alias: `glow`, `glowZone`, `target`)*: `composer-tasks` | `composer` | `tasks` | `frame` | `all` | `off`
- **`beam`**: `liquid` | `industrial` | `pixel` | `swiss` | `phosphor` | `frost` | `cyber` | `aurora` | `pulse` | `minimal` | `off`
- **`sky`** *(atmosphere)*: `apple` | `industrial` | `pixel` | `swiss` | `phosphor` | `nordic` | `calm` | `cybergrid` | `aurora` | `starfall`
- **`core`** *(optional pack)*: `none` | `pokeball` | `masterball` | `greatball` | `ultraball`
- **`companion`** *(optional pack)*: `none` | `pikachu` | `umbreon` | `gengar` | `eevee`
- **`speed`**: `calm` | `normal` | `hyper` | `still` (zero-motion power saver)
- **`blur`**: `0`–`32` (frosted glass blur in px)
- **`opacity`**: `0.20`–`0.88` or `20%`–`88%` (glass overlay opacity)
- **`reactive`**: `on` | `off` (toggle state-reactive animations)
- **Custom Hex colors**: `accent` / `beamPrimary` / `beamSecondary` / `waitingColor` / `surface` / `tint` (`#RRGGBB` or `clear`)

</details>

---

## Zero-Install Browser Visual Studio ([`preview.html`](preview.html))

Open [`preview.html`](preview.html) locally in any browser to test all **10 curated styles**, toggle **Glow Targets (`Dialog+Tasks | Dialog | Tasks | Frame | All | Off`)**, click **Chat to Mod** to watch real-time `make-colors.js` WCAG AA auditing &amp; `.activate.json` synthesis, tweak colors/glass sliders, and click **Copy `/aurora`** or **Export `.json`**.

---

## Development &amp; Testing

```sh
claude plugin test mods/aurora-studio
node mods/aurora-studio/tests/validate-theme.test.mjs
claude plugin validate --strict --profile directory mods/aurora-studio
claude plugin validate --strict .
node scripts/build-preview.mjs
uvx --with playwright python3 scripts/record-showcase.py
```

---

## License

[MIT](LICENSE) — Community mod, not affiliated with Anthropic, Apple, Braun, or Nintendo / The Pokémon Company.
