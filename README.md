<div align="center">
  <img src="mods/aurora-studio/.claude-plugin/icon.png" width="84" height="84" alt="Claude Aurora Mod Icon" />
  <h1>Claude Aurora Mod</h1>
  <p><strong>PowerTools-Style Sidebar &amp; Dialog Glow · 1-Click Quick Dock &amp; Create Mode · Bongo-Cat Clickable Buddy · Low-Memory by Default</strong></p>
  <p>Always-visible 1-click <strong>Quick Dock</strong> (<code>✦ Aurora</code> · <code>✦ Create</code> · <code>● ON/OFF</code> · <code>✦ Buddy Tap</code> — zero typing required) · <strong>PowerTools multi-task sidebar aurora sweeps</strong> · <strong>Chat to generate custom Mods &amp; custom 2-pose clickable Buddies live</strong> · <strong>0px-blur low-memory default</strong> · <strong>10 WCAG-AA verified styles</strong></p>
  <p>
    <strong>English</strong> | <a href="README_ZH.md">简体中文</a>
  </p>
  <p>
    <img src="https://img.shields.io/badge/Version-v3.5.0-6366f1?style=flat-square" alt="v3.5.0" />
    <img src="https://img.shields.io/badge/Claude%20Desktop-2.1.325%E2%80%932.1.335%2B-60a5fa?style=flat-square" alt="Claude Desktop 2.1.325–2.1.335+" />
    <img src="https://img.shields.io/badge/Platform-macOS%20%7C%20Windows%20%7C%20Linux-818cf8?style=flat-square" alt="Platform" />
    <img src="https://img.shields.io/badge/Memory-Low--Memory%20Default-14b8a6?style=flat-square" alt="Low-Memory Default" />
    <img src="https://img.shields.io/badge/Tests-52%2F52%20Passing-10b981?style=flat-square" alt="52/52 Tests Passing" />
    <img src="https://img.shields.io/badge/License-MIT-34d399?style=flat-square" alt="MIT License" />
  </p>
</div>

<p align="center">
  <a href="docs/v4/demo.mp4">
    <img src="docs/v4/demo.gif" alt="Claude Aurora Mod — 10 Design Styles, Targeted Dialog & Running-Task Glow Zones, and Live Chat-to-Mod Synthesis" width="100%" />
  </a>
  <br />
  <sub>Switching Apple Liquid Glass, Braun Industrial, Retro Pixel, Swiss Editorial Light, Phosphor Terminal, Obsidian Eclipse &amp; Kyoto Light — plus selectable Glow Zones and live conversational mod synthesis (click for the <a href="docs/v4/demo.mp4">1120p HD MP4</a>)</sub>
</p>

---

## 1. Zero-Typing 1-Click Quick Dock &amp; Master Turn ON / OFF Switch

No need to remember or type `/aurora` every time you want to tweak your workspace. A whisper-minimal **1-row Quick Dock** renders natively on **Claude Desktop** (`Placed` card) and **Terminal CLI** (`AbovePrompt`), and `/aurora pane` opens a dedicated side panel anytime:

- **`[✦ Aurora]`** — 1-click toggle for the clean Studio Home (zones, beams, glass, buddy, speed, eco).
- **`[◫ Mods]`** (or `/aurora mods`) — Opens the dedicated **Mod Library** with category filters (`All`, `Built-in`, `★ My Mods`, `Dark`, `Light`) and clean 6-per-page pagination so 100+ mods never overflow your panel.
- **`[✦ Create]`** — 1-click shortcut straight into **Visual Create / Edit Mode** (base styles, live color swatches, Buddy picker &amp; 1-click `Save Mod`).
- **`[● ON]` / `[○ Aurora OFF · Turn On]`** — **Master Power Switch** (or `/aurora off` / `/aurora on`):
  - Turning **OFF** immediately calls `$.theme.clear()`, flushes all scene/palette caches, skips every hook &amp; Backdrop render (**zero background RAM/CPU**), and collapses the dock to a single `[○ Aurora OFF · Turn On]` pill.
  - Turning **ON** restores your exact saved preset, colors, glow zone, and Buddy instantly — persisted across restarts.
- **`[✦ <Buddy> · Tap N]`** — Appears automatically whenever a Buddy is enabled so you can click/pet it with your mouse anytime.

---

## 2. PowerTools-Style Multi-Task Sidebar Glow &amp; Targeted Glow Zones

Unlike full-screen glow themes that wash the entire window in distracting motion, **Claude Aurora Mod** follows the `agy-powertools` high-signal philosophy: **illuminate only your active Composer Dialog Box and live Running / Waiting Sidebar Tasks** while keeping idle threads calm.

