<div align="center">
  <img src="mods/aurora-studio/.claude-plugin/icon.png" width="84" height="84" alt="Claude Aurora Mod Icon" />
  <h1>Claude Aurora Mod</h1>
  <p><strong>1-Click Quick Dock · Independent Per-Effect Switches · Clickable GPU Buddies with 10/100/200/500 Milestones · PowerTools Running Glow</strong></p>
  <p>
    Native Desktop <strong>Quick Dock</strong> (<code>✦ Aurora</code> · <code>◫ Mods</code> · <code>🐾 Buddies</code> · <code>✦ Create</code> · <code>● ON</code> · <code>✦ Bongo Cat · Tap N</code>) ·
    <strong>Independent <code>Bg / Chat / Sidebar / Buddy</code> switches</strong> ·
    <strong>Direct-click 30fps GPU Buddies</strong> ·
    <strong>Update-safe <code>~/.claude/aurora-themes/</code> &amp; <code>~/.claude/aurora-buddies/</code></strong> ·
    <strong>0px-blur low-memory default</strong>
  </p>
  <p>
    <strong>English</strong> | <a href="README_ZH.md">简体中文</a>
  </p>
  <p>
    <img src="https://img.shields.io/badge/Version-v3.7.2-6366f1?style=flat-square" alt="v3.7.2" />
    <img src="https://img.shields.io/badge/Claude%20Desktop-2.1.325%E2%80%932.1.335%2B-60a5fa?style=flat-square" alt="Claude Desktop 2.1.325–2.1.335+" />
    <img src="https://img.shields.io/badge/Platform-macOS%20%7C%20Windows%20%7C%20Linux-818cf8?style=flat-square" alt="Platform" />
    <img src="https://img.shields.io/badge/Memory-Low--Memory%20Default-14b8a6?style=flat-square" alt="Low-Memory Default" />
    <img src="https://img.shields.io/badge/Tests-59%2F59%20Passing-10b981?style=flat-square" alt="59/59 Tests Passing" />
    <img src="https://img.shields.io/badge/License-MIT-34d399?style=flat-square" alt="MIT License" />
  </p>
</div>

<p align="center">
  <a href="docs/v5/demo.mp4">
    <img src="docs/v5/demo.gif" alt="Claude Aurora Mod v3.7.0 — Native Quick Dock, Independent Bg/Chat/Sidebar/Buddy Toggles, Paginated Mod Library, Clickable Bongo Cat 10/100/200/500 Milestones, and PowerTools Running Glow" width="100%" />
  </a>
  <br />
  <sub><strong>v3.7.0 Live Walkthrough</strong>: Quick Dock → Independent <code>Bg / Chat / Sidebar / Buddy</code> Switches → Paginated <code>◫ Mod Library</code> → <code>🐾 Buddy Gallery</code> &amp; Direct-Click 10 / 100 / 200 / 500 Milestones → PowerTools Running Task Glow (click for the <a href="docs/v5/demo.mp4">1280×820 HD MP4</a>)</sub>
</p>

---

## Quick Install &amp; Update (2 Minutes)

> **Requirement**: **Claude Code `2.1.325 – 2.1.335+`** inside the **Claude Desktop `Code` tab** (macOS, Windows, or Linux).

### Option A — Claude Desktop GUI *(Recommended for Beginners)*

1. Open **Claude Desktop** → **Settings → Plugins**.
2. Click **Add → Add marketplace**.
3. Paste: `https://github.com/NingyuSUN/claude-aurora-mod.git`
4. Install **`aurora-studio`** (**Claude Aurora Mod**).
5. **Fully quit and reopen Claude Desktop** (`Cmd+Q` on macOS / `Quit` from the system tray on Windows &amp; Linux). Open any **Code** session — your **`[✦ Aurora]` Quick Dock** appears right above your prompt!

### Option B — Claude Code CLI *(Fast Install &amp; 2-Command Update)*

```sh
# 1. First-time install:
claude plugin marketplace add NingyuSUN/claude-aurora-mod
claude plugin install aurora-studio@claude-aurora-mod

# 2. Updating an existing installation to v3.7.0 (run BOTH commands to refresh git cache first!):
claude plugin marketplace update claude-aurora-mod
claude plugin update aurora-studio@claude-aurora-mod
```

