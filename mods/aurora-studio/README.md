# Claude Aurora Mod (`aurora-studio` v3.4.0)

PowerTools-style **Dialog & Multi-Task Sidebar Glow**, **Always-Visible 1-Click Quick Dock & Create Mode**, **Update-Safe User Themes & Standalone Clickable Buddies** (`~/.claude/aurora-themes/` & `~/.claude/aurora-buddies/`), and **10 Curated Design Styles** for **Claude Desktop (Code tab)** — built 100% on official Claude Code Function Hooks & the `Backdrop` API, **low-memory by default**.

## Highlights

- **Always-Visible 1-Click Quick Dock & Master ON/OFF Switch**:
  - Renders natively on **Claude Desktop** (`Placed` interactive card) and **Terminal CLI** (`AbovePrompt`), plus `/aurora pane` for a dedicated side panel (`[✦ Aurora]` · `[✦ Create]` · `[● ON]` · `[✦ Buddy · Tap N]`) — no need to type `/aurora`!
  - 1-click **Turn OFF** calls `$.theme.clear()`, releases all caches, and skips all Backdrop/hook overhead; 1-click **Turn On** restores everything instantly.
- **Low-Memory by Default & Claude Code `2.1.325 – 2.1.335+` Ready**:
  - Boots with `glassBlur: 0px` (eliminates full-viewport Chromium GPU blur scratch textures) and `speed: 'calm'`; `/aurora eco` strips 100% of `@keyframes` for 0fps static mode.
  - Zero-copy 64-bit scene fingerprint, 4-entry LRU palette cache, read-only tool disk-probe skip, lazy `AbovePrompt` reads, `session.stop` cache cleanup, and `2.1.335+` interrupted-turn handling.
- **PowerTools-Style Multi-Task Sidebar Glow & Selectable Glow Zones (`glowZone`)**:
  - Dynamically lights **1–3 stacked active sidebar cards** with upward-only bottom-edge aurora sweeps (`composer-tasks` default | `composer` | `tasks` | `frame` | `all` | `off`), distinguishing `RUNNING`, `WAITING`, `ERROR`, and quiet `IDLE/DONE` threads.
- **Steam Bongo-Cat Style Clickable Buddy & Custom 2-Pose Vector Buddies (`customBuddy`)**:
  - Built-in `bongocat`, `gengar`, `pikachu`, `umbreon`, `eevee`, or any user-authored `customBuddy` (`{ label, svg, tapSvg }`) with click bounce, alternating paw impact ripples, `+1` sparks, and a pure-vector 7-segment LED tap counter persisted in `$.store`.
- **Visual `✦ Create` Mode + Chat-to-Mod / Chat-to-Buddy**:
  - Mix styles, live color swatches & layers visually via `[✦ Create]`, or describe any style or custom clickable Buddy in chat — validated by `scripts/validate-theme.mjs` and hot-applied live via `~/.claude/aurora-themes/.activate.json`.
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

## Install & Update

```sh
claude plugin marketplace add NingyuSUN/claude-aurora-mod
claude plugin install aurora-studio@claude-aurora-mod

# Update existing installation (refresh marketplace first, then restart Claude Desktop):
claude plugin marketplace update claude-aurora-mod
claude plugin update aurora-studio@claude-aurora-mod
```

Or try without installing:

```sh
claude --plugin-dir ./mods/aurora-studio
```
