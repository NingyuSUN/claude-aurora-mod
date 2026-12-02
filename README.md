<div align="center">
  <img src="mods/pokemon-aurora/.claude-plugin/icon.png" width="84" height="84" alt="Claude Aurora Mod Icon" />
  <h1>Claude Aurora Mod</h1>
  <p><strong>Targeted Dialog &amp; Running-Task Glow + Multi-Style Theme Mod for Claude Desktop</strong></p>
  <p>Agy-Powertools style selectable glow zones (<strong>Composer Dialog Box</strong> &amp; <strong>Running / Waiting Tasks</strong> — not a noisy full-app wash) · <strong>7 distinct design styles</strong> (Apple Liquid Glass · Braun Industrial · Retro Pixel · Obsidian Eclipse · Linear Prism · Kyoto Washi Light · optional Pokémon pack) · Live subagent task bar · <code>/aurora</code> visual switcher strip</p>
  <p>
    <strong>English</strong> | <a href="README_ZH.md">简体中文</a>
  </p>
  <p>
    <img src="https://img.shields.io/badge/Claude%20Desktop-2.1.325%2B-60a5fa?style=flat-square" alt="Claude Desktop 2.1.325+" />
    <img src="https://img.shields.io/badge/Platform-macOS%20%7C%20Windows%20%7C%20Linux-818cf8?style=flat-square" alt="Platform" />
    <img src="https://img.shields.io/badge/License-MIT-34d399?style=flat-square" alt="MIT License" />
    <img src="https://img.shields.io/badge/Tests-21%2F21%20Passing-10b981?style=flat-square" alt="Tests" />
  </p>
</div>

<p align="center">
  <a href="docs/v3/demo.mp4">
    <img src="docs/v3/demo.gif" alt="Claude Aurora Mod — Apple Liquid Glass, Braun Industrial, Retro Pixel, Targeted Dialog & Running-Task Glow Demo" width="100%" />
  </a>
  <br />
  <sub>Switching Apple Liquid Glass, Braun Industrial, Retro Pixel, Obsidian Gold, Kyoto Light &amp; optional Pokémon — with targeted Composer &amp; Running-Task glow zones (click for the <a href="docs/v3/demo.mp4">1120p HD MP4</a>)</sub>
</p>

---

## Targeted Glow Zones — Know Instantly Which Tasks Are Running

Unlike full-screen glow themes that light up the entire window indiscriminately, **Claude Aurora Mod** follows the `agy-powertools` philosophy: **illuminate only the active zones that demand attention**, so you can tell at a glance which tasks are actively running, which are waiting for approval, and which are idle/finished.

<p align="center">
  <img src="docs/v3/glow-zones.gif" alt="Selectable Glow Zones: Dialog+Tasks, Dialog Only, Tasks Only, Waiting Amber & Error Shock" width="90%" />
</p>

| Glow Zone (`glowZone`) | What Glows | Best For |
| --- | --- | --- |
| **`composer-tasks`** *(Default)* | Active **Composer Dialog Box** + live **Running / Waiting Task Bar** | Everyday multitasking — crisp signal, calm workspace |
| **`composer`** | Active **Dialog Box** border beam only | Minimal distraction while typing & streaming |
| **`tasks`** | **Running / Waiting Task** indicators only | Monitoring parallel background subagents at a glance |
| **`frame`** | Subtle perimeter window edge | Ambient status awareness |
| **`all`** | Dialog Box + Running Tasks + subtle outer frame | Full showcase / multi-monitor visibility |
| **`off`** | Zero glow beams (clean static palette & frosted glass) | Maximum focus / battery saver |

- **Live Multi-Task & Subagent Tracking (`agent.spawn`)**: Automatically displays an `AbovePrompt` status bar distinguishing **● RUNNING** (active style beam), **★ WAITING** (amber-gold approval pulse), **▲ ERROR** (crimson shock), and calm **IDLE / DONE** threads.

---

## 7 Curated Design Styles (Minimalist, Industrial, Pixel, Light & Optional Pokémon)

Built 100% on **official Claude Code Function Hooks & the `Backdrop` API** — zero `<script>`, pure hardware-accelerated CSS, WCAG AA contrast verified with 0 warnings, and full `prefers-reduced-motion` support. **Pokémon / anime overlays are completely off by default** in every minimalist/design style and available strictly as an optional pack:

