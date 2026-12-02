<div align="center">
  <img src="mods/pokemon-aurora/.claude-plugin/icon.png" width="84" height="84" alt="Claude Aurora Mod Icon" />
  <h1>Claude Aurora Mod</h1>
  <p><strong>给 Claude Desktop 打造的局部对话框 &amp; 运行任务流光 + 多风格主题 Mod</strong></p>
  <p>仿 Agy-Powertools 可选局部光影（默认只照亮<strong>输入框对话框</strong>与<strong>运行中 / 等待审批任务</strong>，空闲会话保持安静）· <strong>7 套高辨识度风格</strong>（Apple 液态玻璃 · 博朗工业风 · 复古像素风 · 黑金月蚀 · Linear 赛博 · 京都和纸亮色 · 可选宝可梦动漫包）· 实时子任务状态条 · <code>/aurora</code> 一键切换条</p>
  <p>
    <a href="README.md">English</a> | <strong>简体中文</strong>
  </p>
  <p>
    <img src="https://img.shields.io/badge/Claude%20Desktop-2.1.325%2B-60a5fa?style=flat-square" alt="Claude Desktop 2.1.325+" />
    <img src="https://img.shields.io/badge/Platform-macOS%20%7C%20Windows%20%7C%20Linux-818cf8?style=flat-square" alt="Platform" />
    <img src="https://img.shields.io/badge/License-MIT-34d399?style=flat-square" alt="MIT License" />
    <img src="https://img.shields.io/badge/Tests-21%2F21%20Passing-10b981?style=flat-square" alt="Tests" />
  </p>
</div>

<p align="center">
  <a href="docs/v3/demo.mp4">
    <img src="docs/v3/demo.gif" alt="Claude Aurora Mod — Apple 液态玻璃、博朗工业风、复古像素风与对话框/运行任务局部光影演示" width="100%" />
  </a>
  <br />
  <sub>实时切换 Apple 液态玻璃、博朗工业风、复古像素、黑金月蚀、京都亮色与可选宝可梦，以及局部对话框/任务光影区域演示（点击查看 <a href="docs/v3/demo.mp4">1120p 高清 MP4</a>）</sub>
</p>

---

## 可选局部光影区域 — 一眼看清哪些任务在跑、哪些已完成

不同于把整个窗口糊满流光、干扰阅读的传统皮肤，**Claude Aurora Mod** 采用与 `agy-powertools` 一致的高信噪比设计：**只照亮你选定的关键区域**，让你一眼区分正在执行的任务、等待审批的节点以及已经安静结束的空闲会话。

<p align="center">
  <img src="docs/v3/glow-zones.gif" alt="局部光影区域切换演示：对话框+任务、仅对话框、仅运行任务、等待审批琥珀光、报错绯红警示" width="90%" />
</p>

| 光影区域 (`glowZone`) | 发光位置 | 适用场景 |
| --- | --- | --- |
| **`composer-tasks`** *(默认)* | **底部输入框对话框** + **运行中 / 等待审批任务条** | 日常主力：焦点清晰、其余区域保持克制高级 |
| **`composer`** | 仅照亮**对话框边框** | 专注对话与代码阅读，零多余干扰 |
| **`tasks`** | 仅照亮**运行中 / 等待审批任务**指示器 | 并行跑多个子任务时，一眼扫清进度 |
| **`frame`** | 极细窗口外框微光 | 氛围提示模式 |
| **`all`** | 对话框 + 运行任务 + 外框流光全开 | 多屏 / 展示模式 |
| **`off`** | 关闭动态流光（保留纯静态配色与磨砂玻璃） | 极致专注 / 省电模式 |

- **实时多任务与子 Agent 追踪 (`agent.spawn`)**：自动在输入框上方渲染实时任务条，清晰区分 **● RUNNING（运行中）**、**★ WAITING（等待审批琥珀脉动）**、**▲ ERROR（报错绯红警示）** 与安静无光的 **IDLE / DONE** 线程。

---

## 7 套精选高质感风格（极简 Apple / 工业 / 像素 / 黑金 / 亮色 / 可选宝可梦）

全部基于 **Claude Code 官方 Function Hooks & `Backdrop` API**（零 `<script>`、纯 CSS 硬件加速、WCAG AA 对比度零告警、支持 `prefers-reduced-motion`）。**宝可梦只是其中一个可选包**，其余所有极简 / 工业 / 像素 / 亮色风格默认完全关闭二次元元素：

