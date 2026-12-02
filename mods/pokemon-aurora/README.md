# Claude Aurora Mod (`pokemon-aurora`)

Luxury Agy-Powertools style dynamic flowing-light & anime Theme Studio for **Claude Desktop (Code tab)**, featuring minimalist dark/light themes (Obsidian Eclipse, Nordic Jade, Crimson Sol, Sakura Alabaster) alongside an optional Pokémon energy core & anime companion collection.

## Highlights

- **6 WCAG-AA Verified Film-Grade Presets (Dark & Light)**: Obsidian Eclipse, Celestial Volt (Pokémon), Obsidian Amethyst, Nordic Jade, Crimson Sol, and Sakura Alabaster (Light mode).
- **7 Independently Mixable Layers**:
  - `beam`: `aurora` | `pulse` | `cyber` | `minimal` | `off`
  - `sky`: `aurora` | `starfall` | `cybergrid` | `calm`
  - `core`: `none` | `pokeball` | `masterball` | `greatball` | `ultraball`
  - `companion`: `none` | `pikachu` | `umbreon` | `gengar` | `eevee`
  - `blur` (`0–32px`) & `opacity` (`20%–88%`) liquid-glass tuning
  - `speed`: `calm` | `normal` | `hyper` | `still`
  - Custom hex overrides: `accent`, `beamPrimary`, `beamSecondary`, `waitingColor`, `surface`, `tint`
- **4-State Reactive Engine**: `working`, `tool` (overdrive surge), `waiting` (champagne-amber pulse & capture wobble), and `error` (crimson shock wave).
- **In-App Visual Switcher Strip**: Run `/aurora` in any session to open the interactive `AbovePrompt` studio strip.
- **Hot-Reload Custom Themes (`~/.claude/aurora-themes/*.json`)**: Drop custom JSON themes (with optional sanitized `customSvg` overlays) or ask Claude via the bundled `create-aurora-theme` skill, then run `/aurora reload`.
- **Portable Sharing**: `/aurora export` & `/aurora import <json>`, plus a zero-install browser Visual Studio (`preview.html`).

## Install

```sh
claude plugin marketplace add NingyuSUN/claude-aurora-mod
claude plugin install pokemon-aurora@claude-aurora-mod
```

Or try without installing:

```sh
claude --plugin-dir ./mods/pokemon-aurora
```
