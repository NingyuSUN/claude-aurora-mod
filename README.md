<p align="center"><img src="docs/assets/hero-banner.svg" width="100%" alt="Claude Aurora Mod v3.7.2 — Official Sandbox Studio for Claude Desktop: 1-Click Quick Dock, 4 Independent Bg/Chat/Sidebar/Buddy Switches, 30fps GPU Click Buddies with 10/100/200/500 Milestones, Frameless Edge Glow, 0px Default Blur, 10 WCAG-AA Styles, and 59/59 Strict CI Checks" /></p>

<p align="center">
  <a href="https://github.com/NingyuSUN/claude-aurora-mod/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/NingyuSUN/claude-aurora-mod/ci.yml?branch=main&style=flat-square&label=CI&color=29E09E" alt="CI Status" /></a>
  <img src="https://img.shields.io/badge/Version-v3.7.2-6366f1?style=flat-square" alt="v3.7.2" />
  <img src="https://img.shields.io/badge/Claude%20Desktop-2.1.325%E2%80%932.1.335%2B-26BDFA?style=flat-square" alt="Claude Desktop 2.1.325–2.1.335+" />
  <img src="https://img.shields.io/badge/Platform-macOS%20%7C%20Windows%20%7C%20Linux-7561FA?style=flat-square" alt="Platform" />
  <img src="https://img.shields.io/badge/Memory-0px%20Blur%20Default-14b8a6?style=flat-square" alt="Low-Memory Default" />
  <img src="https://img.shields.io/badge/Tests-59%2F59%20Passing-10b981?style=flat-square" alt="59/59 Tests Passing" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-34d399?style=flat-square" alt="MIT License" /></a>
</p>

<p align="center"><strong>English</strong> | <a href="README_ZH.md">简体中文</a> · <a href="#30-second-install--update">30s Install</a> · <a href="#how-v372-works">Architecture</a> · <a href="#10-curated-styles--examples">10 Styles</a> · <a href="preview.html">Browser Studio</a></p>

Claude Aurora Mod (`aurora-studio` **v3.7.2**) brings frameless viewport-edge & active-task aurora glow (zero fake UI rectangles), a native 1-click Quick Dock with independent `Bg / Chat / Sidebar / Buddy` switches, clickable 30fps GPU Buddies (`10 / 100 / 200 / 500` milestone tiers), and 10 WCAG-AA palettes to Claude Desktop (`Code` tab). Built 100% on official Claude Code Function Hooks, `Backdrop`, and `Shader` APIs—zero Electron DOM patching, `0px`-blur low-VRAM defaults (`59/59` tests passing), and update-safe user folders outside `~/.claude/plugins/cache/`.

<p align="center"><a href="docs/v5/demo.mp4"><img src="docs/v5/demo.gif" alt="Claude Aurora Mod v3.7.2 Live Walkthrough — Quick Dock, Bg/Chat/Sidebar/Buddy Switches, Paginated Mod Library, Clickable Bongo Cat 10/100/200/500 Milestones, and Frameless Edge Glow" width="100%" /></a><br /><sub><strong>v3.7.2 Live Walkthrough</strong>: Quick Dock · Independent <code>Bg / Chat / Sidebar / Buddy</code> switches · Paginated <code>◫ Mod Library</code> · 30fps GPU Buddy <code>10/100/200/500</code> milestones · Frameless edge glow (<a href="docs/v5/demo.mp4">1280×820 HD MP4</a>)</sub></p>

## 30-Second Install & Update

Requires **Claude Code `2.1.325–2.1.335+`** inside the **Claude Desktop `Code` tab** (macOS, Windows, Linux). Quit and reopen Claude Desktop after installing or updating; custom `~/.claude/aurora-{themes,buddies}/` stay outside the plugin cache and survive every update.