| | | |
| :---: | :---: | :---: |
| <img src="docs/v3/apple-glass.gif" alt="Apple Liquid Glass" width="100%" /><br />**◉ Apple Liquid Glass**（默认 · 苹果液态玻璃）<br /><sub>深空钛灰玻璃 · Siri 棱镜流体边框光</sub> | <img src="docs/v3/braun-industrial.gif" alt="Braun Industrial" width="100%" /><br />**▣ Braun Industrial**（博朗 / TE 工业风）<br /><sub>哑光炭黑金属 · 工程标尺刻度 · 安全橙步进 LED</sub> | <img src="docs/v3/pixel-craft.gif" alt="Retro Pixel Craft" width="100%" /><br />**▦ Retro Pixel Craft**（复古像素风）<br /><sub>锐利 8-bit 像素天际线 · 翡翠色像素块跑马光</sub> |
| <img src="docs/v3/obsidian-eclipse.gif" alt="Obsidian Eclipse" width="100%" /><br />**☾ Obsidian Eclipse**（极简黑金月蚀）<br /><sub>鎏金日蚀弧光 · 克制奢华暗色微光</sub> | <img src="docs/v3/kyoto-paper.gif" alt="Kyoto Washi Light" width="100%" /><br />**❀ Kyoto Washi Light**（**京都和纸亮色 ☀**）<br /><sub>温润瓷白和纸 · 轻盈樱粉丝绸微光</sub> | <img src="docs/v3/pokemon-volt.gif" alt="Pokémon Celestial" width="100%" /><br />**⚡ Pokémon Celestial**（可选动漫包）<br /><sub>丝绸极光 · 可选精灵球核心与皮卡丘剪影</sub> |

> 另内置 **◆ Linear Prism（`linear-cyber`）** — 紫靛精密工程网格与双轨极客流光！

---

## 为什么自由度更高、用起来更方便？

| 维度 | 传统整包主题 Mod（如 `claude-desktop-themes`） | **Claude Aurora Mod** |
| --- | --- | --- |
| **光影精准度** | 整窗静态换皮，无任务运行状态区分 | **可选局部光影（`composer-tasks` / `composer` / `tasks` / `frame` / `all` / `off`）** + 实时 **运行中 / 待审批 / 报错 / 空闲** 子任务追踪 |
| **风格丰富度** | 单一画风或固定皮肤 | **7 套跨风格美学体系**：Apple 液态玻璃、博朗工业风、复古像素、黑金月蚀、Linear 赛博、京都和纸亮色，以及可选宝可梦包 |
| **底层机制 & 跨平台** | 依赖非官方扩展 + CSS 注入，不支持 Linux | **100% 官方 Function Hooks & `Backdrop` API**，原生支持 **macOS / Windows / Linux**，通过 `--strict --profile directory` 0 告警校验 |
| **模块化自由度** | 整包切换为主 | **8 维独立自由混搭**：7 套预设 × 6 种光影区域 × 8 种流光引擎 × 7 种氛围背景 × 可选动漫挂件 × 磨砂模糊/透明度 × 任意 Hex 改色 + 安全过滤 `customSvg` |
| **上手与 AI 造主题** | 手改本地配置或需重启 | 会话内 `/aurora` 弹出 **AbovePrompt 切换条** + 浏览器零安装调色台（[`preview.html`](preview.html)）**一键复制 `/aurora import ...`** + `/aurora reload` 免重启热重载 + 内置 **`create-aurora-theme` AI 技能** |

---

## 一键安装到 Claude Desktop

> 环境要求：Claude Code `2.1.325+`（Claude Desktop 的 **Code** 标签页）。

### 方式一：Claude Desktop 图形界面安装（最简单）

1. 打开 **Claude Desktop** → **Settings → Plugins**
2. 点击 **Add → Add marketplace**
3. 输入仓库地址：`https://github.com/NingyuSUN/claude-aurora-mod.git`
4. 安装 **`pokemon-aurora`**，重启 Claude Desktop，在 Code 标签页发一条消息即刻生效！

### 方式二：命令行一键安装

```sh
claude plugin marketplace add NingyuSUN/claude-aurora-mod
claude plugin install pokemon-aurora@claude-aurora-mod
```

### 方式三：克隆后免配置临时试用

```sh
git clone https://github.com/NingyuSUN/claude-aurora-mod.git
claude --plugin-dir ./claude-aurora-mod/mods/pokemon-aurora
```

---