<p align="center">
  <img src="docs/v4/glow-zones.gif" alt="Selectable Glow Zones: Dialog+Tasks, Dialog Only, Tasks Only, Full Frame, Waiting Amber Beacon, Error Crimson & Quiet Off" width="92%" />
</p>

- **PowerTools Multi-Task Sidebar Underglow**: Dynamically renders **1–3 stacked active sidebar cards** matching live running &amp; spawned subagents (`agent.spawn`). Each active card features a silky multi-color **bottom-edge aurora sweep** with an upward-only volumetric bloom (staggered out-of-phase across parallel tasks), shifting to **champagne amber** when awaiting approval and **crimson** on error.
- **Live Step &amp; Subagent Status Bar**: Displays active tool steps and parallel subagent counts right above the prompt (e.g. `● Main Dialog [RUNNING · Bash · 14 steps · 2 sub]`).

| Glow Zone (`glowZone`) | What Glows | Best For |
| --- | --- | --- |
| **`composer-tasks`** *(Default)* | Active **Composer Dialog Box** + **PowerTools Sidebar Running / Waiting Cards** | Everyday multitasking — crisp signal, calm workspace |
| **`composer`** | Active **Dialog Box** border beam only | Minimal distraction while writing &amp; reading code |
| **`tasks`** | **Running / Waiting Sidebar Tasks** only | Monitoring parallel background subagents at a glance |
| **`frame`** | Subtle perimeter window edge | Ambient status awareness |
| **`all`** | Dialog Box + Running Sidebar Tasks + subtle outer frame | Full showcase / multi-monitor visibility |
| **`off`** | Zero animated glow beams (clean static palette) | Maximum focus / battery saver |

---

## 3. Visual `✦ Create` Mode + Chat-to-Mod &amp; Custom Clickable Buddy

Build your own custom Mod style **and** your own interactive clickable Buddy in seconds — either by clicking in **`✦ Create` Mode** or simply chatting in plain English or Chinese (zero manual `/aurora reload`, zero restart):

<p align="center">
  <img src="docs/v4/chat-builder.gif" alt="Chat in Claude Code to synthesize, WCAG-AA audit, and auto-activate a custom mod live via .activate.json" width="92%" />
</p>

- **Click-to-Create (`[✦ Create]` above the prompt or `/aurora create`)**:
  - Pick a base style (`Apple`, `Industrial`, `Pixel`, `Swiss`, `Phosphor`, `Nordic`), click live color swatches (`Cyan`, `Violet`, `Mint`, `Cobalt`, `Amber`, `Rose`, `Orange`), mix `Zone`/`Beam`/`Style`/`Buddy`/`Glass`, try **`✦ Surprise Mix`**, and click **`Save Mod`** to persist &amp; activate immediately (`~/.claude/aurora-themes/my-aurora-N.json`).
- **Chat-to-Mod &amp; Chat-to-Buddy (`.activate.json` Live Hot-Apply)**:
  - Ask for any style: *"Create a Cyber Rain Night mod with deep slate glass and electric cyan + violet glow on dialog and running tasks — activate it now."*
  - Ask for a **custom clickable 2-pose Buddy (`customBuddy`)**: *"帮我画一只招财猫 / 柴犬可点击 Buddy，再配一套暖金暗色流光 Mod 并立刻启用"*
  - Claude validates WCAG AA contrast &amp; SVG sandbox safety with `scripts/validate-theme.mjs`, writes `~/.claude/aurora-themes/<id>.json` + `.activate.json`, and `aurora-studio` hot-applies your new theme + clickable Buddy immediately in the same session!

---

## 4. Steam Bongo-Cat Style Clickable Buddy &amp; Persistent LED Counter

Turn on a companion (`bongocat`, `gengar`, `pikachu`, `umbreon`, `eevee`, or your own **`customBuddy`** SVG) and interact with it just like Steam's **Bongo Cat**:

- **Direct Mouse-Click GPU Reactions (`buddy-tap-shader.ts`)**: Click **directly on the Bongo Cat / Buddy in the lower-right backdrop** with your mouse — a lightweight 30fps `claude-code/shader` GPU pass detects clicks directly on the Buddy, animates real-time squash-and-stretch bounce + alternating paw-slap shockwaves + rising `✦` sparks, and increments the crisp LED counter (`🐾 0006 → 0007`) on screen with zero lag! (Plus you can also tap via `[✦ Buddy · Tap N]` or `/aurora tap`, and every coding turn taps along.)
- **Tactile Effects on Every Buddy**: Squash-and-stretch bounce, alternating left/right paw-slap desk pose (or custom `tapSvg` pose swap), expanding impact ripple ring, and floating **`✦ +1`** star spark.
- **Pure-Vector 7-Segment LED Counter**: Displayed cleanly underneath your Buddy right in the Backdrop (`🐾 0042`), zero font dependencies (never renders tofu boxes on Linux/macOS/Windows), and persisted across restarts via `$.store` (`/aurora tap reset` to clear).