> **Restart After Install / Update**: Always **quit and reopen Claude Desktop** after running `claude plugin install` or `claude plugin update` so the `Placed` Quick Dock and 30fps GPU Buddy shader reload cleanly. Your custom themes (`~/.claude/aurora-themes/`) and custom Buddies (`~/.claude/aurora-buddies/`) are stored outside the plugin cache and are **100% preserved across every update**.

### Option C — Try Locally Without Installing

```sh
git clone https://github.com/NingyuSUN/claude-aurora-mod.git
claude --plugin-dir ./claude-aurora-mod/mods/aurora-studio
```

---

## Step-by-Step Visual Tutorial

### Step 1 — Use the 1-Click Quick Dock &amp; Clean 3-Row Home

You never have to memorize slash commands. Claude Aurora places a compact **1-row Quick Dock** right above your prompt on **Claude Desktop** (`Placed` card) and **Terminal CLI** (`AbovePrompt`), and `/aurora pane` opens a dedicated side panel anytime:

```text
[✦ Aurora]  [◫ Mods]  [🐾 Buddies]  [✦ Create]  [● ON]  [✦ Bongo Cat · Tap 200 · ★T3]
```

Click **`[✦ Aurora]`** to expand the **Clean 3-Row Studio Home**:

<p align="center">
  <img src="docs/v5/studio-home.png" alt="Claude Aurora v3.7.0 Clean 3-Row Studio Home with Independent Bg / Chat / Sidebar / Buddy Switches, PowerTools Running Glow, and Tier 3 Solar Crown Bongo Cat" width="96%" />
</p>

1. **Row 1 — Master Controls**:
   - **`[● ON]` / `[○ Aurora OFF · Turn On]`** — **Master Power Switch** (or `/aurora off` / `/aurora on`). Turning **OFF** calls `$.theme.clear()`, flushes all scene/palette caches, clears `$.ui.status`, skips every hook &amp; Backdrop render (**0% background RAM/CPU**), and collapses the dock into a single `[○ Aurora OFF · Turn On]` pill. Turning **ON** restores your exact setup instantly.
   - **`[Eco]`** — Toggles **0fps Static Eco Mode** (strips 100% of `@keyframes` timers for maximum battery life; note that Claude Aurora already ships with **`0px` GPU blur low-memory mode** by default!).
   - **`[↺ Reset]`** &amp; **`[✕]`** — Restore default **Apple Liquid Glass** or collapse back to the 1-line Quick Dock.
2. **Row 2 — Focused Module Portals**:
   - **`[◫ Mods (N)]`** · **`[🐾 Buddies]`** · **`[⚙ Style & Motion]`** · **`[✦ Create]`** — Clean drill-down tabs so your Studio card stays compact and uncluttered.
3. **Row 3 — Independent Per-Effect Switches (`effects`)**:
   - **`[● Bg]`** — Toggles the background sky atmosphere &amp; custom vector emblem (`background`) while keeping your palette intact.
   - **`[● Chat]`** — Toggles the active Composer dialog border beam &amp; aura (`composer`).
   - **`[● Sidebar]`** — Toggles the PowerTools running-task glow, task strip &amp; live `$.ui.status` bar (`sidebar`).
   - **`[● Buddy:<Name>]`** — Toggles your lower-right interactive companion &amp; GPU tap shader (`buddy`).

---

### Step 2 — Browse `◫ Mod Library` &amp; Tune `⚙ Style &amp; Motion`

Click **`[◫ Mods]`** on the Quick Dock (or run `/aurora mods`) to open the **Paginated Mod Library**:

<p align="center">
  <img src="docs/v5/mod-library.png" alt="Paginated Mod Library with All / Built-in / My Mods / Dark / Light category filters and Update-Safe Doubao Prism Mod" width="96%" />
</p>

- **Category Filters**: Filter one-click across **`All`**, **`Built-in (10)`**, **`★ My Mods`** (your custom JSON themes in `~/.claude/aurora-themes/`), **`Dark`**, and **`Light`**.
- **6-Per-Page Pagination (`← Prev` · `Page X / Y` · `Next →`)**: Even if you collect 100+ community or AI-generated mods, the panel stays clean and never overflows your chat window.
- **`⚙ Style &amp; Motion` (`/aurora settings`)**: Drill down anytime to cycle individual layers without overwriting your preset — `Style` (atmosphere), `Beam`, `Speed` (`calm` / `normal` / `hyper` / `still`), `Glass` (`0px`–`24px` blur &amp; opacity), `Zone`, `Buddy`, `Core`, `Reactive`, and `State` preview.