| | | |
| :---: | :---: | :---: |
| <img src="docs/v3/apple-glass.gif" alt="Apple Liquid Glass" width="100%" /><br />**◉ Apple Liquid Glass** *(Default · Minimal)*<br /><sub>Cupertino titanium glass · Siri-prism liquid beam</sub> | <img src="docs/v3/braun-industrial.gif" alt="Braun Industrial" width="100%" /><br />**▣ Braun Industrial** *(Hardware · TE)*<br /><sub>Machined matte charcoal · Drafting ticks · Safety-orange LED</sub> | <img src="docs/v3/pixel-craft.gif" alt="Retro Pixel Craft" width="100%" /><br />**▦ Retro Pixel Craft** *(8-Bit · Crisp)*<br /><sub>Crisp pixel skyline · Stepped emerald pixel-block runner</sub> |
| <img src="docs/v3/obsidian-eclipse.gif" alt="Obsidian Eclipse" width="100%" /><br />**☾ Obsidian Eclipse** *(Luxury Dark)*<br /><sub>Burnished gold solar eclipse · Subtle obsidian sheen</sub> | <img src="docs/v3/kyoto-paper.gif" alt="Kyoto Washi Light" width="100%" /><br />**❀ Kyoto Washi Light** *(**Light Mode ☀**)*<br /><sub>Daylight porcelain alabaster · Drifting sakura silk</sub> | <img src="docs/v3/pokemon-volt.gif" alt="Pokémon Celestial (Optional Pack)" width="100%" /><br />**⚡ Pokémon Celestial** *(Optional Anime Pack)*<br /><sub>Silk aurora · Optional Poké Ball core &amp; Pikachu companion</sub> |

> Plus **◆ Linear Prism (`linear-cyber`)** built right in — precision violet/indigo cyber grid with a dual-rail developer glow!

---

## Why Claude Aurora Mod?

| Dimension | Traditional Theme Mods (e.g. `claude-desktop-themes`) | **Claude Aurora Mod** |
| --- | --- | --- |
| **Glow Precision** | Whole-window styling with no task-level signal | **Selectable Glow Zones (`composer-tasks`, `composer`, `tasks`, `frame`, `all`, `off`)** + live **Running / Waiting / Error / Idle** subagent tracker |
| **Visual Variety** | Single aesthetic or static CSS skins | **7 distinct handcrafted worlds**: Apple Liquid Glass, Braun Industrial, Retro Pixel, Obsidian Gold, Linear Prism, Kyoto Washi Light, plus optional Pokémon pack |
| **Architecture & OS** | Unofficial extension + CSS injection; no Linux support | **100% official Claude Code Function Hooks & `Backdrop` API** — works natively on **macOS, Windows & Linux** (`--strict --profile directory` 0 warnings) |
| **Modular Freedom** | Monolithic whole-theme switches | **8 independently mixable layers**: 7 presets × 6 glow zones × 8 beam styles × 7 atmospheres × optional anime cores/companions × glass blur/opacity × custom Hex colors + sanitized `customSvg` |
| **Ease of Use & AI** | Manual config edits or restarts | In-app `/aurora` **AbovePrompt switcher strip** + browser studio ([`preview.html`](preview.html)) with **one-click `/aurora import ...`** + `/aurora reload` hot-reload + bundled **`create-aurora-theme` AI skill** |

---

## Quick Install

> Requirement: **Claude Code `2.1.325+`** (Claude Desktop **Code** tab).

### Option 1: Claude Desktop GUI (Easiest)

1. Open **Claude Desktop** → **Settings → Plugins**
2. Click **Add → Add marketplace**
3. Enter: `https://github.com/NingyuSUN/claude-aurora-mod.git`
4. Install **`pokemon-aurora`**, restart Claude Desktop, and start a session in the Code tab!

### Option 2: Claude Code CLI

```sh
claude plugin marketplace add NingyuSUN/claude-aurora-mod
claude plugin install pokemon-aurora@claude-aurora-mod
```

### Option 3: Try Without Installing