```sh
# Fresh install (2 commands):
claude plugin marketplace add NingyuSUN/claude-aurora-mod
claude plugin install aurora-studio@claude-aurora-mod

# Update an existing installation to v3.7.2 (refresh marketplace git index first!):
claude plugin marketplace update claude-aurora-mod
claude plugin update aurora-studio@claude-aurora-mod

# Or try locally without installing:
git clone https://github.com/NingyuSUN/claude-aurora-mod.git && claude --plugin-dir ./claude-aurora-mod/mods/aurora-studio
```

```text
# Expected Placed Quick Dock above your prompt on reopen:
[✦ Aurora]  [◫ Mods]  [🐾 Buddies]  [✦ Create]  [● ON]  [✦ Bongo Cat · Tap 0]
```

- **Claude Desktop GUI**: `Settings → Plugins → Add → Add marketplace` → paste `https://github.com/NingyuSUN/claude-aurora-mod.git` → install **`aurora-studio`** → quit (`Cmd+Q` / tray `Quit`) and reopen.
- **Zero-Install Browser Studio ([`preview.html`](preview.html))**: Open locally in any browser to test the Quick Dock, 4 effect switches, `Doubao` / `DeepSeek` mods, clickable `10/100/200/500` Buddy fireworks, frameless edge glow, and Chat-to-Mod synthesis.

## How `v3.7.2` Works

| Subsystem | Module / API | Official Sandbox Guarantee |
| --- | --- | --- |
| **`Placed` Quick Dock & 4 Switches** | `hooks/register.tsx`, `hooks/config.ts` | Native 1-row `Placed` dock (`AbovePrompt` on CLI, `/aurora pane` side panel) + 3-row Home with independent **`Bg` / `Chat` / `Sidebar` / `Buddy`** switches and Master `● ON / ○ OFF` (`$.theme.clear()`, 0% idle overhead). |
| **30fps GPU Clickable Buddies** | `hooks/scene/buddy-tap-shader.ts` | Official `claude-code/shader` mouse-click pass with spring bounce, paw ripples, vector 7-segment LED counter, and 2.4s bursts + unlocks at **`10`** (`★T1`), **`100`** (`★T2`), **`200`** (`★T3` Crown), and **`500`** (`★T4` Supernova). |
| **Frameless Edge Glow & `$.ui.status`** | `hooks/scene/beams.ts`, `hooks/register.tsx` | Respects Claude Desktop's out-of-process VM (zero `connectCdp` DOM patching, zero fake hardcoded rectangles): frameless bottom-horizon aura + active-only left-edge aurora sweep (`#29E09E → #26BDFA → #7561FA → #DB70FA`, amber wait / crimson error) + native `$.theme.set` tokens & `$.ui.status(...)`. |
| **`.activate.json` & SVG Sandbox** | `hooks/svg-sandbox.js`, `validate-theme.mjs` | Conversational or visual `[✦ Create]` live hot-apply audited for WCAG-AA contrast (`0 problems`) and strict 12-tag / 35-attr `svgSandboxProblem` whitelist; saves to `~/.claude/aurora-{themes,buddies}/`. |
| **`0px`-Blur Low-Memory Engine** | `hooks/look.ts`, `hooks/make-colors.js` | Boots at `glassBlur: 0px` & `speed: 'calm'` with 64-bit FNV-1a scene fingerprinting, 4-entry LRU OKLab palette cache, ~75% fewer read-only mid-turn disk probes, and 1-click 0fps `[Eco]` mode. |

<details>
<summary><strong>Visual Studio Tour — 3-Row Home, Paginated Mod Library, Buddy Milestones, Create Mode &amp; Glow Zones</strong></summary>

<p align="center">
  <img src="docs/v5/studio-home.png" alt="3-Row Studio Home with Bg/Chat/Sidebar/Buddy switches" width="49%" />
  <img src="docs/v5/mod-library.png" alt="Paginated Mod Library with category filters" width="49%" /><br />
  <img src="docs/v5/buddy-milestones.gif" alt="Direct-click 30fps GPU Buddy 10/100/200/500 milestone unlocks" width="49%" />
  <img src="docs/v5/create-mode.png" alt="Visual Create Mode with live swatches and Surprise Mix" width="49%" /><br />
  <img src="docs/v4/chat-builder.gif" alt="Chat-to-Mod WCAG-AA audit and .activate.json hot-apply" width="76%" />
