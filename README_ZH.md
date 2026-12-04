<p align="center"><img src="docs/assets/hero-banner.svg" width="100%" alt="Claude Aurora Mod v3.7.2 — Claude Desktop 官方沙箱视觉工作台：常驻一键快捷栏、Bg/Chat/Sidebar/Buddy 四大独立特效开关、30fps GPU 鼠标直点伙伴 10/100/200/500 里程碑庆典、无边框视口边缘极光流光、0px 默认低内存模式、10 套 WCAG-AA 精选风格与 59/59 严格校验" /></p>

<p align="center">
  <a href="https://github.com/NingyuSUN/claude-aurora-mod/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/NingyuSUN/claude-aurora-mod/ci.yml?branch=main&style=flat-square&label=CI&color=29E09E" alt="CI Status" /></a>
  <img src="https://img.shields.io/badge/Version-v3.7.2-6366f1?style=flat-square" alt="v3.7.2" />
  <img src="https://img.shields.io/badge/Claude%20Desktop-2.1.325%E2%80%932.1.335%2B-26BDFA?style=flat-square" alt="Claude Desktop 2.1.325–2.1.335+" />
  <img src="https://img.shields.io/badge/Platform-macOS%20%7C%20Windows%20%7C%20Linux-7561FA?style=flat-square" alt="Platform" />
  <img src="https://img.shields.io/badge/Memory-默认0px低内存-14b8a6?style=flat-square" alt="默认低内存模式" />
  <img src="https://img.shields.io/badge/Tests-59%2F59%20Passing-10b981?style=flat-square" alt="59/59 Tests Passing" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-34d399?style=flat-square" alt="MIT License" /></a>
</p>

<p align="center"><a href="README.md">English</a> | <strong>简体中文</strong> · <a href="#30-秒快速安装与升级">30秒安装</a> · <a href="#v372-架构与核心机制">架构机制</a> · <a href="#10-套精选风格与示例库">10套风格</a> · <a href="preview.html">浏览器预览台</a></p>

Claude Aurora Mod（`aurora-studio` **v3.7.2**）为 Claude Desktop（`Code` 标签页）带来无边框视口边缘与活跃任务极光流光（零硬编码假矩形框）、原生一键快捷栏与 `Bg / Chat / Sidebar / Buddy` 四大独立开关、30fps GPU 鼠标直点伙伴（`10 / 100 / 200 / 500` 四阶庆典解锁）以及 10 套 WCAG-AA 暗亮色主题。100% 基于官方 Claude Code Function Hooks、`Backdrop` 与 `Shader` API 构建——零客户端 DOM 篡改、默认 `0px` 高斯模糊低显存模式（`59/59` 测试全通过），自定义资产独立存放于 `~/.claude/plugins/cache/` 之外永久免覆盖。

<p align="center"><a href="docs/v5/demo.mp4"><img src="docs/v5/demo.gif" alt="Claude Aurora Mod v3.7.2 实机演示 — 原生常驻快捷栏、Bg/Chat/Sidebar/Buddy 独立开关、分页 Mod 库、Bongo Cat 10/100/200/500 里程碑烟花与无边框边缘流光" width="100%" /></a><br /><sub><strong>v3.7.2 实机演示</strong>：原生快捷栏 · <code>Bg / Chat / Sidebar / Buddy</code> 独立开关 · 分页 <code>◫ Mod Library</code> · 30fps GPU 伙伴 <code>10/100/200/500</code> 里程碑 · 无边框边缘流光（<a href="docs/v5/demo.mp4">1280×820 高清 MP4</a>）</sub></p>

## 30 秒快速安装与升级

需要 **Claude Code `2.1.325–2.1.335+`**（Claude Desktop 客户端内 **Code** 标签页，支持 macOS / Windows / Linux）。安装或升级后请彻底退出并重开 Claude Desktop；自制 `~/.claude/aurora-{themes,buddies}/` 位于缓存目录外，升级 100% 无损保留。

```sh
# 首次安装（两条命令）：
claude plugin marketplace add NingyuSUN/claude-aurora-mod
claude plugin install aurora-studio@claude-aurora-mod

# 老版本升级到 v3.7.2（务必先刷新 marketplace 索引缓存，再执行 update！）：
claude plugin marketplace update claude-aurora-mod
claude plugin update aurora-studio@claude-aurora-mod

# 或克隆仓库免安装直接体验：
git clone https://github.com/NingyuSUN/claude-aurora-mod.git && claude --plugin-dir ./claude-aurora-mod/mods/aurora-studio
```

