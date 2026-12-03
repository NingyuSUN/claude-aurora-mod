<div align="center">
  <img src="mods/aurora-studio/.claude-plugin/icon.png" width="84" height="84" alt="Claude Aurora Mod Icon" />
  <h1>Claude Aurora Mod</h1>
  <p><strong>PowerTools 侧边栏与对话框局部流光 · 常驻一键快捷栏 &amp; Create 编辑模式 · Bongo Cat 点击计数 Buddy · 默认低内存</strong></p>
  <p>输入框上方常驻极简单行<strong>快捷栏</strong>（<code>✦ Aurora</code> · <code>✦ Create</code> · <code>● ON/OFF</code> · <code>✦ Buddy 拍打计数</code>，免敲命令一键直点）· <strong>PowerTools 风格多任务侧边栏底部流光</strong> · <strong>对话一句话造专属 Mod 与双姿态可点击 Buddy</strong> · <strong>开箱默认 0px 模糊低内存模式</strong> · <strong>10 套 WCAG-AA 零告警风格</strong></p>
  <p>
    <a href="README.md">English</a> | <strong>简体中文</strong>
  </p>
  <p>
    <img src="https://img.shields.io/badge/Version-v3.6.0-6366f1?style=flat-square" alt="v3.6.0" />
    <img src="https://img.shields.io/badge/Claude%20Desktop-2.1.325%E2%80%932.1.335%2B-60a5fa?style=flat-square" alt="Claude Desktop 2.1.325–2.1.335+" />
    <img src="https://img.shields.io/badge/Platform-macOS%20%7C%20Windows%20%7C%20Linux-818cf8?style=flat-square" alt="Platform" />
    <img src="https://img.shields.io/badge/Memory-默认低内存模式-14b8a6?style=flat-square" alt="默认低内存模式" />
    <img src="https://img.shields.io/badge/Tests-56%2F56%20Passing-10b981?style=flat-square" alt="56/56 Tests Passing" />
    <img src="https://img.shields.io/badge/License-MIT-34d399?style=flat-square" alt="MIT License" />
  </p>
</div>

<p align="center">
  <a href="docs/v4/demo.mp4">
    <img src="docs/v4/demo.gif" alt="Claude Aurora Mod — 10 套设计风格切换、对话框与运行任务局部光影、以及对话实时生成自定义 Mod 演示" width="100%" />
  </a>
  <br />
  <sub>实时切换 Apple 液态玻璃、博朗工业风、复古像素、瑞士编辑部亮色、荧光示波器、黑金月蚀与京都和纸亮色，演示局部光影区域切换与对话即造 Mod 自动生效（点击查看 <a href="docs/v4/demo.mp4">1120p 高清 MP4</a>）</sub>
</p>

---

## 1. 免敲命令常驻快捷栏 &amp; 全局 Turn ON / Turn OFF 开关

不用每次都手动输入 `/aurora` 才能改设置！**Claude Desktop** 会通过官方原生 `Placed` 交互卡片自动展示单行快捷栏，**终端 CLI** 自动回退至 `AbovePrompt`，任何时候也可输入 `/aurora pane` 呼出独立侧边面板，全程鼠标直点：

- **`[✦ Aurora]`** — 一键展开 / 收起极简工作台主面板（光影区域、流光、玻璃、伙伴、速度、省电）。
- **`[◫ Mods]`**（或 `/aurora mods`）— 独立 **Mod 分类库入口**，支持按 `All` / `Built-in` / `★ My Mods` / `Dark` / `Light` 筛选与每页 6 项分页切换，以后就算装上百套 Mod 也整洁不撑爆界面。
- **`[✦ Create]`** — 一键直达可视化 **Create / Edit 创作模式**（选基底、点色板实时改色、切伙伴、一键保存）。
- **`[● ON]` / `[○ Aurora OFF · Turn On]`** — **全局总开关**（也支持 `/aurora off` / `/aurora on`）：
  - 点击关闭后立即调用 `$.theme.clear()` 恢复 Claude Desktop 原生外观，清空全部缓存并跳过所有 Hook 与 Backdrop 渲染（**零后台内存与 CPU 开销**），仅保留一个极简 `[○ Aurora OFF · Turn On]` 按钮；
  - 随时一键重新开启，无损恢复先前配置，开关状态跨重启持久化。
- **`[✦ <Buddy> · Tap N]`** — 启用任意伙伴时自动出现，随时鼠标点击拍打并计数。

---

## 2. PowerTools 风格侧边栏多任务流光 &amp; 可选局部光影区域

不同于把整个窗口糊满流光、干扰阅读的传统皮肤，**Claude Aurora Mod** 采用与 `agy-powertools` 一致的高信噪比设计：**只照亮你选定的底部对话框与侧边栏运行中任务**，空闲会话保持完全安静。