</p>

- **Glow Zones (`glowZone`)**: `composer-tasks` *(default: active dialog + running/waiting task cards)* · `composer` *(dialog only)* · `tasks` *(task cards only)* · `frame` *(window perimeter)* · `all` · `off` *(static palette)*.
- **Milestone Unlocks**: **`10`** Golden Spark (`★T1` gold rim) · **`100`** Neon Prism (`★T2` cyan-violet aura) · **`200`** Solar Crown (`★T3` floating crown) · **`500` / `1000+`** Celestial Supernova (`★T4` rainbow crown + twin comets).
</details>

## 10 Curated Styles & Examples

All 9 primary styles ship with `core: "none"` and `companion: "none"`, `0` WCAG-AA contrast issues, and full `prefers-reduced-motion` support (run `/aurora pokemon` anytime for the optional 10th **Pokémon Celestial** pack):

| | | |
| :---: | :---: | :---: |
| <img src="docs/v4/apple-glass.gif" alt="Apple Liquid Glass" width="100%" /><br />**◉ Apple Liquid Glass** *(Default)* | <img src="docs/v4/braun-industrial.gif" alt="Braun Industrial" width="100%" /><br />**▣ Braun Industrial** *(Rams / TE)* | <img src="docs/v4/pixel-craft.gif" alt="Retro Pixel Craft" width="100%" /><br />**▦ Retro Pixel Craft** *(8-Bit)* |
| <img src="docs/v4/swiss-bauhaus.gif" alt="Swiss Editorial Light" width="100%" /><br />**⊞ Swiss Editorial Light** *(Light)* | <img src="docs/v4/crt-phosphor.gif" alt="Phosphor Terminal" width="100%" /><br />**▸ Phosphor Terminal** *(CRT)* | <img src="docs/v4/obsidian-eclipse.gif" alt="Obsidian Eclipse" width="100%" /><br />**☾ Obsidian Eclipse** *(Luxury Dark)* |
| <img src="docs/v4/kyoto-paper.gif" alt="Kyoto Washi Light" width="100%" /><br />**❀ Kyoto Washi Light** *(Light)* | <img src="docs/v4/nordic-frost.gif" alt="Nordic Glacier Glass" width="100%" /><br />**❖ Nordic Glacier Glass** *(Arctic)* | <img src="docs/v4/linear-cyber.gif" alt="Linear Prism" width="100%" /><br />**◆ Linear Prism** *(Developer)* |

Install bundled custom themes ([`doubao-prism`](examples/doubao-prism.json), [`deepseek-abyss`](examples/deepseek-abyss.json), [`lucario-aura`](examples/lucario-aura.json)) and standalone 2-pose clickable Buddies ([`doubao`](examples/buddies/doubao.json), [`deepseek`](examples/buddies/deepseek.json)):

```sh
mkdir -p ~/.claude/aurora-themes ~/.claude/aurora-buddies && cp examples/*.json ~/.claude/aurora-themes/ && cp examples/buddies/*.json ~/.claude/aurora-buddies/
```

## CLI Reference, FAQ & Verification

<details>
<summary><strong>Complete <code>/aurora</code> Slash Command Reference (19 commands &amp; <code>/aurora set</code> keys)</strong></summary>

