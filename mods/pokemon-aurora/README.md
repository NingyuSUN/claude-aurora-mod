# Pokémon Aurora Studio (`pokemon-aurora`)

Agy-Powertools style modular dynamic flowing-light Theme Studio for **Claude Desktop (Code tab)** with anime Pokémon artwork.

## Highlights

- **6 WCAG-AA Verified Presets (Dark & Light)**: `pikachu-aurora`, `gengar-neon`, `rayquaza-emerald`, `charizard-ember`, `umbreon-moonlight`, and `sylveon-pastel` (Light mode).
- **7 Independently Mixable Layers**:
  - `beam`: `aurora` | `pulse` | `cyber` | `minimal` | `off`
  - `core`: `pokeball` | `masterball` | `greatball` | `ultraball` | `none`
  - `companion`: `pikachu` | `umbreon` | `gengar` | `eevee` | `none`
  - `sky`: `aurora` | `starfall` | `cybergrid` | `calm`
  - `blur` (`0–32px`) & `opacity` (`20%–88%`) glass tuning
  - `speed`: `calm` | `normal` | `hyper` | `still`
  - Custom hex overrides: `accent`, `beamPrimary`, `beamSecondary`, `waitingColor`, `surface`, `tint`
- **4-State Reactive Engine**: `working`, `tool` (overdrive surge), `waiting` (amber-gold capture wobble & star burst), and `error` (crimson shock wave).
- **In-App Visual Switcher Strip**: Run `/aurora` in any session to toggle the interactive `AbovePrompt` studio strip.
- **Hot-Reload Custom Themes (`~/.claude/aurora-themes/*.json`)**: Drop JSON themes (with optional sanitized `customSvg` overlays) or ask Claude via the bundled `create-aurora-theme` skill, then run `/aurora reload`.
- **Portable Sharing**: `/aurora export` & `/aurora import <json>`, plus a zero-install browser Visual Studio (`preview.html`).

## Install

```text
/plugin install pokemon-aurora --marketplace <owner>/pokemon-aurora-cc-mod
```

Or from a local clone:

```sh
claude plugin marketplace add /path/to/pokemon-aurora-cc-mod
claude plugin install pokemon-aurora@pokemon-aurora-mods
```

## Commands

```text
/aurora                         Toggle interactive Studio Strip above prompt
/aurora <preset>                Switch preset (pikachu, gengar, rayquaza, charizard, umbreon, sylveon, or custom id)
/aurora set <key> <value>       Live-tweak any single layer or hex color
/aurora save <id> [label]       Save current mix to Studio store + ~/.claude/aurora-themes/<id>.json
/aurora delete <id>             Delete a saved custom theme
/aurora reload                  Hot-reload ~/.claude/aurora-themes/*.json without restarting
/aurora test <mode>             Preview working | tool | waiting | error
/aurora export                  Print portable JSON & /aurora import command
/aurora import <json>           Import a shared ThemeConfig OR a full CustomThemeDef JSON
/aurora list                    Show active config and all presets
/aurora reset                   Reset to default Pokémon Aurora
```

## Verification

```sh
claude plugin test .
claude plugin validate --strict .
```
