# Claude Aurora Mod (`aurora-studio` v3.7.0)

Native Desktop **1-Click Quick Dock**, **Independent `Bg / Chat / Sidebar / Buddy` Per-Effect Toggles**, **Clickable 30fps GPU Buddies with `10 / 100 / 200 / 500` Milestone Celebrations**, **PowerTools-Style Running Task Glow + `$.ui.status(...)`**, **Update-Safe User Folders** (`~/.claude/aurora-themes/` & `~/.claude/aurora-buddies/`), and **10 WCAG-AA Curated Design Styles** for **Claude Desktop (Code tab)** — built 100% on official Claude Code Function Hooks, `Backdrop`, and `Shader` APIs, **low-memory by default** (`56/56` tests passing, `0` strict validation warnings).

Full step-by-step visual tutorials: **[English (`README.md`)](../../README.md)** · **[简体中文 (`README_ZH.md`)](../../README_ZH.md)** · **[Interactive Browser Preview (`preview.html`)](../../preview.html)**

## What's Inside `v3.7.0`

- **Native Desktop `Placed` Quick Dock & Clean 3-Row Studio Home**:
  - Always-ready 1-line Quick Dock (`[✦ Aurora] [◫ Mods] [🐾 Buddies] [✦ Create] [● ON] [✦ Bongo Cat · Tap N · ★T1..★T4]`) on Claude Desktop (`Placed`) and CLI (`AbovePrompt`), plus `/aurora pane` side panel.
  - Clean 3-row Home with **independent per-effect switches** (`● Bg`, `● Chat`, `● Sidebar`, `● Buddy:<Name>`), `[Eco]` 0fps static toggle, and **Master `● ON / ○ OFF` switch** (`$.theme.clear()`, zero background RAM/CPU when OFF).
- **Dedicated `🐾 Buddies` Gallery + 30fps GPU Click Shader & `10 / 100 / 200 / 500` Milestones**:
  - 1-click picker (`[🐾 Buddies]` or `/aurora buddies`) for built-in companions (`Bongo Cat`, `Pikachu`, `Umbreon`, `Gengar`, `Eevee`, `None`) and standalone update-safe user Buddies (`~/.claude/aurora-buddies/*.json`, e.g. `★ Doubao`, `★ DeepSeek`).
  - Direct mouse-click GPU shader (`hooks/scene/buddy-tap-shader.ts`, 30fps, runs on any GPU) with squash-and-stretch bounce, paw-slap ripples, pure-vector 7-segment LED counter, and **2.4s celebration bursts + persistent unlocks** at **`10` (Tier 1 Golden Spark)**, **`100` (Tier 2 Neon Prism)**, **`200` (Tier 3 Solar Crown — floating golden crown)**, and **`500` / `1000+` (Tier 4 Celestial Supernova — rainbow crown, twin orbiting comets & prismatic pill glow)**.
- **PowerTools-Style Running Task Glow + Official `$.ui.status(...)` Sync**:
  - Renders 1–3 stacked PowerTools running cards along the visible inner-left sidebar seam (`#29E09E` emerald → `#26BDFA` cyan → `#7561FA` violet → `#DB70FA` orchid bottom-edge sweep + upward plume, workspace title, `N sub` badge, 2×2 pulsing dots, `N steps`) and syncs Claude Desktop's official `$.ui.status(...)` live status line beneath the prompt (respecting Claude Desktop's out-of-process VM sandbox with zero unofficial Electron DOM patching).
- **Paginated `◫ Mod Library`, Visual `✦ Create` Mode & Update-Safe Chat-to-Mod / Chat-to-Buddy**:
  - Filter `All / Built-in / ★ My Mods / Dark / Light` at 6 items per page, remix colors visually via `[✦ Create]`, or describe any theme or 2-pose clickable Buddy in chat for instant WCAG-AA-audited hot-apply via `.activate.json`.
  - User creations live outside `~/.claude/plugins/cache/` in **`~/.claude/aurora-themes/`** and **`~/.claude/aurora-buddies/`** (+ `$.store`), surviving every `claude plugin update`.
- **10 WCAG-AA Verified Design Styles (Dark & Light)**:
  1. `apple-glass` — **Apple Liquid Glass** *(Default)*
  2. `braun-industrial` — **Braun Industrial**
  3. `pixel-craft` — **Retro Pixel Craft**
  4. `obsidian-eclipse` — **Obsidian Eclipse**
  5. `linear-cyber` — **Linear Prism**
  6. `kyoto-paper` — **Kyoto Washi Light** *(Light Mode)*
  7. `swiss-bauhaus` — **Swiss Editorial Light** *(Light Mode)*
  8. `crt-phosphor` — **Phosphor Terminal**
  9. `nordic-frost` — **Nordic Glacier Glass**
  10. `pokemon-volt` — **Pokémon Celestial** *(Optional Anime Pack)*

## Install & 2-Command Update

```sh
# Fresh install:
claude plugin marketplace add NingyuSUN/claude-aurora-mod
claude plugin install aurora-studio@claude-aurora-mod

# Update existing installation to v3.7.0 (refresh marketplace index first, then restart Claude Desktop!):
claude plugin marketplace update claude-aurora-mod
claude plugin update aurora-studio@claude-aurora-mod
```

Or run locally without installing:

```sh
claude --plugin-dir ./mods/aurora-studio
```
