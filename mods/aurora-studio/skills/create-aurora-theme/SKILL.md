---
name: create-aurora-theme
description: Build and activate a Claude Aurora mod from chat. Use for any natural-language request in any language to create, restyle, or live-tune the workspace, theme, dialog glow, running-task indicators, palette, glass, motion, or SVG backdrop. Recognize follow-ups like “make it quieter”, “帮我做一个主题”, “只让任务栏发光”, and ideas from /aurora make, create, or build.
---

# Build a Claude Aurora mod in chat

Carry the user's idea through to a live change in the current Claude Desktop session. A request such as “give my workspace a copper night sky” calls for a named theme. A follow-up such as “只让运行中的任务发光，速度慢一点” can change the current look with a small config patch. Use the user's language for the label and confirmation.

## 1. Design the change

For a named theme, choose a unique lowercase `id` matching `^[a-z][a-z0-9-]{0,31}$` and a display `label` of 1–48 characters. Built-in and legacy preset IDs are reserved. Pick a `basePreset` (`apple-glass`, `braun-industrial`, `pixel-craft`, `obsidian-eclipse`, `linear-cyber`, `kyoto-paper`, `swiss-bauhaus`, `crt-phosphor`, `nordic-frost`, or optional `pokemon-volt`) and `mode` (`dark` or `light`). Inherit a readable palette or supply six-digit `#rrggbb` colors in `roles`, `surfaces`, and `sceneColors`. Design for WCAG AA contrast across the dialog, task indicators, and text.

Default to `config.glowZone: "composer-tasks"` for targeted composer and task glow. Other zones are `composer`, `tasks`, `frame`, `all`, and `off`. A theme can set:
- `beamStyle`: `liquid` | `industrial` | `pixel` | `swiss` | `phosphor` | `frost` | `aurora` | `pulse` | `cyber` | `minimal` | `off`
- `atmosphere`: `apple` | `industrial` | `pixel` | `calm` | `cybergrid` | `aurora` | `starfall` | `swiss` | `phosphor` | `nordic`
- `core`: `none` | `pokeball` | `masterball` | `greatball` | `ultraball`
- `companion`: `none` | `pikachu` | `umbreon` | `gengar` | `eevee`
- `speed`: `calm` | `normal` | `hyper` | `still`, `reactive` (`true`/`false`), `glassBlur` (`0`–`32`), `glassOpacity` (`0.20`–`0.88`), and `customColors`.

An optional `customSvg` is a static fragment in a 1600×1000 coordinate space. Keep decoration toward the right to leave the chat legible. Use groups, paths, basic shapes, and local gradients with quoted presentation attributes. Scripts, styles, classes, events, links, external assets, animation, filters, clipping, percentage dimensions, and full-backdrop elements fail validation.

## 2. Write the theme file

Create `~/.claude/aurora-themes/` if necessary. Save the finished definition as `~/.claude/aurora-themes/<id>.json`. For example, this file is `copper-night.json`.

```json
{
  "id": "copper-night",
  "label": "Copper Night",
  "mode": "dark",
  "basePreset": "apple-glass",
  "roles": { "accent": "#ffba83" },
  "sceneColors": { "beamA": "#ffba83", "beamB": "#d98c63" },
  "config": { "glowZone": "composer-tasks", "beamStyle": "liquid", "speed": "calm" },
  "customSvg": "<circle cx=\"1270\" cy=\"240\" r=\"18\" fill=\"#ffba83\"/>"
}
```

## 3. Validate before activating

Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/validate-theme.mjs" ~/.claude/aurora-themes/<id>.json`, substituting the actual ID. For the example above, run:

```sh
node "${CLAUDE_PLUGIN_ROOT}/scripts/validate-theme.mjs" ~/.claude/aurora-themes/copper-night.json
```

Fix the fields reported on stderr and run the validator again until it prints `OK:` and exits 0. Adjust the palette for contrast problems and simplify the fragment for SVG errors.

## 4. Activate in the same session

For a validated file, write its ID and display label to `~/.claude/aurora-themes/.activate.json` with a fresh numeric `ts` from `Date.now()`. For a quick tweak, skip the theme file and supply only the requested settings in `configPatch`. Omitted settings retain the active values. Use `customColors: null` to clear every override, or set an individual color to `null` to restore its preset value.

The command below writes a complete activation file atomically. Supply the appropriate JSON as the argument. For a tweak it could be `'{"label":"Quiet tasks","configPatch":{"glowZone":"tasks","speed":"calm","customColors":{"beamPrimary":"#ffba83"}}}'`.

```sh
node - '{"id":"copper-night","label":"Copper Night"}' <<'NODE'
const { mkdirSync, renameSync, writeFileSync } = require('node:fs')
const { homedir } = require('node:os')
const { join } = require('node:path')
const dir = join(homedir(), '.claude', 'aurora-themes')
mkdirSync(dir, { recursive: true })
const temp = join(dir, `.activate-${process.pid}.tmp`)
const payload = { ...JSON.parse(process.argv[2]), ts: Date.now() }
writeFileSync(temp, JSON.stringify(payload), 'utf8')
renameSync(temp, join(dir, '.activate.json'))
NODE
```

Write a fresh timestamp for each requested change. The plugin checks the file as soon as the writing tool finishes and also checks at turn completion and session start.

## 5. Confirm the live result

After the activation file is written successfully, tell the user their mod is already live and describe the change they should see. They can continue tuning it in chat. Manual `/aurora reload` and `/aurora <id>` commands are unnecessary.