| Glow Zone (`glowZone`) | What Illuminates | Best For |
| --- | --- | --- |
| **`composer-tasks`** *(Default)* | Active **Composer Dialog Box** + **PowerTools Running / Waiting Task Cards** | Everyday coding — crisp focus, calm idle workspace |
| **`composer`** | Active **Dialog Box** border beam only | Minimalist writing &amp; code reading |
| **`tasks`** | **Running / Waiting Task Cards** only | Monitoring parallel subagents at a glance |
| **`frame`** | Subtle outer window perimeter beam | Ambient status awareness |
| **`all`** | Dialog Box + Running Tasks + Perimeter Frame | Multi-monitor showcase |
| **`off`** | Zero animated border beams (clean static palette) | Distraction-free / battery saver |

---

### Step 3 — Pick a `🐾 Buddy`, Click Directly on Screen &amp; Unlock `10 / 100 / 200 / 500` Milestones

Click **`[🐾 Buddies]`** on the Quick Dock (or run `/aurora buddies`) to open the **Dedicated Buddy Gallery**:

<p align="center">
  <img src="docs/v5/buddy-milestones.gif" alt="Buddy Gallery + Direct Mouse-Click Bongo Cat, Doubao & DeepSeek Buddies with 10 Golden Spark, 100 Neon Prism, 200 Solar Crown, and 500 Celestial Supernova Celebrations" width="94%" />
</p>

- **1-Click Built-in &amp; Custom Buddy Picker**:
  - **Built-in Buddies**: **`Bongo Cat`** (Steam-style desk-slapping cat with alternating left/right paws &amp; happy `^ ^` eyes), **`Pikachu`**, **`Umbreon`**, **`Gengar`**, **`Eevee`**, or **`None`**.
  - **Update-Safe Standalone User Buddies (`~/.claude/aurora-buddies/*.json`)**: Appears automatically with a `★` badge (e.g. **`★ Doubao`**, **`★ DeepSeek`**) and works on top of **any** built-in or custom theme!
- **Direct Mouse-Click 30fps GPU Shader (`buddy-tap-shader.ts`)**:
  - Move your mouse to the lower-right corner of Claude Desktop and **click directly on your Buddy**! A lightweight 30fps official `claude-code/shader` GPU pass detects clicks in real time, triggers **squash-and-stretch spring bounce**, **alternating left/right paw-slap shockwaves**, and **rising `✦` star sparks**, while incrementing the pure-vector **7-segment LED counter** (`🐾 0008 → 0009`, zero font dependencies so it never renders tofu boxes on macOS/Windows/Linux).
  - You can also click **`[✦ <Buddy> · Tap N]`** on the Quick Dock, **`[✦ Tap +1]`** inside `🐾 Buddies`, or run `/aurora tap` (`/aurora tap reset` to zero out), and every coding turn taps along automatically!
- **Live `10 / 100 / 200 / 500` Milestone Celebrations &amp; Persistent Unlocks**:
  - Every milestone fires a **2.4-second celebration burst** in the GPU shader + celebratory toast, and permanently upgrades your Buddy's visual tier until reset:

| Milestone | Tier &amp; Dock Badge | 2.4s GPU Celebration Burst | Persistent Visual Unlock |
| :---: | --- | --- | --- |
| **`10` taps** | **Tier 1 — Golden Spark** (`★T1`) | Expanding golden double-ring + 6 radial gold stars + warm glow flash | Subtle **golden rim trim** around the LED counter pill |
| **`100` taps** | **Tier 2 — Neon Prism** (`★T2`) | Dual-spectrum cyan + violet shockwave rings + 8 spinning diamond sparks | Luminous **cyan-violet prism aura** around your Buddy |
| **`200` taps** | **Tier 3 — Solar Crown** (`★T3`) | Triple solar shockwave + 10-ray golden starburst | Crisp **floating jeweled golden crown** bobbing above your Buddy's head |
| **`500` taps**<br /><sub>*(+ every 500 at 1000+)*</sub> | **Tier 4 — Celestial Supernova** (`★T4`) | Full-spectrum rainbow aurora vortex ring + 12-star supernova explosion + twin comets | **Rainbow shimmering crown**, **twin orbiting comet sparks**, &amp; **prismatic LED pill glow** |