## 上手即用：`/aurora` 命令大全

安装后在 Claude Desktop 会话中直接输入（所有修改通过 `$.store` 自动持久化，重启不丢失）：

| 命令 | 作用 |
| --- | --- |
| `/aurora` | 打开 / 关闭输入框上方的 **Aurora Studio 可视化切换条**（一键切风格、循环切 `Zone` 光影区域、调流光与磨砂） |
| `/aurora <风格>` | 秒切风格（支持简写：`apple` / `industrial` / `braun` / `pixel` / `obsidian` / `linear` / `kyoto` / `light` / `pokemon` 或自定义 ID） |
| `/aurora set zone <区域>` | 指定局部发光区域：`composer-tasks` · `composer` · `tasks` · `frame` · `all` · `off` |
| `/aurora set <项> <值>` | 单独微调任意图层，不覆盖其他配置 |
| `/aurora save <id> [名称]` | 保存当前混搭（持久化到插件 Store 并同步写入 `~/.claude/aurora-themes/<id>.json`） |
| `/aurora delete <id>` | 删除已保存的自定义主题（别名 `rm` / `remove`） |
| `/aurora reload` | 免重启热重载 `~/.claude/aurora-themes/*.json` |
| `/aurora test <状态>` | 实时预览：`working` / `tool` / `waiting` / `error` |
| `/aurora export` | 导出单行分享命令 `/aurora import ...` |
| `/aurora import <json>` | 一键导入配置 JSON 或完整自定义主题 JSON（如 [`examples/lucario-aura.json`](examples/lucario-aura.json)） |
| `/aurora list` / `/aurora reset` | 查看当前配置与清单 / 一键恢复默认 |

<details>
<summary><strong>展开查看 <code>/aurora set</code> 支持的全部自由度参数</strong></summary>

- **`zone`** *(别名 `glow` / `glowZone` / `target`)*：`composer-tasks` | `composer` | `tasks` | `frame` | `all` | `off`
- **`beam`**：`liquid`（Apple 液态棱镜） | `industrial`（博朗橙色 LED） | `pixel`（8-bit 像素块） | `aurora` | `pulse` | `cyber` | `minimal` | `off`
- **`sky`** *(背景氛围)*：`apple` | `industrial` | `pixel` | `calm` | `cybergrid` | `aurora` | `starfall`
- **`core`** *(可选核心)*：`none`（纯极简） | `pokeball` | `masterball` | `greatball` | `ultraball`
- **`companion`** *(可选伙伴)*：`none`（纯极简） | `pikachu` | `umbreon` | `gengar` | `eevee`
- **`speed`**：`calm` | `normal` | `hyper` | `still`（静止省电）
- **`blur`**：`0`–`32`（磨砂模糊像素）
- **`opacity`**：`0.20`–`0.88` 或 `20%`–`88%`（毛玻璃透明度）
- **`reactive`**：`on` | `off`（开关状态联动动画）
- **自定义 Hex 配色**：`accent` / `beamPrimary` / `beamSecondary` / `waitingColor` / `surface` / `tint`（传 `#RRGGBB` 或 `clear` 清除）

</details>

---

## AI 一句话定制专属主题 & 浏览器调色台

1. **AI 造主题（内置 `create-aurora-theme` Skill）**：直接对 Claude 说 *"帮我做一个 Dieter Rams 银白金属工业风主题"* 或 *"做一个赛博暗夜像素风主题"*，Claude 会自动生成通过对比度校验的 JSON（可选带安全矢量 `customSvg` 图层）并写入 `~/.claude/aurora-themes/`，执行 `/aurora reload` 即可免重启启用。
2. **浏览器零安装调色台**：下载仓库后直接双击打开根目录的 [`preview.html`](preview.html)，实时切换 7 套风格与 **Glow Target（对话框+任务 / 仅对话框 / 仅任务 / 外框 / 全局）**，拖动滑块与取色器后点击 **「Copy `/aurora`」** 粘贴进 Claude Desktop 即可一键同步。

---

## 本地开发、测试与重新录制演示素材

```sh
claude plugin test mods/pokemon-aurora
claude plugin validate --strict --profile directory mods/pokemon-aurora
claude plugin validate --strict .
node scripts/build-preview.mjs
uvx --with playwright python3 scripts/record-showcase.py
```

---

## License

[MIT](LICENSE) — 社区开源 Mod，与 Anthropic、Apple、Braun 或 The Pokémon Company 无官方隶属关系。
