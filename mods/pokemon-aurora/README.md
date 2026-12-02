# Claude Aurora Mod (`pokemon-aurora`)

Targeted **Dialog Box & Running-Task Glow** + multi-style **Theme Studio Mod** for **Claude Desktop (Code tab)** — inspired by `agy-powertools`, built 100% on official Claude Code Function Hooks & the `Backdrop` API.

Illuminate only what matters (your active **Composer Dialog Box** and **Running / Waiting Tasks** while keeping idle threads calm), across **7 curated design styles** — from **Apple Liquid Glass**, **Braun / Teenage Engineering Industrial**, and **Retro Pixel Craft** to **Obsidian Eclipse**, **Linear Prism**, **Kyoto Washi Light**, plus an optional **Pokémon Celestial** anime pack.

## Highlights

- **7 WCAG-AA Verified Design Styles (Dark & Light)**:
  - `apple-glass` — **Apple Liquid Glass** (Default · Cupertino titanium glass & Siri-prism beam)
  - `braun-industrial` — **Braun Industrial** (Matte machined charcoal, drafting ruler ticks & safety-orange LED)
  - `pixel-craft` — **Retro Pixel Craft** (Crisp 8-bit pixel skyline & stepped emerald pixel-block runner)
  - `obsidian-eclipse` — **Obsidian Eclipse** (Burnished gold solar eclipse & minimalist dark sheen)
  - `linear-cyber` — **Linear Prism** (Precision indigo/violet grid & sleek dual-rail pulse)
  - `kyoto-paper` — **Kyoto Washi Light** (Daylight porcelain alabaster & gentle sakura silk)
  - `pokemon-volt` — **Pokémon Celestial** *(Optional Anime Pack — off by default in all other styles)*
- **Selectable Glow Zones (`glowZone`) + Live Subagent Task Bar**:
  - `composer-tasks` *(default)*: Glows only the active Composer Dialog Box and the Running/Waiting Task indicator — keeping the rest of the workspace calm and readable.
  - `composer`: Active dialog box only.
  - `tasks`: Active running/waiting task indicator only.
  - `frame`: Subtle perimeter window edge frame.
  - `all`: Full-scene targeted + perimeter glow.
  - `off`: Clean static theme with zero glow beams.
  - Tracks live main turns and spawned subagents (`agent.spawn`) in `AbovePrompt`, distinguishing `RUNNING`, `WAITING` (needs approval), `ERROR`, and `IDLE/DONE`.
- **8 Independently Mixable Layers**:
  - `zone`: `composer-tasks` | `composer` | `tasks` | `frame` | `all` | `off`
  - `beam`: `liquid` | `industrial` | `pixel` | `aurora` | `pulse` | `cyber` | `minimal` | `off`
  - `sky`: `apple` | `industrial` | `pixel` | `calm` | `cybergrid` | `aurora` | `starfall`
  - `core` *(optional)*: `none` | `pokeball` | `masterball` | `greatball` | `ultraball`
  - `companion` *(optional)*: `none` | `pikachu` | `umbreon` | `gengar` | `eevee`
  - `blur` (`0–32px`) & `opacity` (`20%–88%`) frosted-glass tuning
  - `speed`: `calm` | `normal` | `hyper` | `still`
  - Custom hex overrides: `accent`, `beamPrimary`, `beamSecondary`, `waitingColor`, `surface`, `tint`
- **In-App `/aurora` Switcher Strip & Hot-Reload Custom Themes**: Toggle styles and glow zones live above the prompt, drop custom JSON/SVG files into `~/.claude/aurora-themes/*.json` (`/aurora reload`), or ask Claude via the bundled `create-aurora-theme` skill.

## Install

```sh
claude plugin marketplace add NingyuSUN/claude-aurora-mod
claude plugin install pokemon-aurora@claude-aurora-mod
```

Or try without installing:

```sh
claude --plugin-dir ./mods/pokemon-aurora
```