---

### Step 4 — PowerTools-Style Running Task Glow &amp; Official API Boundaries

When Claude executes tools or spawns parallel subagents (`agent.spawn`), Claude Aurora illuminates active work using the signature **PowerTools aurora gradient** (`#29E09E` emerald → `#26BDFA` cyan → `#7561FA` violet → `#DB70FA` orchid), shifting automatically to **champagne amber** when awaiting approval (`AskUserQuestion` / permission prompt) and **crimson** on tool failure:

1. **Frameless Ambient Horizon &amp; Left-Edge Aurora Glow (`Backdrop` + 30fps Shader Sync)**: Zero fake hardcoded rectangles — neither a fake chat-box border nor a fake sidebar card. `Glow` casts a soft frameless ambient horizon aura + bottom-edge light sweep along the true viewport edge (`y = 995`), and `Tasks` adds a pure frameless left-edge aurora sweep ONLY while tasks are actively running, waiting, or errored.
2. **Real Native UI Styling (`$.theme.set`)**: Colors Claude Desktop's genuine DOM focus glow (`focus-shadow`), borders, chat message tint (`bg-user-message`), and frosted-glass surfaces directly via official theme tokens — always pixel-aligned at any window size.
3. **Native `$.ui.status(...)` &amp; Inline `Placed` Chat Task Strip**: Pins `● <workspace> · N sub · N steps · <tool>` directly beneath your real chat prompt while tasks run, mirrors progress right inside the chat Quick Dock, and clears automatically when done.

> **Honest Note on Claude Desktop's Official Sandbox Boundaries**: Tools like `agy-powertools` in Antigravity attach to Electron via Chrome DevTools Protocol (`connectCdp`) to inject CSS directly into DOM nodes. **Claude Desktop (`2.1.325 – 2.1.335+`)** runs plugins inside an official **sandboxed out-of-process VM** with zero DOM/CSS selector access and zero bounding-box coordinates for either the chat input box or left sidebar rows. Because any hardcoded SVG rectangle drawn on `Backdrop` drifts when resizing or typing multiline prompts, `v3.7.2` intentionally draws **zero fake UI rectangles** — relying strictly on **frameless edge/horizon lighting + native `theme.set` tokens + official `$.ui.status(...)` + inline `Placed` chat strips**.

---

### Step 5 — Create Your Own Mod or Buddy *(100% Update-Safe!)*

Create custom themes and custom 2-pose clickable Buddies either visually with your mouse or simply by chatting with Claude — with **zero manual `/aurora reload` and zero restart**:

<p align="center">
  <img src="docs/v5/create-mode.png" alt="Visual Create / Edit Mod mode with starter bases, live color swatches, Surprise Mix, and 1-click Save Mod" width="96%" />
</p>

- **Method 1 — Visual `✦ Create` Mode (`[✦ Create]` or `/aurora create`)**:
  - Pick a base movement (`Apple`, `Industrial`, `Pixel`, `Swiss`, `Phosphor`, `Nordic`), click live color swatches (`Cyan`, `Violet`, `Mint`, `Cobalt`, `Amber`, `Rose`, `Orange`), mix `Zone / Beam / Style / Buddy / Glass`, roll **`✦ Surprise Mix`**, and click **`Save Mod`** to persist &amp; activate immediately (`~/.claude/aurora-themes/my-aurora-N.json`).
- **Method 2 — Chat-to-Mod &amp; Chat-to-Buddy (`.activate.json` Live Hot-Apply)**:
  - **Ask for a custom theme**: *"Create a Cyber Rain Night mod with deep slate glass and electric cyan + violet glow on dialog and running tasks — activate it now."*
  - **Ask for a standalone clickable Buddy**: *"Make me a cute 2-pose clickable Shiba Inu / Lucky Cat Buddy that wags or waves when clicked, and enable it now."*
  - Claude audits WCAG AA contrast (`0 problems`) and SVG sandbox rules via `scripts/validate-theme.mjs`, saves to your user folder, writes `.activate.json`, and hot-applies it live in your active session!

<p align="center">
  <img src="docs/v4/chat-builder.gif" alt="Conversational Chat-to-Mod live WCAG-AA audit and instant hot-apply via .activate.json" width="92%" />
