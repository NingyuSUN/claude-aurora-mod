<div align="center">
  <img src="mods/aurora-studio/.claude-plugin/icon.png" width="84" height="84" alt="Claude Aurora Mod Icon" />
  <h1>Claude Aurora Mod</h1>
  <p><strong>局部对话框 &amp; 运行任务流光 · 对话即造专属 Mod · 10 套高审美主题工作台（Claude Desktop 专用）</strong></p>
  <p>默认只照亮<strong>输入框对话框</strong>与<strong>运行中 / 等待审批任务</strong>，空闲会话保持克制安静 · <strong>在 Claude Code 对话中一句话生成并自动启用专属 Mod（免手动重载）</strong> · <strong>10 套 WCAG-AA 零告警精选风格</strong>（Apple 液态玻璃 · 博朗工业风 · 复古像素 · 瑞士国际主义亮色 · 荧光示波器终端 · 黑金月蚀 · 京都和纸亮色 · 北欧冰川玻璃 · Linear 棱镜 · 可选拓展包）</p>
  <p>
    <a href="README.md">English</a> | <strong>简体中文</strong>
  </p>
  <p>
    <img src="https://img.shields.io/badge/Claude%20Desktop-2.1.325%E2%80%932.1.335%2B-60a5fa?style=flat-square" alt="Claude Desktop 2.1.325–2.1.335+" />
    <img src="https://img.shields.io/badge/Platform-macOS%20%7C%20Windows%20%7C%20Linux-818cf8?style=flat-square" alt="Platform" />
    <img src="https://img.shields.io/badge/Styles-10%20WCAG--AA%20Presets-38bdf8?style=flat-square" alt="10 Presets" />
    <img src="https://img.shields.io/badge/Tests-48%2F48%20Passing-10b981?style=flat-square" alt="Tests" />
    <img src="https://img.shields.io/badge/License-MIT-34d399?style=flat-square" alt="MIT License" />
  </p>
</div>

<p align="center">
  <a href="docs/v4/demo.mp4">
    <img src="docs/v4/demo.gif" alt="Claude Aurora Mod v3.0 — 10 套设计风格切换、对话框与运行任务局部光影、以及对话实时生成自定义 Mod 演示" width="100%" />
  </a>
  <br />
  <sub>实时切换 Apple 液态玻璃、博朗工业风、复古像素、瑞士编辑部亮色、荧光示波器、黑金月蚀与京都和纸亮色，演示局部光影区域切换与对话即造 Mod 自动生效（点击查看 <a href="docs/v4/demo.mp4">1120p 高清 MP4</a>）</sub>
</p>

---

## 1. 可选局部光影区域 — 一眼看清哪些任务在跑、哪些已完成

不同于把整个窗口糊满流光、干扰代码阅读的传统皮肤，**Claude Aurora Mod** 采用与 `agy-powertools` 一致的高信噪比设计：**只照亮你选定的关键交互区域**，让你一眼区分正在执行的任务、等待审批的节点以及已经安静结束的空闲会话。

<p align="center">
  <img src="docs/v4/glow-zones.gif" alt="局部光影区域切换演示：对话框+任务、仅对话框、仅运行任务、全局外框、等待审批琥珀光、报错绯红警示与静默关闭" width="92%" />
</p>

| 光影区域 (`glowZone`) | 发光位置 | 适用场景 |
| --- | --- | --- |
| **`composer-tasks`** *(默认)* | **底部输入框对话框** + **运行中 / 等待审批任务条** | 日常主力：焦点清晰、其余区域保持克制高级 |
| **`composer`** | 仅照亮**对话框边框** | 专注对话与代码阅读，零多余干扰 |
| **`tasks`** | 仅照亮**运行中 / 等待审批任务**指示器 | 并行跑多个后台子任务时，一眼扫清进度 |
| **`frame`** | 极细窗口外框微光 | 轻量氛围状态提示 |
| **`all`** | 对话框 + 运行任务 + 外框流光全开 | 多屏 / 展示模式 |
| **`off`** | 关闭动态流光（保留纯静态配色与磨砂玻璃） | 极致专注 / 省电模式 |

- **实时多任务与子 Agent 追踪 (`agent.spawn`)**：自动在输入框上方渲染实时状态条，清晰区分 **● RUNNING（运行中主题流光）**、**◐ WAITING（等待审批琥珀双环脉动）**、**✕ ERROR（报错绯红警示）** 与安静无光的 **IDLE / DONE** 线程。