```sh
git clone https://github.com/NingyuSUN/claude-aurora-mod.git
claude --plugin-dir ./claude-aurora-mod/mods/pokemon-aurora
```

---

## In-App `/aurora` Studio & Commands

Every change is automatically persisted via `$.store` across restarts:

| Command | Description |
| --- | --- |
| `/aurora` | Toggle the interactive **Aurora Studio** switcher strip right above your prompt (switch presets, cycle **Zone**, beam, glass, speed) |
| `/aurora <style>` | Switch instantly (`apple` / `industrial` / `braun` / `pixel` / `obsidian` / `linear` / `kyoto` / `light` / `pokemon` or any custom ID) |
| `/aurora set zone <zone>` | Choose exact glow target: `composer-tasks` · `composer` · `tasks` · `frame` · `all` · `off` |
| `/aurora set <key> <value>` | Fine-tune any single layer without resetting the rest |
| `/aurora save <id> [label]` | Save your current mix to plugin Store and `~/.claude/aurora-themes/<id>.json` |
| `/aurora delete <id>` | Delete a saved custom theme (aliases: `rm`, `remove`) |
| `/aurora reload` | Hot-reload all `~/.claude/aurora-themes/*.json` files without restarting |
| `/aurora test <state>` | Preview live states: `working` / `tool` / `waiting` / `error` |
| `/aurora export` | Export a one-line `/aurora import ...` share command |
| `/aurora import <json>` | Import a config snippet or a full custom theme JSON (e.g. [`examples/lucario-aura.json`](examples/lucario-aura.json)) |
| `/aurora list` / `/aurora reset` | Inspect active setup & available themes / restore defaults |

<details>
<summary><strong>All <code>/aurora set</code> parameters</strong></summary>

- **`zone`** *(alias: `glow`, `glowZone`, `target`)*: `composer-tasks` | `composer` | `tasks` | `frame` | `all` | `off`
- **`beam`**: `liquid` (Apple Siri prism) | `industrial` (Braun stepped LED) | `pixel` (8-bit stepped runner) | `aurora` | `pulse` | `cyber` | `minimal` | `off`
- **`sky`** *(atmosphere)*: `apple` | `industrial` | `pixel` | `calm` | `cybergrid` | `aurora` | `starfall`
- **`core`** *(optional)*: `none` | `pokeball` | `masterball` | `greatball` | `ultraball`
- **`companion`** *(optional)*: `none` | `pikachu` | `umbreon` | `gengar` | `eevee`
- **`speed`**: `calm` | `normal` | `hyper` | `still` (zero-motion power saver)
- **`blur`**: `0`–`32` (frosted glass blur in px)
- **`opacity`**: `0.20`–`0.88` or `20%`–`88%` (glass overlay opacity)
- **`reactive`**: `on` | `off` (toggle state-reactive animations)
- **Custom Hex colors**: `accent` / `beamPrimary` / `beamSecondary` / `waitingColor` / `surface` / `tint` (`#RRGGBB` or `clear`)

</details>

---

## AI Theme Creator & Zero-Install Browser Studio

1. **Ask Claude to design a theme (`create-aurora-theme` skill)**: Simply tell Claude *"make me a Dieter Rams matte silver industrial theme"* or *"create a cozy cyberpunk pixel night theme"*. Claude generates a contrast-safe JSON theme (optionally with a sanitized vector `customSvg` overlay), writes it to `~/.claude/aurora-themes/`, and activates it via `/aurora reload` — no restart needed.
2. **Browser Visual Studio ([`preview.html`](preview.html))**: Open `preview.html` locally in any browser to test all 7 styles, toggle **Glow Targets (`Dialog+Tasks` / `Dialog` / `Tasks` / `Frame` / `All`)**, preview live running vs waiting vs idle tasks, tweak colors/glass sliders, then click **Copy `/aurora`** to paste directly into Claude Desktop or export `.json`.

---

## Development & Testing

```sh
claude plugin test mods/pokemon-aurora
claude plugin validate --strict --profile directory mods/pokemon-aurora
claude plugin validate --strict .
node scripts/build-preview.mjs
uvx --with playwright python3 scripts/record-showcase.py
```

---

## License

[MIT](LICENSE) — Community mod, not affiliated with Anthropic, Apple, Braun, or The Pokémon Company.