</p>

> **Update-Safe User Folders Guarantee**
> - **Custom Themes**: `~/.claude/aurora-themes/<id>.json` *(+ mirrored in `$.store`)*
> - **Standalone Clickable Buddies**: `~/.claude/aurora-buddies/<id>.json` *(+ mirrored in `$.store`, usable with any preset!)*
>
> Both directories live **completely outside** `~/.claude/plugins/cache/` (enforced by a built-in plugin-cache path guardrail). Running `claude plugin update` or reinstalling the plugin **never touches or overwrites** your creations!

---

## 10 Curated Design Styles + Ready-to-Use Examples

Built 100% on **official Claude Code Function Hooks &amp; `Backdrop` / `Shader` APIs** — zero `<script>`, WCAG AA contrast verified (`0 problems` across all 10 presets), and full `prefers-reduced-motion` support:

| | | |
| :---: | :---: | :---: |
| <img src="docs/v4/apple-glass.gif" alt="Apple Liquid Glass" width="100%" /><br />**◉ Apple Liquid Glass** *(Default · Minimal)*<br /><sub>Cupertino titanium glass · Siri-prism liquid beam</sub> | <img src="docs/v4/braun-industrial.gif" alt="Braun Industrial" width="100%" /><br />**▣ Braun Industrial** *(Hardware · Rams / TE)*<br /><sub>Machined matte charcoal · Vernier ticks · Safety-orange LED</sub> | <img src="docs/v4/pixel-craft.gif" alt="Retro Pixel Craft" width="100%" /><br />**▦ Retro Pixel Craft** *(8-Bit · Crisp)*<br /><sub>Crisp pixel skyline · Stepped emerald pixel-block runner</sub> |
| <img src="docs/v4/swiss-bauhaus.gif" alt="Swiss Editorial Light" width="100%" /><br />**⊞ Swiss Editorial Light** *(Light Mode)*<br /><sub>Warm archival grid paper · Hairline rules · Vermilion signal</sub> | <img src="docs/v4/crt-phosphor.gif" alt="Phosphor Terminal" width="100%" /><br />**▸ Phosphor Terminal** *(Oscilloscope · CRT)*<br /><sub>Vector graticule telemetry · Stepped phosphor trace</sub> | <img src="docs/v4/obsidian-eclipse.gif" alt="Obsidian Eclipse" width="100%" /><br />**☾ Obsidian Eclipse** *(Quiet Luxury Dark)*<br /><sub>Burnished champagne-gold eclipse · Subtle obsidian sheen</sub> |
| <img src="docs/v4/kyoto-paper.gif" alt="Kyoto Washi Light" width="100%" /><br />**❀ Kyoto Washi Light** *(Light Mode)*<br /><sub>Daylight porcelain alabaster · Ink-wash sakura silk</sub> | <img src="docs/v4/nordic-frost.gif" alt="Nordic Glacier Glass" width="100%" /><br />**❖ Nordic Glacier Glass** *(Arctic Minimal)*<br /><sub>Frosted slate-blue glass · Glacial ice refraction</sub> | <img src="docs/v4/linear-cyber.gif" alt="Linear Prism" width="100%" /><br />**◆ Linear Prism** *(Developer Precision)*<br /><sub>Isometric indigo grid · Razor-sharp dual-rail beam</sub> |

> **Optional 10th Pack (`pokemon-volt`)**: All 9 primary design styles ship with `core: "none"` and `companion: "none"` (zero anime overlays). Run `/aurora pokemon` anytime for the optional **Pokémon Celestial** pack.

### Ready-to-Use Custom Mods &amp; Standalone Buddies ([`examples/`](examples/))

Copy any example straight into your update-safe user folders (then click `[◫ Mods]` or `[🐾 Buddies]`, or run `/aurora reload`):

- **[`examples/doubao-prism.json`](examples/doubao-prism.json)** &amp; **[`examples/buddies/doubao.json`](examples/buddies/doubao.json)** — **Doubao Prism** tri-color glass theme + standalone 2-pose clickable **Doubao Buddy**
- **[`examples/deepseek-abyss.json`](examples/deepseek-abyss.json)** &amp; **[`examples/buddies/deepseek.json`](examples/buddies/deepseek.json)** — **DeepSeek Abyss** pelagic cobalt theme + standalone 2-pose clickable **DeepSeek Whale Buddy**
- **[`examples/lucario-aura.json`](examples/lucario-aura.json)** — **Lucario Wave Aura** deep cobalt cyber beam theme