---

## 2. 在 Claude Code 对话中一句话生成并自动启用专属 Mod（零手动重载）

直接在 Claude Desktop / Claude Code 对话里用中文或英文说出你想要的外观或微调需求 —— **无需手写 JSON、无需手动敲 `/aurora reload`、更无需重启客户端，当前会话直接热生效**：

<p align="center">
  <img src="docs/v4/chat-builder.gif" alt="在 Claude Code 对话中一句话生成自定义主题、自动通过 WCAG AA 校验并通过 .activate.json 即刻热启用" width="92%" />
</p>

- **自然语言一句话定制完整主题**：
  > *"帮我做一个赛博雨夜青紫双色呼吸光 mod，只照亮对话框和运行中的任务，现在直接启用。"*
  > *"做一个温暖钛白瑞士网格亮色主题，信号橙单轨对话框流光，立即应用。"*
- **会话内随口微调当前效果（`configPatch` 免建新文件）**：
  > *"只让运行中的任务发光，动画速度调慢到 calm。"*
- **自动热启用底层机制（`.activate.json` 桥接）**：
  1. 内置 **`create-aurora-theme`** 技能自动识别任何语言的外观定制请求，设计明/暗色盘、局部发光区域 `glowZone`、流光几何与可选安全矢量 `customSvg`。
  2. 写入激活信号前，自动调用零依赖校验器 **`scripts/validate-theme.mjs`**（复用 `make-colors.js` 与 Desktop SVG 沙箱规则），确保 **WCAG AA 对比度 0 告警**且 SVG 100% 安全合规。
  3. 写入 `~/.claude/aurora-themes/<id>.json` 并原子更新 `~/.claude/aurora-themes/.activate.json`（携带毫秒时间戳 `ts`）。
  4. 插件在 `tool.call`、`turn.complete` 与 `session.start` 自动检测时间戳水位线，免手动操作即刻刷新主题、持久化到 `$.store` 并弹出确认提示（`Applied custom mod: <名称>`）。

---

## 3. 10 套大师级精选设计风格（极简玻璃 / 工业硬件 / 瑞士亮色 / 示波器 / 像素）

100% 基于 **Claude Code 官方 Function Hooks &amp; `Backdrop` API** 打造（零 `<script>`、纯 CSS 硬件加速、全部 10 套预设通过 WCAG AA 对比度 0 问题校验、完整支持 `prefers-reduced-motion`）：

| | | |
| :---: | :---: | :---: |
| <img src="docs/v4/apple-glass.gif" alt="Apple Liquid Glass" width="100%" /><br />**◉ Apple Liquid Glass**（默认 · 苹果液态玻璃）<br /><sub>深空钛灰毛玻璃 · Siri 棱镜流体边框光</sub> | <img src="docs/v4/braun-industrial.gif" alt="Braun Industrial" width="100%" /><br />**▣ Braun Industrial**（博朗 / TE 工业硬件风）<br /><sub>哑光炭黑金属 · 游标工程刻度 · 安全橙步进 LED</sub> | <img src="docs/v4/pixel-craft.gif" alt="Retro Pixel Craft" width="100%" /><br />**▦ Retro Pixel Craft**（复古 8-Bit 像素风）<br /><sub>锐利像素天际线 · 翡翠像素块步进跑马光</sub> |
| <img src="docs/v4/swiss-bauhaus.gif" alt="Swiss Editorial Light" width="100%" /><br />**⊞ Swiss Editorial Light**（瑞士国际主义亮色）<br /><sub>温润典藏网格纸 · 极细排版标尺 · 朱红精准信号</sub> | <img src="docs/v4/crt-phosphor.gif" alt="Phosphor Terminal" width="100%" /><br />**▸ Phosphor Terminal**（复古荧光示波器终端）<br /><sub>精密示波器刻度网格 · 琥珀/翠绿荧光扫描轨迹</sub> | <img src="docs/v4/obsidian-eclipse.gif" alt="Obsidian Eclipse" width="100%" /><br />**☾ Obsidian Eclipse**（静奢黑金日蚀）<br /><sub>香槟鎏金日蚀弧光 · 克制高级暗色丝绒质感</sub> |
| <img src="docs/v4/kyoto-paper.gif" alt="Kyoto Washi Light" width="100%" /><br />**❀ Kyoto Washi Light**（京都和纸亮色）<br /><sub>日光白瓷和纸 · 水墨晕染樱粉丝绸微光</sub> | <img src="docs/v4/nordic-frost.gif" alt="Nordic Glacier Glass" width="100%" /><br />**❖ Nordic Glacier Glass**（北欧冰川毛玻璃）<br /><sub>极地灰蓝雾面玻璃 · 冰晶折射极静流光</sub> | <img src="docs/v4/linear-cyber.gif" alt="Linear Prism" width="100%" /><br />**◆ Linear Prism**（Linear 极客棱镜）<br /><sub>紫靛精密等轴网格 · 锐利双轨开发者流光</sub> |