<p align="center">
  <img src="docs/v4/glow-zones.gif" alt="局部光影区域切换演示：对话框+任务、仅对话框、仅运行任务、全局外框、等待审批琥珀光、报错绯红警示与静默关闭" width="92%" />
</p>

- **PowerTools 多任务侧边栏底部流光扫边**：根据当前活跃主任务与并行子 Agent（`agent.spawn`）数量，动态在左侧渲染 **1–3 张堆叠卡片**；每张运行中卡片底部带有**多色极光扫边灯条 + 仅向卡片内部上方漫射的半椭圆柔光晕**（多任务自动错峰扫光），等待审批切为琥珀金光晕，报错切为绯红警示。
- **实时步数与子任务徽章**：输入框上方同步展示活跃任务步数与并行子任务数（如 `● Main Dialog [RUNNING · Bash · 14 steps · 2 sub]`）。

| 光影区域 (`glowZone`) | 发光位置 | 适用场景 |
| --- | --- | --- |
| **`composer-tasks`** *(默认)* | **底部输入框对话框** + **PowerTools 侧边栏运行/待审批卡片** | 日常主力：焦点清晰、其余区域保持克制高级 |
| **`composer`** | 仅照亮**对话框边框** | 专注对话与代码阅读，零多余干扰 |
| **`tasks`** | 仅照亮**侧边栏运行中 / 待审批任务** | 并行跑多个后台子任务时，一眼扫清进度 |
| **`frame`** | 极细窗口外框微光 | 轻量氛围状态提示 |
| **`all`** | 对话框 + 侧边栏任务 + 外框流光全开 | 多屏 / 展示模式 |
| **`off`** | 关闭动态流光（保留纯静态配色） | 极致专注 / 省电模式 |

---

## 3. 可视化 `✦ Create` 模式 + 对话一句话造专属 Mod &amp; 自定义可点击 Buddy

无论是**鼠标点选微调**，还是**在聊天框直接用中文/英文描述想要的样式和专属伙伴**，都能即刻生成并自动生效（免手动 `/aurora reload`、免重启）：

<p align="center">
  <img src="docs/v4/chat-builder.gif" alt="在 Claude Code 对话中一句话生成自定义主题、自动通过 WCAG AA 校验并通过 .activate.json 即刻热启用" width="92%" />
</p>

- **可视化点选创作（点击常驻 `[✦ Create]` 或输入 `/aurora create`）**：
  - 一键选基底风格（Apple / Industrial / Pixel / Swiss / Phosphor / Nordic）、点击 7 色实时色板即刻预览改色、自由混搭 `Zone`/`Beam`/`Style`/`Buddy`/`Glass`、点 **`✦ Surprise Mix`** 抽随机灵感，点击 **`Save Mod`** 直接保存为 `~/.claude/aurora-themes/my-aurora-N.json` 并激活。
- **对话造专属 Mod + 双姿态可点击矢量 Buddy（`customBuddy`）**：
  - 定制整体风格：*"帮我做一个赛博雨夜青紫双色呼吸光 mod，只照亮对话框和运行中的任务，现在直接启用。"*
  - 定制专属可点击伙伴：*"帮我画一只招财猫 / 柴犬可点击 Buddy，再配一套暖金暗色流光 Mod 并立刻启用。"*
  - 内置 `create-aurora-theme` 技能自动调用 **`scripts/validate-theme.mjs`** 校验 WCAG AA 对比度（0 问题）与 SVG 安全白名单，写入 `~/.claude/aurora-themes/<id>.json` + `.activate.json`，当前会话**即刻热生效**并弹出提示。

---

## 4. 类 Steam Bongo Cat 点击动作特效 &amp; 持久化 LED 计数器

开启任意伙伴（内置 **`Bongo Cat`**、**`Gengar`**、**`Pikachu`**、**`Umbreon`**、**`Eevee`**，或你用对话生成的 **`customBuddy`** 自定义双姿态矢量伙伴），即可像 Steam 的 **Bongo Cat** 一样互动：

- **鼠标直接点击小猫 GPU 实时交互（`buddy-tap-shader.ts`）**：用鼠标**直接点击右下角背景里的小猫 / Buddy 本身**，轻量级 30fps 官方 GPU Shader 实时检测点击命中，立刻触发弹性跳动、左右交替拍桌冲击波与 `✦` 星芒，同时右下角 LED 计数器实时 `+1`（`🐾 0006 → 0007`），零延迟！（同时保留 `[✦ Buddy · Tap N]` 持久化按钮与编码节奏联跳。）
- **全伙伴弹跳拍打特效**：弹性缩放弹跳、左右交替拍桌动作（自定义伙伴支持 `svg` / `tapSvg` 双姿态切换）、扩散冲击波纹与浮现 **`✦ +1`** 星芒。
- **纯矢量 7 段 LED 计数器**：直接显示在右下角 Buddy 下方（如 `🐾 0042`），纯矢量路径绘制零字体依赖（macOS / Windows / Linux 永不乱码），计数通过 `$.store` 持久化（可用 `/aurora tap reset` 清零）。