```sh
mkdir -p ~/.claude/aurora-themes ~/.claude/aurora-buddies
cp examples/doubao-prism.json examples/deepseek-abyss.json examples/lucario-aura.json ~/.claude/aurora-themes/
cp examples/buddies/doubao.json examples/buddies/deepseek.json ~/.claude/aurora-buddies/
```

---

## Complete `/aurora` Slash Command Reference

All settings, custom creations, and Buddy tap counts persist automatically via `$.store` across restarts:

| Command | Description |
| --- | --- |
| `/aurora` | Toggle the **Aurora Studio Home** card above your prompt (aliases: `studio`, `ui`, `toggle`, `open`, `close`) |
| `/aurora on \| off` | **Master Power Switch** — turn Claude Aurora completely **OFF** (`$.theme.clear()`, zero background overhead) or back **ON** |
| `/aurora mods` | Open the paginated **`◫ Mod Library`** with `All / Built-in / ★ My Mods / Dark / Light` filters (aliases: `themes`, `library`, `presets`) |
| `/aurora buddies` | Open the **`🐾 Buddy Gallery`** to pick built-in or `~/.claude/aurora-buddies/` companions &amp; view milestone tiers (aliases: `buddy`, `companions`, `pets`) |
| `/aurora settings` | Open **`⚙ Style &amp; Motion`** layer controls (aliases: `style`, `motion`, `fx`) |
| `/aurora create [idea]` | Open visual **`✦ Create / Edit Mode`** directly above your prompt (aliases: `make`, `build`) |
| `/aurora pane` | Open **Claude Aurora Studio** in a dedicated side panel via `$.ui.open` (aliases: `panel`, `sidebar`) |
| `/aurora tap [reset]` | Tap your active **Buddy** (+1 bounce, paw ripple, LED counter &amp; 10/100/200/500 milestone toasts) or `reset` counter to `0` (aliases: `pet`, `bongo`, `boop`) |
| `/aurora eco [on\|off]` | Toggle **0fps Static Eco Mode** (`speed: 'still'`, `glassBlur: 0px`; `/aurora eco off` enables frosted blur) |
| `/aurora <style>` | Instant preset switch (`apple`, `industrial`, `braun`, `pixel`, `swiss`, `phosphor`, `crt`, `obsidian`, `linear`, `kyoto`, `light`, `nordic`, `pokemon`, or any custom ID) |
| `/aurora set <key> <value>` | Fine-tune a single layer (`zone`, `beam`, `sky`, `companion`, `core`, `speed`, `blur`, `opacity`, `reactive`, `fx.<layer>`, or hex colors) |
| `/aurora save <id> [label]` | Save your current mix to `$.store` and `~/.claude/aurora-themes/<id>.json` |
| `/aurora delete <id>` | Delete a saved custom theme (aliases: `rm`, `remove`) |
| `/aurora delete-buddy <id>` | Delete a saved standalone custom Buddy (alias: `rm-buddy`) |
| `/aurora reload` | Re-scan `~/.claude/aurora-themes/*.json` &amp; `~/.claude/aurora-buddies/*.json` (automatic when chatting via `.activate.json`) |
| `/aurora test <state>` | Preview live reactive states: `working` · `tool` · `waiting` · `error` |
| `/aurora export` / `import <json>` | Export a shareable one-liner or import a config / full custom theme JSON |
| `/aurora list` / `/aurora reset` | Print active configuration, milestone status &amp; installed themes/buddies, or restore defaults |

<details>
<summary><strong>All <code>/aurora set</code> keys &amp; values</strong></summary>