> **可选第 10 套拓展包（`pokemon-volt`）**：上方全部 9 套主力设计风格默认 `core: "none"`、`companion: "none"`（完全不含任何动漫元素）。喜欢彩蛋挂件的用户可通过 `/aurora pokemon` 按需开启第 10 套可选包 **Pokémon Celestial**。

---

## 为什么选择 Claude Aurora Mod？

| 维度 | 传统整包主题皮肤 | **Claude Aurora Mod (`aurora-studio` v3.0)** |
| --- | --- | --- |
| **光影信噪比** | 整窗静态换皮或全屏泛光，无法区分任务状态 | **6 档局部光影区域（`composer-tasks` / `composer` / `tasks` / `frame` / `all` / `off`）** + 实时 **运行中 / 待审批 / 报错 / 空闲** 子任务状态条 |
| **对话即造 Mod** | 需手改配置文件并手动重载或重启 | **一句话自然语言定制 + `.activate.json` 会话内自动热启用** + `validate-theme.mjs` 自动对比度与安全校验 |
| **设计审美跨度** | 单一画风或简单改色 | **10 套跨流派精调预设**：苹果液态玻璃、博朗工业、瑞士排版亮色、荧光示波器、复古像素、北欧冰川、京都和纸等 |
| **官方架构 &amp; 跨平台** | 依赖非官方注入，升级易失效且常不支持 Linux | **100% 官方 Function Hooks &amp; `Backdrop` API**，原生支持 **macOS / Windows / Linux**，通过 `--strict --profile directory` 0 告警校验 |
| **模块化混搭自由度** | 整包绑定切换 | **8 维独立自由混搭**：10 套预设 × 6 种光影区域 × 11 种流光引擎 × 10 种背景氛围 × 磨砂模糊/透明度 × 动画速度 × Hex 改色 + 安全过滤 `customSvg` |

---

## 一键安装到 Claude Desktop

> 环境要求：Claude Code `2.1.325+`（Claude Desktop 的 **Code** 标签页）。

### 方式一：Claude Desktop 图形界面安装（最简单）

1. 打开 **Claude Desktop** → **Settings → Plugins**
2. 点击 **Add → Add marketplace**
3. 输入仓库地址：`https://github.com/NingyuSUN/claude-aurora-mod.git`
4. 安装 **`aurora-studio`**（**Claude Aurora Mod**），重启 Claude Desktop，在 Code 标签页发一条消息即刻生效！

### 方式二：命令行一键安装

```sh
claude plugin marketplace add NingyuSUN/claude-aurora-mod
claude plugin install aurora-studio@claude-aurora-mod
```

### 方式三：克隆后免安装直接体验

```sh
git clone https://github.com/NingyuSUN/claude-aurora-mod.git
claude --plugin-dir ./claude-aurora-mod/mods/aurora-studio
```

---

## `/aurora` 会话内工作台与命令大全

所有修改通过 `$.store` 自动持久化，重启客户端不丢失：