```text
# 重启客户端后输入框上方即刻挂载原生 Placed 快捷栏：
[✦ Aurora]  [◫ Mods]  [🐾 Buddies]  [✦ Create]  [● ON]  [✦ Bongo Cat · Tap 0]
```

- **Claude Desktop 图形界面安装**：打开 `Settings → Plugins → Add → Add marketplace` → 粘贴 `https://github.com/NingyuSUN/claude-aurora-mod.git` → 安装 **`aurora-studio`** → 彻底退出（macOS `Cmd+Q` / 托盘 `Quit`）并重开客户端。
- **零安装浏览器预览台（[`preview.html`](preview.html)）**：本地用浏览器直接打开，免安装交互体验快捷栏、四大独立开关、豆包 / DeepSeek 主题、鼠标直点 `10/100/200/500` 伙伴庆典烟花、无边框边缘流光与 Chat-to-Mod 实时合成。

## `v3.7.2` 架构与核心机制

| 核心子系统 | 源码模块 / 官方 API | 官方沙箱工程保障 |
| --- | --- | --- |
| **`Placed` 快捷栏与四大开关** | `hooks/register.tsx`, `hooks/config.ts` | 原生单行 `Placed` 快捷栏（CLI 适配 `AbovePrompt`，`/aurora pane` 独立侧栏）+ 三行主页 **`Bg` / `Chat` / `Sidebar` / `Buddy`** 独立开关与 `● ON / ○ OFF` 总控（关闭时 `$.theme.clear()` 零后台开销）。 |
| **30fps GPU 鼠标直点伙伴** | `hooks/scene/buddy-tap-shader.ts` | 官方 `claude-code/shader` 实时检测右下角点击，触发弹性跳动、拍桌波纹、纯矢量 7 段数码管计数，并在 **`10`**（`★T1`）、**`100`**（`★T2`）、**`200`**（`★T3` 皇冠）与 **`500`**（`★T4` 超新星）绽放 2.4s 庆典并永久解锁外观。 |
| **无边框边缘流光与 `$.ui.status`** | `hooks/scene/beams.ts`, `hooks/register.tsx` | 严守 Claude Desktop 进程外沙箱边界（零 `connectCdp` DOM 注入、零硬编码假矩形框）：仅在活跃任务时亮起底部地平线氛围光与左侧视口边缘极光（`#29E09E → #26BDFA → #7561FA → #DB70FA`，琥珀待批 / 绯红报错），配合原生 `$.theme.set` 与 `$.ui.status(...)`。 |
| **`.activate.json` 与 SVG 白名单** | `hooks/svg-sandbox.js`, `validate-theme.mjs` | 对话一句话或可视化 `[✦ Create]` 造 Mod/Buddy，自动执行 WCAG-AA 对比度（`0 problems`）与 12 标签 / 35 属性 `svgSandboxProblem` 白名单校验，热生效写入 `~/.claude/aurora-{themes,buddies}/`。 |
| **`0px` 模糊低内存渲染引擎** | `hooks/look.ts`, `hooks/make-colors.js` | 默认 `glassBlur: 0px` 与 `speed: 'calm'`，内置 64-bit FNV-1a 场景指纹、4 项 LRU OKLab 调色板缓存、只读工具跳过约 75% 磁盘探测，并支持一键 0fps `[Eco]` 静态省电模式。 |

<details>
<summary><strong>展开图文导览 — 三行极简主页、分页 Mod 库、伙伴四阶里程碑、可视化创作与发光区域</strong></summary>

<p align="center">
  <img src="docs/v5/studio-home.png" alt="三行主页与四大独立特效开关" width="49%" />
  <img src="docs/v5/mod-library.png" alt="支持五维分类筛选与翻页的 Mod Library" width="49%" /><br />
  <img src="docs/v5/buddy-milestones.gif" alt="30fps GPU 伙伴鼠标直点与 10/100/200/500 四阶庆典" width="49%" />
  <img src="docs/v5/create-mode.png" alt="可视化 Create 模式与实时色板" width="49%" /><br />
  <img src="docs/v4/chat-builder.gif" alt="对话生成主题并通过 .activate.json 秒级热启用" width="76%" />