- **`enabled`** *(alias: `power`, `on`)*: `on` | `off`
- **`zone`** *(alias: `glow`, `glowZone`, `target`)*: `composer-tasks` | `composer` | `tasks` | `frame` | `all` | `off`
- **`fx.background` / `fx.composer` / `fx.sidebar` / `fx.buddy`** *(or toggle from Studio Home)*: `on` | `off`
- **`beam`**: `liquid` | `industrial` | `pixel` | `swiss` | `phosphor` | `frost` | `cyber` | `aurora` | `pulse` | `minimal` | `off`
- **`sky`** *(atmosphere)*: `apple` | `industrial` | `pixel` | `swiss` | `phosphor` | `nordic` | `calm` | `cybergrid` | `aurora` | `starfall`
- **`companion`** *(alias: `buddy`, `pet`)*: `none` | `bongocat` | `pikachu` | `umbreon` | `gengar` | `eevee` | `custom` | `<any ~/.claude/aurora-buddies/ id>`
- **`core`** *(optional pack)*: `none` | `pokeball` | `masterball` | `greatball` | `ultraball`
- **`speed`**: `calm` *(low-memory default)* | `normal` | `hyper` | `still` *(0fps static eco)*
- **`blur`**: `0`–`32` *(default `0` for low GPU VRAM)*
- **`opacity`**: `0.20`–`0.88` or `20%`–`88%`
- **`reactive`**: `on` | `off`
- **Custom Hex colors**: `accent` / `beamPrimary` / `beamSecondary` / `waitingColor` / `surface` / `tint` (`#RRGGBB` or `clear`)

</details>

---

## Troubleshooting &amp; FAQ

<details open>
<summary><strong>1. Why don't I see the Quick Dock on a brand-new blank tab before sending a message?</strong></summary>

On Claude Desktop, plugins receive `session.start` (which calls `$.ui.place` for the `Placed` Quick Dock) as soon as a session initializes. If you open a brand-new blank tab before a session has started, simply type **`/aurora`** (which runs `immediate: true` without sending a chat prompt!) or send your first message — the interactive Quick Dock immediately appears above your prompt for the rest of the session. You can also run **`/aurora pane`** anytime to pin Studio in a dedicated side panel.
</details>

<details>
<summary><strong>2. Why did <code>claude plugin update</code> say "already up to date" after a new release?</strong></summary>

Claude Code caches each marketplace repository locally. Always refresh the marketplace git index first before updating the plugin, then **fully quit and reopen Claude Desktop**:

```sh
claude plugin marketplace update claude-aurora-mod
claude plugin update aurora-studio@claude-aurora-mod
```
</details>

<details>
<summary><strong>3. Will updating or reinstalling wipe my custom Mods or custom Buddies?</strong></summary>

**Never.** Custom themes live in `~/.claude/aurora-themes/*.json` and standalone clickable Buddies live in `~/.claude/aurora-buddies/*.json` (plus automatic backups in `$.store`), completely outside `~/.claude/plugins/cache/`.
</details>

<details>
<summary><strong>4. How does Claude Aurora keep memory &amp; GPU usage low during multi-hour sessions?</strong></summary>

- Boots with **`glassBlur: 0px`** and **`speed: 'calm'`** by default (eliminating Chromium's full-viewport Gaussian blur scratch textures).
- Uses a zero-copy 64-bit FNV-1a scene fingerprint, a 4-entry LRU OKLab palette cache, read-only tool disk-probe skipping (~75% less mid-turn I/O), and `session.stop` cache teardown.
- Want **0% animation overhead**? Click **`[Eco]`** (`/aurora eco`). Want **0% plugin overhead** temporarily? Click **`[● ON]`** (`/aurora off`).
</details>

---

## Zero-Install Interactive Browser Preview ([`preview.html`](preview.html))

Open [`preview.html`](preview.html) locally in any browser to test the **v3.7.0 Quick Dock**, **Clean 3-Row Home (`Bg / Chat / Sidebar / Buddy` switches)**, **`◫ Mod Library`** (preloaded with `Doubao Prism` &amp; `DeepSeek Abyss`), **`🐾 Buddy Gallery`** (`Bongo Cat`, `★ Doubao`, `★ DeepSeek`), direct mouse-click **`10 / 100 / 200 / 500` milestone fireworks**, **PowerTools running glow**, and live **Chat-to-Mod** synthesis!

---

## Development &amp; Verification

```sh
claude plugin validate --strict --profile directory mods/aurora-studio
claude plugin validate --strict .
claude plugin test mods/aurora-studio
node mods/aurora-studio/tests/validate-theme.test.mjs
node scripts/build-preview.mjs
uvx --with playwright python3 scripts/record-showcase.py
```

---

## License

[MIT](LICENSE) — Community mod, not affiliated with Anthropic, Apple, Braun, ByteDance, DeepSeek, or Nintendo / The Pokémon Company.
