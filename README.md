<div align="center">
  <img src="mods/pokemon-aurora/.claude-plugin/icon.png" width="84" height="84" alt="Claude Aurora Mod Icon" />
  <h1>Claude Aurora Mod</h1>
  <p><strong>Dynamic Flowing-Light &amp; Luxury Theme Studio Mod for Claude Desktop</strong></p>
  <p>Agy-Powertools inspired liquid-prism border beams · 6 Dark &amp; Light themes (Obsidian Eclipse, Nordic Jade, Amethyst Cyber, Crimson Sol, Sakura Light &amp; optional Pokémon pack) · 7 independently mixable layers · 4-state live reactivity · <code>/aurora</code> visual switcher strip · AI theme creator</p>
  <p>
    <strong>English</strong> | <a href="README_ZH.md">简体中文</a>
  </p>
  <p>
    <img src="https://img.shields.io/badge/Claude%20Desktop-2.1.325%2B-60a5fa?style=flat-square" alt="Claude Desktop 2.1.325+" />
    <img src="https://img.shields.io/badge/Platform-macOS%20%7C%20Windows%20%7C%20Linux-818cf8?style=flat-square" alt="Platform" />
    <img src="https://img.shields.io/badge/License-MIT-34d399?style=flat-square" alt="MIT License" />
    <img src="https://img.shields.io/badge/Tests-20%2F20%20Passing-10b981?style=flat-square" alt="Tests" />
  </p>
</div>

<p align="center">
  <a href="docs/v2/demo.mp4">
    <img src="docs/v2/demo.gif" alt="Claude Aurora Mod — Live Theme Switching, 4-State Reactivity & Luxury Studio Demo" width="100%" />
  </a>
  <br />
  <sub>Live theme switching, 4-state reactive border beams, and modular layer mixing (click to view the <a href="docs/v2/demo.mp4">1120p HD MP4</a>)</sub>
</p>

---

## 6 Curated Themes (Minimalist Luxury, Cyber, Sakura Light & Optional Pokémon)

Built 100% on **official Claude Code Function Hooks & the `Backdrop` API** — zero `<script>`, pure hardware-accelerated CSS, WCAG AA contrast verified with zero warnings, and full `prefers-reduced-motion` support. **Energy cores and anime/Pokémon companions are independent optional layers** that can be toggled off anytime for pure minimalist luxury aesthetics:

| | | |
| :---: | :---: | :---: |
| <img src="docs/v2/umbreon-moonlight.gif" alt="Obsidian Eclipse" width="100%" /><br />**☾ Obsidian Eclipse** *(Luxury Dark)*<br /><sub>Burnished gold eclipse · Mirror lake · Minimalist sheen</sub> | <img src="docs/v2/pikachu-aurora.gif" alt="Celestial Volt" width="100%" /><br />**⚡ Celestial Volt** *(Pokémon Edition)*<br /><sub>Silk aurora · Glass Poké Ball · Pikachu silhouette</sub> | <img src="docs/v2/gengar-neon.gif" alt="Obsidian Amethyst" width="100%" /><br />**◆ Obsidian Amethyst** *(Cyber Dark)*<br /><sub>Neon prism horizon · Master Ball · Gengar</sub> |
| <img src="docs/v2/rayquaza-emerald.gif" alt="Nordic Jade Aurora" width="100%" /><br />**✦ Nordic Jade** *(Stratosphere Dark)*<br /><sub>Emerald northern lights · Twin-tail comets · Ultra Ball</sub> | <img src="docs/v2/charizard-ember.gif" alt="Crimson Sol" width="100%" /><br />**▲ Crimson Sol** *(Volcanic Dark)*<br /><sub>Smoked obsidian · Copper-gold dual pulse · Great Ball</sub> | <img src="docs/v2/sylveon-pastel.gif" alt="Sakura Alabaster Light" width="100%" /><br />**❀ Sakura Alabaster** *(**Light Mode ☀**)*<br /><sub>Porcelain pearl · Drifting sakura petals · Eevee ribbons</sub> |

---

## 4-State Live Reactive Engine (`working` / `tool` / `waiting` / `error`)

<p align="center">
  <img src="docs/v2/states-reactive.gif" alt="4-State Reactive Showcase: Working, Tool Surge, Waiting Amber Pulse, Error Crimson Shock" width="88%" />
</p>