| Command | Description |
| --- | --- |
| `/aurora` | Toggle the **Aurora Studio Home** card above your prompt (`studio`, `ui`, `toggle`, `open`, `close`) |
| `/aurora on \| off` | **Master Power Switch** — `$.theme.clear()` with zero background overhead when OFF, or restore ON |
| `/aurora mods` | Open paginated **`◫ Mod Library`** (`All / Built-in / ★ My Mods / Dark / Light`; `themes`, `library`, `presets`) |
| `/aurora buddies` | Open **`🐾 Buddy Gallery`** for built-in or `~/.claude/aurora-buddies/` companions (`buddy`, `companions`, `pets`) |
| `/aurora settings` | Open **`⚙ Style & Motion`** layer controls (`style`, `motion`, `fx`) |
| `/aurora create [idea]` | Open visual **`✦ Create / Edit Mode`** above your prompt (`make`, `build`) |
| `/aurora pane` | Pin **Claude Aurora Studio** in a dedicated side panel via `$.ui.open` (`panel`, `sidebar`) |
| `/aurora tap [reset]` | Tap active **Buddy** (+1 bounce, LED counter & `10/100/200/500` milestone bursts) or `reset` to `0` (`pet`, `bongo`, `boop`) |
| `/aurora eco [on\|off]` | Toggle **0fps Static Eco Mode** (`speed: 'still'`, `glassBlur: 0px`; `off` enables frosted blur) |
| `/aurora <style>` | Instant preset switch (`apple`, `industrial`, `pixel`, `swiss`, `phosphor`, `obsidian`, `linear`, `kyoto`, `nordic`, `pokemon`, or custom ID) |
| `/aurora set <key> <val>` | Tune `enabled`, `zone`, `fx.{background,composer,sidebar,buddy}`, `beam`, `sky`, `companion`, `core`, `speed`, `blur`, `opacity`, `reactive`, or `#RRGGBB` |
| `/aurora save <id> [name]` | Persist current mix to `$.store` and `~/.claude/aurora-themes/<id>.json` |
| `/aurora delete <id>` | Delete a saved custom theme (`rm`, `remove`) |
| `/aurora delete-buddy <id>` | Delete a saved standalone custom Buddy (`rm-buddy`) |
| `/aurora reload` | Re-scan `~/.claude/aurora-{themes,buddies}/*.json` (automatic via `.activate.json` during Chat-to-Mod) |
| `/aurora test <state>` | Preview live reactive states: `working` · `tool` · `waiting` · `error` |
| `/aurora export` | Print a shareable one-line config JSON |
| `/aurora import <json>` | Import a config snippet or full custom theme JSON |
| `/aurora list` / `reset` | Print active setup, milestone tier & installed assets, or restore defaults |
</details>

<details>
<summary><strong>Troubleshooting &amp; FAQ (Blank-tab Dock, 2-Step Update, Update-Safe Folders, Low-Memory Mode)</strong></summary>

- **No Quick Dock on a brand-new blank tab?** `session.start` mounts the `Placed` dock once a session initializes; type **`/aurora`** (`immediate: true`, sends no prompt) or `/aurora pane` to mount it immediately.
- **`claude plugin update` says "already up to date"?** Run `claude plugin marketplace update claude-aurora-mod` first to refresh the cached git index, then `claude plugin update aurora-studio@claude-aurora-mod`, and fully restart Claude Desktop.
- **Will updates wipe custom Mods or Buddies?** Never—`~/.claude/aurora-themes/` and `~/.claude/aurora-buddies/` (+ `$.store` backups) sit outside `~/.claude/plugins/cache/`.
- **Lowest possible RAM/GPU?** Default is already `glassBlur: 0px` + `calm`; click **`[Eco]`** (`/aurora eco`) for 0fps static mode or **`[● ON]`** (`/aurora off`) for 0% plugin overhead.
</details>

| Resource | Entry Point |
| --- | --- |
| **Interactive Preview & Plugin Docs** | [`preview.html`](preview.html) · [`mods/aurora-studio/README.md`](mods/aurora-studio/README.md) · [`examples/`](examples/) |
| **Strict Local Verification** | `npm run typecheck && npm test && npm run check:preview && claude plugin validate --strict . && claude plugin test mods/aurora-studio` |

## Scope & License

Released under the [MIT License](LICENSE). Independent community plugin built on official Claude Code APIs; not affiliated with Anthropic, Apple, Braun, ByteDance, DeepSeek, or Nintendo / The Pokémon Company.
