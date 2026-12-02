---
name: create-aurora-theme
description: Design and save a custom Claude Aurora Mod theme JSON (minimalist Apple glass, Braun industrial, retro pixel, dark/light luxury, or anime/Pokémon with optional custom SVG layer) into ~/.claude/aurora-themes/ for immediate hot-reload in Claude Desktop via /aurora reload.
---

# Create Custom Aurora Theme (`~/.claude/aurora-themes/<id>.json`)

Use this skill whenever the user asks to create, customize, or generate a new theme for **Claude Aurora Mod** (for example: *"make me a Dieter Rams white-metal industrial theme"*, *"帮我做一个赛博像素暗黑主题"*, *"create a Kyoto midnight sakura theme"*, or *"make a Cyberpunk Lucario theme"*).

## 1. Theme JSON Schema

Write a valid JSON file to `~/.claude/aurora-themes/<id>.json` (create the directory if it does not exist).

- `id`: lowercase slug matching `^[a-z][a-z0-9-]{0,31}$` (e.g. `rams-silver`, `cyber-pixel`, `lucario-aura`). Must not shadow a built-in or legacy built-in preset ID.
- `label`: display name shown in `/aurora` Studio Strip (1–48 chars).
- `description`: brief 1-line summary.
- `basePreset`: one of `apple-glass`, `braun-industrial`, `pixel-craft`, `obsidian-eclipse`, `linear-cyber`, `kyoto-paper`, `pokemon-volt`.
- `mode`: `"dark"` or `"light"`.
- `roles`: 6-digit hex colors for UI tokens (`accent`, `danger`, `success`, `warning`, `pro`). Keep high contrast on your chosen `surface-0` (WCAG AA >= 4.5:1 for text).
- `surfaces`: 6-digit hex colors. MUST include `surface-0` and `text-primary` (monotonically ordered lightness: in dark mode `surface-0` darkest -> `surface-3` -> `text-muted` -> `text-secondary` -> `text-primary` lightest; in light mode `surface-2`/`surface-3` lightest -> `surface-0` -> `text-primary` darkest).
- `sceneColors`: optional hex colors for the dynamic SVG backdrop (`skyCenter`, `skyMid`, `skyEdge`, `beamA`, `beamB`, `beamC`, `beamD`, `waitMain`, `waitHot`).
- `config`: modular layer defaults:
  - `glowZone`: `"composer-tasks"` *(recommended default)* | `"composer"` | `"tasks"` | `"frame"` | `"all"` | `"off"`
  - `beamStyle`: `"liquid"` | `"industrial"` | `"pixel"` | `"aurora"` | `"pulse"` | `"cyber"` | `"minimal"` | `"off"`
  - `core`: `"none"` *(default minimalist)* | `"pokeball"` | `"masterball"` | `"greatball"` | `"ultraball"`
  - `companion`: `"none"` *(default minimalist)* | `"pikachu"` | `"umbreon"` | `"gengar"` | `"eevee"`
  - `atmosphere`: `"apple"` | `"industrial"` | `"pixel"` | `"calm"` | `"cybergrid"` | `"aurora"` | `"starfall"`
  - `glassBlur`: integer `0`–`32`
  - `glassOpacity`: number `0.20`–`0.88`
  - `speed`: `"calm"` | `"normal"` | `"hyper"` | `"still"`
  - `reactive`: `true` | `false`
- `customSvg` *(optional)*: static decorative SVG markup in `1600x1000` coordinate space placed on the right side (`x: 900..1550`) so the left chat column stays legible.
  - **Safety rules for `customSvg`**: Pure static vector tags only (`<g>`, `<path>`, `<circle>`, `<ellipse>`, `<rect>`, `<polygon>`, `<polyline>`, `<line>`). NO `<script>`, NO `<style>`, NO inline `style=` or `class=` attributes, NO SMIL tags (`<animate>`, `<set>`), NO `<clipPath>`, NO `<filter>`, NO `<image>`/`<use>`, NO event attributes (`onclick`, etc.), NO external URLs, NO full-size `1600x1000` / `100%` rects.

## 2. Example Output (`~/.claude/aurora-themes/rams-studio.json`)

```json
{
  "id": "rams-studio",
  "label": "Rams Anodized Studio",
  "description": "Precision dark titanium drafting grid with warm Braun amber LED task indicators.",
  "basePreset": "braun-industrial",
  "mode": "dark",
  "roles": {
    "accent": "#ff6a00",
    "danger": "#f43f5e",
    "success": "#34d399",
    "warning": "#f59e0b",
    "pro": "#60a5fa"
  },
  "surfaces": {
    "surface-0": "#0b0c0e",
    "surface-1": "#111316",
    "surface-2": "#171a1e",
    "surface-3": "#1e2228",
    "text-primary": "#f3f4f6",
    "text-secondary": "#c4c9d1",
    "text-muted": "#8b929e"
  },
  "sceneColors": {
    "skyCenter": "#181c22",
    "skyMid": "#0f1115",
    "skyEdge": "#08090b",
    "beamA": "#ff6a00",
    "beamB": "#fb923c",
    "beamC": "#e5e7eb",
    "beamD": "#f59e0b",
    "waitMain": "#f59e0b",
    "waitHot": "#fde68a"
  },
  "config": {
    "glowZone": "composer-tasks",
    "beamStyle": "industrial",
    "core": "none",
    "companion": "none",
    "atmosphere": "industrial",
    "glassBlur": 12,
    "glassOpacity": 0.68,
    "speed": "normal",
    "reactive": true
  }
}
```

## 3. Activation Workflow

After writing `~/.claude/aurora-themes/<id>.json`, tell the user to run these two commands directly in Claude Desktop (no restart needed):

```text
/aurora reload
/aurora <id>
```

Or if they prefer not to write files on disk, give them a single-line `/aurora import <json>` command containing the full custom theme JSON — `/aurora import` automatically registers, persists, and activates it immediately!

Remind them they can keep tweaking any layer live with `/aurora` (Studio Strip) or `/aurora set <key> <value>` (including `/aurora set zone composer-tasks`).