- **⚡ Working**: 3-layer liquid-prism border beams glide smoothly clockwise around the viewport alongside a soft lower composer sweep.
- **⚙ Tool Surge**: Beams and celestial rings automatically overdrive during tool calls and shell commands.
- **★ Waiting (Done / Permission Needed)**: Border beams shift to **champagne-amber gold pulse** to catch your eye (and when a Poké Ball core is enabled, triggers the classic capture wobble with a golden 3-star burst).
- **▲ Error (Failed / Aborted)**: Triggers an immediate crimson shock wave before smoothly recovering on the next turn.

---

## Why Claude Aurora Mod?

| Dimension | Traditional Theme Mods (e.g. `claude-desktop-themes`) | **Claude Aurora Mod** |
| --- | --- | --- |
| **Architecture & OS** | Unofficial extension + CSS injection; no Linux support | **100% official Claude Code Function Hooks & `Backdrop` API** — works natively on **macOS, Windows & Linux** (`--strict --profile directory` 0 warnings) |
| **Customization Freedom** | Mostly monolithic whole-theme switching | **7 independently mixable layers**: 6 presets × 5 beam styles × 4 skies × 5 optional cores × 5 optional companions × glass blur/opacity × 4 speeds + custom Hex colors + sanitized `customSvg` |
| **Ease of Use & Sharing** | Manual config edits or memorizing flags | **Dual Visual Studios**: in-app `/aurora` **AbovePrompt switcher strip** + zero-install browser studio (`preview.html`) with **one-click `/aurora import ...` copy** & `.json` export |
| **Extensibility** | Static theme files | Hot-reload `~/.claude/aurora-themes/*.json` via `/aurora reload` (no restart) + `/aurora save <id>` + bundled **`create-aurora-theme` AI skill** |

---

## Quick Install

> Requirement: **Claude Code `2.1.325+`** (Claude Desktop **Code** tab).

### Option 1: Claude Desktop GUI (Easiest)

1. Open **Claude Desktop** → **Settings → Plugins**
2. Click **Add → Add marketplace**
3. Enter: `https://github.com/NingyuSUN/claude-aurora-mod.git`
4. Install **`pokemon-aurora`**, restart Claude Desktop, and send a message in the Code tab!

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
| `/aurora` | Toggle the interactive **Aurora Studio** switcher strip right above your prompt |
| `/aurora <preset>` | Switch instantly (`eclipse` / `minimal` / `celestial` / `pikachu` / `amethyst` / `jade` / `crimson` / `sakura` / `light` / `dark` or any custom ID) |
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

- **`beam`**: `aurora` | `pulse` | `cyber` | `minimal` | `off`
- **`sky`**: `aurora` (silk northern lights) | `starfall` (comets) | `cybergrid` (horizon grid) | `calm` (solar eclipse)
- **`core`**: `none` (minimalist) | `pokeball` | `masterball` | `greatball` | `ultraball`
- **`companion`**: `none` (minimalist) | `pikachu` | `umbreon` | `gengar` | `eevee`
- **`speed`**: `calm` | `normal` | `hyper` | `still` (zero-motion power saver)
- **`blur`**: `0`–`32` (frosted glass blur in px)
- **`opacity`**: `0.20`–`0.88` or `20%`–`88%` (glass overlay opacity)
- **`reactive`**: `on` | `off` (toggle state-reactive animations)
- **Custom Hex colors**: `accent` / `beamPrimary` / `beamSecondary` / `waitingColor` / `surface` / `tint` (`#RRGGBB` or `clear`)

</details>

---

## AI Theme Creator & Zero-Install Browser Studio

1. **Ask Claude to design a theme (`create-aurora-theme` skill)**: Simply tell Claude *"make me a Kyoto midnight sakura theme"* or *"create a Cyberpunk Lucario theme"*. Claude generates a contrast-safe JSON theme (optionally with a sanitized vector `customSvg` overlay), writes it to `~/.claude/aurora-themes/`, and activates it via `/aurora reload` — no restart needed.
2. **Browser Visual Studio ([`preview.html`](preview.html))**: Open `preview.html` locally in any browser to mix all 7 layers with sliders and color pickers, preview all 4 states, then click **Copy `/aurora` Command** to paste directly into Claude Desktop or export `.json` to share.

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

[MIT](LICENSE) — Community mod, not affiliated with Anthropic or The Pokémon Company.