---

## 5. 10 套大师级精选风格 + 官方矢量 Logo 示例库（`examples/`）

100% 基于 **Claude Code 官方 Function Hooks &amp; `Backdrop` API** 打造（零 `<script>`、纯 CSS 硬件加速、全部 10 套预设通过 WCAG AA 对比度 0 问题校验、完整支持 `prefers-reduced-motion`）：

| | | |
| :---: | :---: | :---: |
| <img src="docs/v4/apple-glass.gif" alt="Apple Liquid Glass" width="100%" /><br />**◉ Apple Liquid Glass**（默认 · 苹果液态玻璃）<br /><sub>深空钛灰玻璃 · Siri 棱镜流体边框光</sub> | <img src="docs/v4/braun-industrial.gif" alt="Braun Industrial" width="100%" /><br />**▣ Braun Industrial**（博朗 / TE 工业硬件风）<br /><sub>哑光炭黑金属 · 游标工程刻度 · 安全橙步进 LED</sub> | <img src="docs/v4/pixel-craft.gif" alt="Retro Pixel Craft" width="100%" /><br />**▦ Retro Pixel Craft**（复古 8-Bit 像素风）<br /><sub>锐利像素天际线 · 翡翠像素块步进跑马光</sub> |
| <img src="docs/v4/swiss-bauhaus.gif" alt="Swiss Editorial Light" width="100%" /><br />**⊞ Swiss Editorial Light**（瑞士国际主义亮色）<br /><sub>温润典藏网格纸 · 极细排版标尺 · 朱红精准信号</sub> | <img src="docs/v4/crt-phosphor.gif" alt="Phosphor Terminal" width="100%" /><br />**▸ Phosphor Terminal**（复古荧光示波器终端）<br /><sub>精密示波器刻度网格 · 琥珀/翠绿荧光扫描轨迹</sub> | <img src="docs/v4/obsidian-eclipse.gif" alt="Obsidian Eclipse" width="100%" /><br />**☾ Obsidian Eclipse**（静奢黑金日蚀）<br /><sub>香槟鎏金日蚀弧光 · 克制高级暗色丝绒质感</sub> |
| <img src="docs/v4/kyoto-paper.gif" alt="Kyoto Washi Light" width="100%" /><br />**❀ Kyoto Washi Light**（京都和纸亮色）<br /><sub>日光白瓷和纸 · 水墨晕染樱粉丝绸微光</sub> | <img src="docs/v4/nordic-frost.gif" alt="Nordic Glacier Glass" width="100%" /><br />**❖ Nordic Glacier Glass**（北欧冰川毛玻璃）<br /><sub>极地灰蓝雾面玻璃 · 冰晶折射极静流光</sub> | <img src="docs/v4/linear-cyber.gif" alt="Linear Prism" width="100%" /><br />**◆ Linear Prism**（Linear 极客棱镜）<br /><sub>紫靛精密等轴网格 · 锐利双轨开发者流光</sub> |

> **可选第 10 套拓展包（`pokemon-volt`）**：上方全部 9 套主力设计风格默认 `core: "none"`、`companion: "none"`（完全不含动漫元素）。可通过 `/aurora pokemon` 按需开启第 10 套可选包 **Pokémon Celestial**。

### 更新安全的用户资产库 &amp; 开箱即用矢量示例（[`examples/`](examples/)）
所有用户自创内容均存储在**独立于插件缓存的用户目录**中——主题存 `~/.claude/aurora-themes/*.json`，**独立可点击 Buddy 存 `~/.claude/aurora-buddies/*.json`**（可任意搭配全部 10 套预设，并同步备份在 `$.store`）——执行 **`claude plugin update` 或重装插件永不丢失**：
- **[`examples/doubao-prism.json`](examples/doubao-prism.json)** &amp; **[`examples/buddies/doubao.json`](examples/buddies/doubao.json)** — **豆包 · Doubao Prism** 主题 + 独立双姿态可点击 **豆包 Buddy**
- **[`examples/deepseek-abyss.json`](examples/deepseek-abyss.json)** &amp; **[`examples/buddies/deepseek.json`](examples/buddies/deepseek.json)** — **DeepSeek · Abyss Whale** 主题 + 独立双姿态可点击 **DeepSeek 蓝鲸 Buddy**
- **[`examples/lucario-aura.json`](examples/lucario-aura.json)** — **Lucario Wave Aura**（深钴蓝赛博流光自定义主题）

