# Claude Aurora Mod (`aurora-studio`)

Targeted **Dialog Box & Running-Task Glow**, **Conversational In-Session Mod Builder**, and **10 Curated Design Styles** for **Claude Desktop (Code tab)** — built 100% on official Claude Code Function Hooks & the `Backdrop` API.

Illuminate only what matters (your active **Composer Dialog Box** and **Running / Waiting Tasks** while idle threads stay quiet), chat in natural language to synthesize and auto-apply your own custom mod via `~/.claude/aurora-themes/.activate.json`, or switch instantly across **10 WCAG-AA verified styles**.

## Highlights

- **10 WCAG-AA Verified Design Styles (Dark & Light)**:
  1. `apple-glass` — **Apple Liquid Glass** *(Default · Cupertino titanium glass & Siri-prism liquid beam)*
  2. `braun-industrial` — **Braun Industrial** *(Matte machined charcoal, vernier drafting ticks & safety-orange LED)*
  3. `pixel-craft` — **Retro Pixel Craft** *(Crisp 8-bit pixel skyline & stepped emerald pixel-block runner)*
  4. `obsidian-eclipse` — **Obsidian Eclipse** *(Burnished champagne-gold solar eclipse & quiet luxury dark sheen)*
  5. `linear-cyber` — **Linear Prism** *(Precision isometric indigo grid & razor-sharp dual-rail beam)*
  6. `kyoto-paper` — **Kyoto Washi Light** *(Light Mode · warm porcelain alabaster & ink-wash sakura silk)*
  7. `swiss-bauhaus` — **Swiss Editorial Light** *(Light Mode · warm archival grid paper, hairline rules & vermilion signal)*
  8. `crt-phosphor` — **Phosphor Terminal** *(Oscilloscope graticule telemetry & stepped phosphor trace)*
  9. `nordic-frost` — **Nordic Glacier Glass** *(Arctic slate-blue frosted glass & calm glacial ice refraction)*
  10. `pokemon-volt` — **Pokémon Celestial** *(Optional Anime Pack — off by default in all 9 primary design styles)*
- **Chat to Create & Auto-Apply Your Own Mod (Zero Manual Reload)**:
  - Ask Claude in any language (e.g., *"Make a Cyber Rain Night mod with cyan + violet dialog & running-task glow and apply it now"* or *"把光效调成只照亮运行中的任务"*).
  - The bundled `create-aurora-theme` skill validates contrast & SVG safety via `scripts/validate-theme.mjs` and writes `~/.claude/aurora-themes/.activate.json`, activating your new mod or live `configPatch` immediately in the same session.
- **Selectable Glow Zones (`glowZone`) + Live Subagent Task Bar**:
  - `composer-tasks` *(default)* | `composer` | `tasks` | `frame` | `all` | `off`
  - Tracks live main turns and spawned subagents (`agent.spawn`) in `AbovePrompt`, distinguishing `RUNNING`, `WAITING`, `ERROR`, and `IDLE/DONE`.
- **8 Independently Mixable Layers**:
  - `zone`: `composer-tasks` | `composer` | `tasks` | `frame` | `all` | `off`
  - `beam`: `liquid` | `industrial` | `pixel` | `swiss` | `phosphor` | `frost` | `cyber` | `aurora` | `pulse` | `minimal` | `off`
  - `sky`: `apple` | `industrial` | `pixel` | `swiss` | `phosphor` | `nordic` | `calm` | `cybergrid` | `aurora` | `starfall`
  - `core` *(optional)*: `none` | `pokeball` | `masterball` | `greatball` | `ultraball`
  - `companion` *(optional)*: `none` | `pikachu` | `umbreon` | `gengar` | `eevee`
  - `blur` (`0–32px`), `opacity` (`20%–88%`), `speed` (`calm` | `normal` | `hyper` | `still`), and custom hex color overrides.

## Install

```sh
claude plugin marketplace add NingyuSUN/claude-aurora-mod
claude plugin install aurora-studio@claude-aurora-mod
```

Or try without installing:

```sh
claude --plugin-dir ./mods/aurora-studio
```