</p>

- **发光区域（`glowZone`）**：`composer-tasks` *(默认：活跃对话框 + 运行/待批任务卡片)* · `composer` *(仅对话框)* · `tasks` *(仅任务卡片)* · `frame` *(窗口外框)* · `all` · `off` *(纯净静态配色)*。
- **四阶永久解锁**：**`10`** 流金星火（`★T1` 金边胶囊）· **`100`** 霓虹棱镜（`★T2` 青紫光环）· **`200`** 曜金皇冠（`★T3` 悬浮纯金皇冠）· **`500` / `1000+`** 天穹超新星（`★T4` 彩虹皇冠 + 双子环绕彗星）。
</details>

## 10 套精选风格与示例库

9 套主力风格默认 `core: "none"`、`companion: "none"`，全部通过 WCAG-AA 对比度 `0 problems` 校验并适配 `prefers-reduced-motion`（可随时输入 `/aurora pokemon` 开启第 10 套 **Pokémon Celestial** 拓展包）：

| | | |
| :---: | :---: | :---: |
| <img src="docs/v4/apple-glass.gif" alt="Apple Liquid Glass" width="100%" /><br />**◉ Apple Liquid Glass** *(默认液态玻璃)* | <img src="docs/v4/braun-industrial.gif" alt="Braun Industrial" width="100%" /><br />**▣ Braun Industrial** *(博朗工业硬件)* | <img src="docs/v4/pixel-craft.gif" alt="Retro Pixel Craft" width="100%" /><br />**▦ Retro Pixel Craft** *(8-Bit 像素)* |
| <img src="docs/v4/swiss-bauhaus.gif" alt="Swiss Editorial Light" width="100%" /><br />**⊞ Swiss Editorial Light** *(瑞士亮色)* | <img src="docs/v4/crt-phosphor.gif" alt="Phosphor Terminal" width="100%" /><br />**▸ Phosphor Terminal** *(示波器终端)* | <img src="docs/v4/obsidian-eclipse.gif" alt="Obsidian Eclipse" width="100%" /><br />**☾ Obsidian Eclipse** *(静奢黑金日蚀)* |
| <img src="docs/v4/kyoto-paper.gif" alt="Kyoto Washi Light" width="100%" /><br />**❀ Kyoto Washi Light** *(京都和纸亮色)* | <img src="docs/v4/nordic-frost.gif" alt="Nordic Glacier Glass" width="100%" /><br />**❖ Nordic Glacier Glass** *(北欧冰川)* | <img src="docs/v4/linear-cyber.gif" alt="Linear Prism" width="100%" /><br />**◆ Linear Prism** *(开发者棱镜)* |

一键复制仓库自带自定义主题（[`doubao-prism`](examples/doubao-prism.json)、[`deepseek-abyss`](examples/deepseek-abyss.json)、[`lucario-aura`](examples/lucario-aura.json)）与独立双姿态可点击伙伴（[`doubao`](examples/buddies/doubao.json)、[`deepseek`](examples/buddies/deepseek.json)）：

```sh
mkdir -p ~/.claude/aurora-themes ~/.claude/aurora-buddies && cp examples/*.json ~/.claude/aurora-themes/ && cp examples/buddies/*.json ~/.claude/aurora-buddies/
```

## 命令速查、常见问题与校验

<details>
<summary><strong>展开完整 <code>/aurora</code> 斜杠命令全表（19 条命令与 <code>/aurora set</code> 键值）</strong></summary>