| 命令 | 作用 |
| --- | --- |
| `/aurora` | 展开 / 收起完整工作台（输入框上方已常驻 **`[✦ Aurora]`** · **`[✦ Create]`** · **`[● ON]`** 单行快捷栏，免打命令一键点击！） |
| `/aurora on \| off` | 全局总开关 — 一键彻底关闭 Mod（恢复原生外观、清空缓存零开销）或随时重新开启 |
| `/aurora create [想法]` | 直接打开输入框上方的 **Create / Edit 可视化创作模式**（选基底、点色板改色、一键保存，并支持聊天一句话定制风格与 **`customBuddy`** 双姿态矢量伙伴） |
| `/aurora tap [reset]` | 拍打当前 **Buddy**（类 Steam **Bongo Cat** 弹跳拍桌、波纹 `+1` 与持久化 LED 计数；支持 `bongocat` / `gengar` / `pikachu` / `umbreon` / `eevee` 及自定义矢量伙伴；别名 `bongo` / `pet`） |
| `/aurora eco [on\|off]` | 切换 **0fps 静态省电模式**（默认已采用 `0px` 模糊低内存模式；`/aurora eco off` 可手动开启毛玻璃） |
| `/aurora <风格>` | 秒切风格（支持简写：`apple` / `industrial` / `braun` / `pixel` / `swiss` / `phosphor` / `crt` / `obsidian` / `linear` / `kyoto` / `light` / `nordic` / `pokemon` 或自定义 ID） |
| `/aurora set zone <区域>` | 指定局部发光区域：`composer-tasks` · `composer` · `tasks` · `frame` · `all` · `off` |
| `/aurora set <项> <值>` | 单独微调任意图层，不覆盖其他配置 |
| `/aurora save <id> [名称]` | 保存当前混搭到插件 Store 并写入 `~/.claude/aurora-themes/<id>.json` |
| `/aurora delete <id>` | 删除已保存的自定义主题（别名 `rm` / `remove`） |
| `/aurora reload` | 手动重扫 `~/.claude/aurora-themes/*.json`（通过对话生成时由 `.activate.json` 自动触发，无需手动执行） |
| `/aurora test <状态>` | 实时预览四态光影：`working` / `tool` / `waiting` / `error` |
| `/aurora export` | 导出单行分享口令 `/aurora import ...` |
| `/aurora import <json>` | 一键导入配置 JSON 或完整自定义主题 JSON（如 [`examples/doubao-prism.json`](examples/doubao-prism.json)、[`examples/deepseek-abyss.json`](examples/deepseek-abyss.json)、[`examples/lucario-aura.json`](examples/lucario-aura.json)） |
| `/aurora list` / `/aurora reset` | 查看当前配置与主题清单 / 一键恢复默认 Apple Liquid Glass |

<details>
<summary><strong>展开查看 <code>/aurora set</code> 支持的全部自由度参数</strong></summary>

- **`zone`** *(别名 `glow` / `glowZone` / `target`)*：`composer-tasks` | `composer` | `tasks` | `frame` | `all` | `off`
- **`beam`**：`liquid` | `industrial` | `pixel` | `swiss` | `phosphor` | `frost` | `cyber` | `aurora` | `pulse` | `minimal` | `off`
- **`sky`** *(背景氛围)*：`apple` | `industrial` | `pixel` | `swiss` | `phosphor` | `nordic` | `calm` | `cybergrid` | `aurora` | `starfall`
- **`core`** *(可选拓展包)*：`none` | `pokeball` | `masterball` | `greatball` | `ultraball`
- **`companion`** *(可选拓展包)*：`none` | `pikachu` | `umbreon` | `gengar` | `eevee`
- **`speed`**：`calm` | `normal` | `hyper` | `still`（静止省电）
- **`blur`**：`0`–`32`（磨砂模糊像素）
- **`opacity`**：`0.20`–`0.88` 或 `20%`–`88%`（毛玻璃透明度）
- **`reactive`**：`on` | `off`（开关状态联动动画）
- **自定义 Hex 配色**：`accent` / `beamPrimary` / `beamSecondary` / `waitingColor` / `surface` / `tint`（传 `#RRGGBB` 或 `clear` 清除）

</details>

---

## 零安装浏览器可视化工作台（[`preview.html`](preview.html)）

下载仓库后直接用浏览器打开根目录的 [`preview.html`](preview.html)，即可零安装体验全部 **10 套精选风格**、实时切换 **6 档 Glow Target**、点击 **Chat to Mod** 观看 `make-colors.js` 对比度实时审计与 `.activate.json` 自动合成演示，并支持一键复制 `/aurora import ...` 或导出 `.json` 主题文件。

---

## 本地开发、测试与录制演示素材

```sh
claude plugin test mods/aurora-studio
node mods/aurora-studio/tests/validate-theme.test.mjs
claude plugin validate --strict --profile directory mods/aurora-studio
claude plugin validate --strict .
node scripts/build-preview.mjs
uvx --with playwright python3 scripts/record-showcase.py
```

---

## License

[MIT](LICENSE) — 社区开源 Mod，与 Anthropic、Apple、Braun 或 Nintendo / The Pokémon Company 无官方隶属关系。