---

## 5. 10 Curated Design Styles + Vector Logo Examples (`examples/`)

Built 100% on **official Claude Code Function Hooks &amp; the `Backdrop` API** — zero `<script>`, pure hardware-accelerated CSS, WCAG AA contrast verified (`0 problems` across all 10 presets), and full `prefers-reduced-motion` support:

| | | |
| :---: | :---: | :---: |
| <img src="docs/v4/apple-glass.gif" alt="Apple Liquid Glass" width="100%" /><br />**◉ Apple Liquid Glass** *(Default · Minimal)*<br /><sub>Cupertino titanium glass · Siri-prism liquid beam</sub> | <img src="docs/v4/braun-industrial.gif" alt="Braun Industrial" width="100%" /><br />**▣ Braun Industrial** *(Hardware · Rams / TE)*<br /><sub>Machined matte charcoal · Vernier ticks · Safety-orange LED</sub> | <img src="docs/v4/pixel-craft.gif" alt="Retro Pixel Craft" width="100%" /><br />**▦ Retro Pixel Craft** *(8-Bit · Crisp)*<br /><sub>Crisp pixel skyline · Stepped emerald pixel-block runner</sub> |
| <img src="docs/v4/swiss-bauhaus.gif" alt="Swiss Editorial Light" width="100%" /><br />**⊞ Swiss Editorial Light** *(Light Mode)*<br /><sub>Warm archival grid paper · Hairline rules · Vermilion signal</sub> | <img src="docs/v4/crt-phosphor.gif" alt="Phosphor Terminal" width="100%" /><br />**▸ Phosphor Terminal** *(Oscilloscope · CRT)*<br /><sub>Vector graticule telemetry · Stepped phosphor trace</sub> | <img src="docs/v4/obsidian-eclipse.gif" alt="Obsidian Eclipse" width="100%" /><br />**☾ Obsidian Eclipse** *(Quiet Luxury Dark)*<br /><sub>Burnished champagne-gold eclipse · Subtle obsidian sheen</sub> |
| <img src="docs/v4/kyoto-paper.gif" alt="Kyoto Washi Light" width="100%" /><br />**❀ Kyoto Washi Light** *(Light Mode)*<br /><sub>Daylight porcelain alabaster · Ink-wash sakura silk</sub> | <img src="docs/v4/nordic-frost.gif" alt="Nordic Glacier Glass" width="100%" /><br />**❖ Nordic Glacier Glass** *(Arctic Minimal)*<br /><sub>Frosted slate-blue glass · Glacial ice refraction</sub> | <img src="docs/v4/linear-cyber.gif" alt="Linear Prism" width="100%" /><br />**◆ Linear Prism** *(Developer Precision)*<br /><sub>Isometric indigo grid · Razor-sharp dual-rail beam</sub> |

> **Optional 10th Pack (`pokemon-volt`)**: All 9 primary design styles ship with `core: "none"` and `companion: "none"` (zero anime overlays). Run `/aurora pokemon` anytime for the optional **Pokémon Celestial** pack.

### Ready-to-Import Custom Vector Logo Mods &amp; Update-Safe Buddies ([`examples/`](examples/))
All user creations live **outside the plugin cache** in `~/.claude/aurora-themes/*.json` (themes) and **`~/.claude/aurora-buddies/*.json`** (standalone clickable Buddies usable with **any** preset) + synced in `$.store`, so **`claude plugin update` and reinstalls NEVER wipe your custom Mods or Buddies**:
- **[`examples/doubao-prism.json`](examples/doubao-prism.json)** &amp; **[`examples/buddies/doubao.json`](examples/buddies/doubao.json)** — **Doubao Prism** theme + standalone 2-pose clickable **Doubao Buddy**
- **[`examples/deepseek-abyss.json`](examples/deepseek-abyss.json)** &amp; **[`examples/buddies/deepseek.json`](examples/buddies/deepseek.json)** — **DeepSeek Abyss** theme + standalone 2-pose clickable **DeepSeek Whale Buddy**
- **[`examples/lucario-aura.json`](examples/lucario-aura.json)** — **Lucario Wave Aura** (deep cobalt cyber beam custom theme)

---

## 6. Low-Memory by Default &amp; Claude Code `2.1.335+` Engineering

Engineered specifically to keep Electron GPU VRAM and JS heap footprint minimal during long multi-hour coding sessions:

- **Low-Memory Out of the Box (`glassBlur: 0px`, `speed: 'calm'`)**: Eliminates Chromium's expensive full-viewport `backdrop-filter` Gaussian blur scratch textures by default while keeping crisp targeted glow beams. Click `Glass` or run `/aurora set blur 12` whenever you want frosted glass blur, or `/aurora eco` for absolute **0fps static mode** (strips 100% of `@keyframes` timers).
- **Zero-Copy 64-Bit Scene Fingerprint &amp; 4-Entry LRU Palette Cache**: Avoids serializing 16 KB custom SVGs into cache keys and skips `makeColors()` OKLab recalculation when tuning zones, beams, blur, or speed.
- **~75% Less Mid-Turn Disk / IPC Churn**: Read-only tools (`Read`, `Grep`, `Glob`, `LS`, `WebSearch`, etc.) skip `.activate.json` disk probes; local state watermarks avoid redundant `$.store.get` IPC; `AbovePrompt` lazy-reads `customThemesAtom` only when Studio is open; `tasksAtom` caps at 6 active entries and auto-prunes expired tasks.
- **Claude Code `2.1.325 – 2.1.335+` Compatible**: Implements `session.stop` cache cleanup (`clearSceneCache()` + `clearLookCache()`), handles `2.1.335+` `stopReason: 'interrupted'` / `interrupted` turn fields, and passes `claude plugin validate --strict --profile directory` with **0 errors and 0 warnings**.

---

## Quick Install &amp; Update

> Requirement: **Claude Code `2.1.325 – 2.1.335+`** (Claude Desktop **Code** tab).

### Option 1: Claude Desktop GUI (Easiest)

1. Open **Claude Desktop** → **Settings → Plugins**
2. Click **Add → Add marketplace**
3. Enter: `https://github.com/NingyuSUN/claude-aurora-mod.git`
4. Install **`aurora-studio`** (**Claude Aurora Mod**), restart Claude Desktop, and use the **`[✦ Aurora]`** Quick Dock right above your prompt!

### Option 2: Claude Code CLI

```sh
claude plugin marketplace add NingyuSUN/claude-aurora-mod
claude plugin install aurora-studio@claude-aurora-mod

# Update an existing installation to v3.3.0:
claude plugin update aurora-studio@claude-aurora-mod
```

### Option 3: Try Without Installing

```sh
git clone https://github.com/NingyuSUN/claude-aurora-mod.git
claude --plugin-dir ./claude-aurora-mod/mods/aurora-studio
```

---

## In-App `/aurora` Commands Reference

All settings and Buddy tap counts persist automatically via `$.store` across restarts:

| Command | Description |
| --- | --- |
| `/aurora` | Toggle the full **Aurora Studio** panel (or click the always-visible **`[✦ Aurora]`** / **`[✦ Create]`** / **`[● ON]`** Quick Dock right above your prompt — zero typing required!) |
| `/aurora on \| off` | Master power switch — completely turn Claude Aurora **OFF** (`$.theme.clear()`, zero background overhead) or back **ON** anytime |
| `/aurora create [idea]` | Open visual **Create / Edit Mode** directly above your prompt (base styles, live color swatches, custom clickable **Buddy** support &amp; one-click Save Mod; aliases: `make`, `build`) |
| `/aurora tap [reset]` | Tap your active **Buddy** (Steam **Bongo Cat** style bounce, paw-slap ripple, `+1` spark &amp; persistent LED counter — supports `bongocat`, `gengar`, `pikachu`, `umbreon`, `eevee`, or your own **`customBuddy`** SVG; aliases: `bongo`, `pet`) |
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

- **`enabled`** *(alias: `power`, `on`)*: `on` | `off`
- **`zone`** *(alias: `glow`, `glowZone`, `target`)*: `composer-tasks` | `composer` | `tasks` | `frame` | `all` | `off`
- **`beam`**: `liquid` | `industrial` | `pixel` | `swiss` | `phosphor` | `frost` | `cyber` | `aurora` | `pulse` | `minimal` | `off`
- **`sky`** *(atmosphere)*: `apple` | `industrial` | `pixel` | `swiss` | `phosphor` | `nordic` | `calm` | `cybergrid` | `aurora` | `starfall`
- **`core`** *(optional pack)*: `none` | `pokeball` | `masterball` | `greatball` | `ultraball`
- **`companion`** *(alias: `buddy`, `pet`)*: `none` | `bongocat` | `pikachu` | `umbreon` | `gengar` | `eevee` | `custom`
- **`speed`**: `calm` *(low-memory default)* | `normal` | `hyper` | `still` *(0fps static eco)*
- **`blur`**: `0`–`32` *(default `0` for low GPU VRAM)*
- **`opacity`**: `0.20`–`0.88` or `20%`–`88%`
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

[MIT](LICENSE) — Community mod, not affiliated with Anthropic, Apple, Braun, ByteDance, DeepSeek, or Nintendo / The Pokémon Company.