---

## 6. 默认低内存架构 &amp; Claude Code `2.1.335+` 适配

针对长时间编码会话专门优化了 Electron GPU 显存与 JS 堆内存占用：

- **默认低内存模式（`glassBlur: 0px` + `speed: 'calm'`）**：默认关闭会吃掉大量 GPU 临时纹理的全屏 `backdrop-filter` 高斯模糊，同时保留清晰的局部对话框与侧边栏流光。需要毛玻璃可随时点 `Glass` 或 `/aurora set blur 12`；需要极致 `0fps` 静默省电可点 `Eco` 或 `/aurora eco`（剥离全部 `@keyframes` 动画计时器）。
- **零拷贝 64-bit 场景指纹 &amp; 4-entry LRU 调色板缓存**：切换光影区域、流光、模糊度或速度时跳过 OKLab 色域重算，且不再将 16 KB 自定义 SVG 序列化成巨型缓存键。
- **轮次内 I/O 降低 ~75%**：`Read`/`Grep`/`Glob`/`LS`/`WebSearch` 等只读工具自动跳过磁盘探测；本地原子时间戳快路径减少 `$.store.get` IPC；面板关闭时懒加载 `customThemesAtom`；任务列表自动裁剪并限制上限为 6 条。
- **全面适配 Claude Code `2.1.325 – 2.1.335+`**：注册 `session.stop` 自动释放缓存、兼容 `2.1.335+` `stopReason: 'interrupted'` / `interrupted` 中断事件，并通过 `claude plugin validate --strict --profile directory` **0 错误 0 告警**校验。

---

## 一键安装与更新

> 环境要求：Claude Code `2.1.325 – 2.1.335+`（Claude Desktop 的 **Code** 标签页）。

### 方式一：Claude Desktop 图形界面安装（最简单）

1. 打开 **Claude Desktop** → **Settings → Plugins**
2. 点击 **Add → Add marketplace**
3. 输入仓库地址：`https://github.com/NingyuSUN/claude-aurora-mod.git`
4. 安装 **`aurora-studio`**（**Claude Aurora Mod**），重启 Claude Desktop 后即可直接点击输入框上方的 **`[✦ Aurora]`** 快捷栏！

### 方式二：命令行一键安装 / 更新

```sh
claude plugin marketplace add NingyuSUN/claude-aurora-mod
claude plugin install aurora-studio@claude-aurora-mod

# 已安装用户一键更新到 v3.3.0：
claude plugin update aurora-studio@claude-aurora-mod
```

### 方式三：克隆后免安装直接体验

```sh
git clone https://github.com/NingyuSUN/claude-aurora-mod.git
claude --plugin-dir ./claude-aurora-mod/mods/aurora-studio
```

---

## `/aurora` 命令大全

所有修改与 Buddy 拍打计数均通过 `$.store` 自动持久化，重启客户端不丢失：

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
| `/aurora list` / `/aurora reset` | 查看当前配置与主题清单 / 一键恢复默认低内存 Apple Liquid Glass |

<details>
<summary><strong>展开查看 <code>/aurora set</code> 支持的全部自由度参数</strong></summary>

- **`enabled`** *(别名 `power` / `on`)*：`on` | `off`
- **`zone`** *(别名 `glow` / `glowZone` / `target`)*：`composer-tasks` | `composer` | `tasks` | `frame` | `all` | `off`
- **`beam`**：`liquid` | `industrial` | `pixel` | `swiss` | `phosphor` | `frost` | `cyber` | `aurora` | `pulse` | `minimal` | `off`
- **`sky`** *(背景氛围)*：`apple` | `industrial` | `pixel` | `swiss` | `phosphor` | `nordic` | `calm` | `cybergrid` | `aurora` | `starfall`
- **`core`** *(可选拓展包)*：`none` | `pokeball` | `masterball` | `greatball` | `ultraball`
- **`companion`** *(别名 `buddy` / `pet`)*：`none` | `bongocat` | `pikachu` | `umbreon` | `gengar` | `eevee` | `custom`
- **`speed`**：`calm`（默认低内存） | `normal` | `hyper` | `still`（0fps 静态省电）
- **`blur`**：`0`–`32`（默认 `0` 节省 GPU 显存）
- **`opacity`**：`0.20`–`0.88` 或 `20%`–`88%`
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

[MIT](LICENSE) — 社区开源 Mod，与 Anthropic、Apple、Braun、ByteDance、DeepSeek 或 Nintendo / The Pokémon Company 无官方隶属关系。