| 命令 | 功能说明 |
| --- | --- |
| `/aurora` | 展开 / 收起输入框上方的 **Aurora Studio 主面板**（`studio`, `ui`, `toggle`, `open`, `close`） |
| `/aurora on \| off` | **全局总开关** — 关闭时调用 `$.theme.clear()` 实现零后台开销，或随时恢复开启 |
| `/aurora mods` | 打开分页 **`◫ Mod Library`**（支持 `All / Built-in / ★ My Mods / Dark / Light` 筛选；`themes`, `library`, `presets`） |
| `/aurora buddies` | 打开 **`🐾 Buddy Gallery` 伙伴画廊**选用内置或 `~/.claude/aurora-buddies/` 伙伴（`buddy`, `companions`, `pets`） |
| `/aurora settings` | 打开 **`⚙ Style & Motion`** 图层与动效细调面板（`style`, `motion`, `fx`） |
| `/aurora create [想法]` | 打开可视化 **`✦ Create / Edit` 创作面板**（`make`, `build`） |
| `/aurora pane` | 通过 `$.ui.open` 在独立侧边面板固定打开工作台（`panel`, `sidebar`） |
| `/aurora tap [reset]` | 拍打当前 **Buddy**（+1 弹跳、数码管计数及 `10/100/200/500` 里程碑庆典），传 `reset` 清零（`pet`, `bongo`, `boop`） |
| `/aurora eco [on\|off]` | 切换 **0fps 静态省电模式**（`speed: 'still'`, `glassBlur: 0px`；传 `off` 开启毛玻璃） |
| `/aurora <风格>` | 秒切任意风格（`apple`, `industrial`, `pixel`, `swiss`, `phosphor`, `obsidian`, `linear`, `kyoto`, `nordic`, `pokemon` 或自定义 ID） |
| `/aurora set <项> <值>` | 微调 `enabled`, `zone`, `fx.{background,composer,sidebar,buddy}`, `beam`, `sky`, `companion`, `core`, `speed`, `blur`, `opacity`, `reactive` 或 `#RRGGBB` |
| `/aurora save <id> [名称]` | 保存当前混搭到 `$.store` 并导出至 `~/.claude/aurora-themes/<id>.json` |
| `/aurora delete <id>` | 删除已保存的自定义主题（`rm`, `remove`） |
| `/aurora delete-buddy <id>` | 删除已保存的独立自定义伙伴（`rm-buddy`） |
| `/aurora reload` | 重新扫描 `~/.claude/aurora-{themes,buddies}/*.json`（对话生成时由 `.activate.json` 自动触发） |
| `/aurora test <状态>` | 预览实时联动状态：`working` · `tool` · `waiting` · `error` |
| `/aurora export` | 导出单行 JSON 分享配置 |
| `/aurora import <json>` | 导入配置片段或完整自定义主题 JSON |
| `/aurora list` / `reset` | 查看当前生效配置、里程碑阶位与已安装清单，或一键恢复默认设置 |
</details>

<details>
<summary><strong>展开常见问题排查（空白标签页快捷栏、两步升级缓存、资产免丢失保障、低内存调优）</strong></summary>

- **新建空白标签页未发消息时没看到快捷栏？** `session.start` 会在会话初始化时挂载 `Placed` 快捷栏；直接输入 **`/aurora`**（`immediate: true`，不消耗对话）或 `/aurora pane` 即可立即唤出。
- **`claude plugin update` 提示已是最新？** 请先执行 `claude plugin marketplace update claude-aurora-mod` 刷新本地 Git 索引，再执行 `claude plugin update aurora-studio@claude-aurora-mod`，最后彻底退出并重开 Claude Desktop。
- **升级或重装会删掉自制主题和 Buddy 吗？** 绝不会——`~/.claude/aurora-themes/` 与 `~/.claude/aurora-buddies/`（含 `$.store` 镜像备份）完全独立于 `~/.claude/plugins/cache/` 之外。
- **如何进一步降低内存与 GPU 占用？** 开箱默认已是 `glassBlur: 0px` + `calm`；点 **`[Eco]`**（`/aurora eco`）进入 0fps 静态省电，或点 **`[● ON]`**（`/aurora off`）实现 0% 插件开销。
</details>

| 资源 | 入口 |
| --- | --- |
| **浏览器预览台与插件文档** | [`preview.html`](preview.html) · [`mods/aurora-studio/README.md`](mods/aurora-studio/README.md) · [`examples/`](examples/) |
| **本地严格校验套件** | `npm run typecheck && npm test && npm run check:preview && claude plugin validate --strict . && claude plugin test mods/aurora-studio` |

## 适用范围与开源协议

基于 [MIT License](LICENSE) 开源。独立社区插件，100% 构建于 Claude Code 官方公开 API；与 Anthropic、Apple、Braun、ByteDance、DeepSeek 或 Nintendo / The Pokémon Company 无官方隶属关系。
