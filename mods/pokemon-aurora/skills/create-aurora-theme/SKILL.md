---
name: create-aurora-theme
description: Design and save a custom Pokémon / Anime dynamic flowing-light theme JSON (with optional custom SVG artwork layer) into ~/.claude/aurora-themes/ for immediate hot-reload in Claude Desktop via /aurora reload.
---

# Create Custom Aurora Theme (`~/.claude/aurora-themes/<id>.json`)

Use this skill whenever the user asks to create, customize, or generate a new theme for **Pokémon Aurora Studio** (for example: *"帮我做一个初音未来流光主题"*, *"make me a Cyberpunk Lucario theme"*, *"create a Ghibli pastel light theme from this image"*).

## 1. Theme JSON Schema

Write a valid JSON file to `~/.claude/aurora-themes/<id>.json` (create the directory if it does not exist).

- `id`: lowercase slug matching `^[a-z][a-z0-9-]{0,31}$` (e.g. `miku-cyber`, `lucario-aura`, `sakura-dusk`).
- `label`: display name shown in `/aurora` Studio Strip (1–48 chars).
- `description`: brief 1-line summary.
- `basePreset`: one of `pikachu-aurora`, `gengar-neon`, `rayquaza-emerald`, `charizard-ember`, `umbreon-moonlight`, `sylveon-pastel`.
- `mode`: `"dark"` or `"light"`.
- `roles`: 6-digit hex colors for UI tokens (`accent`, `danger`, `success`, `warning`, `pro`). Keep high contrast on your chosen `surface-0` (WCAG AA >= 4.5:1 for text).
- `surfaces`: 6-digit hex colors. MUST include `surface-0` and `text-primary` (monotonically ordered lightness: in dark mode `surface-0` darkest -> `surface-3` -> `text-muted` -> `text-secondary` -> `text-primary` lightest; in light mode `surface-2`/`surface-3` lightest -> `surface-0` -> `text-primary` darkest).
- `sceneColors`: optional hex colors for the dynamic SVG backdrop (`skyCenter`, `skyMid`, `skyEdge`, `beamA`, `beamB`, `beamC`, `beamD`, `waitMain`, `waitHot`).
- `config`: modular layer defaults:
  - `beamStyle`: `"aurora"` | `"pulse"` | `"cyber"` | `"minimal"` | `"off"`
  - `core`: `"pokeball"` | `"masterball"` | `"greatball"` | `"ultraball"` | `"none"`
  - `companion`: `"pikachu"` | `"umbreon"` | `"gengar"` | `"eevee"` | `"none"`
  - `atmosphere`: `"aurora"` | `"starfall"` | `"cybergrid"` | `"calm"`
  - `glassBlur`: integer `0`–`32`
  - `glassOpacity`: number `0.20`–`0.88`
  - `speed`: `"calm"` | `"normal"` | `"hyper"` | `"still"`
  - `reactive`: `true` | `false`
- `customSvg` *(optional)*: static decorative SVG markup in `1600x1000` coordinate space placed on the right side (`x: 900..1550`) so the left chat column stays legible.
  - **Safety rules for `customSvg`**: Pure static vector tags only (`<g>`, `<path>`, `<circle>`, `<ellipse>`, `<rect>`, `<polygon>`, `<polyline>`, `<line>`). NO `<script>`, NO `<style>`, NO inline `style=` or `class=` attributes, NO SMIL tags (`<animate>`, `<set>`), NO `<clipPath>`, NO `<filter>`, NO `<image>`/`<use>`, NO event attributes (`onclick`, etc.), NO external URLs, NO full-size `1600x1000` / `100%` rects.

## 2. Example Output (`~/.claude/aurora-themes/lucario-aura.json`)

```json
{
  "id": "lucario-aura",
  "label": "Lucario Wave Aura",
  "description": "Deep cobalt dojo night with electric aura spheres and cyber beams.",
  "basePreset": "pikachu-aurora",
  "mode": "dark",
  "roles": {
    "accent": "#38bdf8",
    "danger": "#f25767",
    "success": "#4cd98c",
    "warning": "#f5c23b",
    "pro": "#7c83f8"
  },
  "surfaces": {
    "surface-0": "#070c18",
    "surface-1": "#0c1324",
    "surface-2": "#10182b",
    "surface-3": "#141f35",
    "text-primary": "#f5f9ff",
    "text-secondary": "#c2d4f0",
    "text-muted": "#8ea5c9"
  },
  "sceneColors": {
    "skyCenter": "#0f2d5e",
    "skyMid": "#08142b",
    "skyEdge": "#040814",
    "beamA": "#38bdf8",
    "beamB": "#6366f1",
    "beamC": "#22d3ee",
    "beamD": "#facc15",
    "waitMain": "#facc15",
    "waitHot": "#fef08a"
  },
  "config": {
    "beamStyle": "cyber",
    "core": "greatball",
    "companion": "none",
    "atmosphere": "starfall",
    "glassBlur": 15,
    "glassOpacity": 0.58,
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

Remind them they can keep tweaking any layer live with `/aurora` (Studio Strip) or `/aurora set <key> <value>`.
