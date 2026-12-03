<div align="center">
  <img src="mods/aurora-studio/.claude-plugin/icon.png" width="84" height="84" alt="Claude Aurora Mod Icon" />
  <h1>Claude Aurora Mod</h1>
  <p><strong>常驻一键快捷栏 · 四大特效独立开关 · 鼠标直点 GPU 伙伴 10/100/200/500 里程碑庆典 · PowerTools 运行任务流光</strong></p>
  <p>
    Claude Desktop 原生常驻<strong>快捷栏</strong>（<code>✦ Aurora</code> · <code>◫ Mods</code> · <code>🐾 Buddies</code> · <code>✦ Create</code> · <code>● ON</code> · <code>✦ Bongo Cat · Tap N</code>）·
    <strong><code>Bg / Chat / Sidebar / Buddy</code> 四大特效独立开关</strong> ·
    <strong>30fps GPU 鼠标直点伙伴互动</strong> ·
    <strong>更新永不丢失的 <code>~/.claude/aurora-themes/</code> 与 <code>~/.claude/aurora-buddies/</code></strong> ·
    <strong>默认 0px 模糊低内存模式</strong>
  </p>
  <p>
    <a href="README.md">English</a> | <strong>简体中文</strong>
  </p>
  <p>
    <img src="https://img.shields.io/badge/Version-v3.7.0-6366f1?style=flat-square" alt="v3.7.0" />
    <img src="https://img.shields.io/badge/Claude%20Desktop-2.1.325%E2%80%932.1.335%2B-60a5fa?style=flat-square" alt="Claude Desktop 2.1.325–2.1.335+" />
    <img src="https://img.shields.io/badge/Platform-macOS%20%7C%20Windows%20%7C%20Linux-818cf8?style=flat-square" alt="Platform" />
    <img src="https://img.shields.io/badge/Memory-默认低内存模式-14b8a6?style=flat-square" alt="默认低内存模式" />
    <img src="https://img.shields.io/badge/Tests-59%2F59%20Passing-10b981?style=flat-square" alt="59/59 Tests Passing" />
    <img src="https://img.shields.io/badge/License-MIT-34d399?style=flat-square" alt="MIT License" />
  </p>
</div>

<p align="center">
  <a href="docs/v5/demo.mp4">
    <img src="docs/v5/demo.gif" alt="Claude Aurora Mod v3.7.0 — 原生常驻快捷栏、Bg/Chat/Sidebar/Buddy 四大独立特效开关、分页 Mod 分类库、Bongo Cat 10/100/200/500 里程碑烟花与 PowerTools 运行任务流光演示" width="100%" />
  </a>
  <br />
  <sub><strong>v3.7.0 实机演示</strong>：快捷栏一键展开 → <code>Bg / Chat / Sidebar / Buddy</code> 独立开关 → <code>◫ Mod Library</code> 分类分页切换风格 → <code>🐾 Buddy Gallery</code> 鼠标直点解锁 10 / 100 / 200 / 500 四阶庆典特效 → PowerTools 运行中任务流光（点击查看 <a href="docs/v5/demo.mp4">1280×820 高清 MP4</a>）</sub>
</p>

---

## 快速安装与升级（2 分钟上手）

> **环境要求**：Claude Code `2.1.325 – 2.1.335+`（Claude Desktop 客户端内的 **Code** 标签页，支持 macOS / Windows / Linux）。

### 方式一：Claude Desktop 图形界面安装 *(新手最推荐)*

1. 打开 **Claude Desktop** → **Settings → Plugins**。
2. 点击 **Add → Add marketplace**。
3. 输入仓库地址：`https://github.com/NingyuSUN/claude-aurora-mod.git`
4. 找到 **`aurora-studio`**（**Claude Aurora Mod**）点击安装。
5. **彻底退出并重启 Claude Desktop**（macOS 按 `Cmd+Q` / Windows 与 Linux 从托盘彻底退出后再打开）。进入任意 **Code** 会话，输入框上方就会出现 **`[✦ Aurora]` 快捷栏**！

### 方式二：命令行一键安装 / 两条命令无损升级

```sh
# 1. 首次安装：
claude plugin marketplace add NingyuSUN/claude-aurora-mod
claude plugin install aurora-studio@claude-aurora-mod

# 2. 老用户升级到 v3.7.0（务必先刷新 marketplace 缓存，再执行 update！）：
claude plugin marketplace update claude-aurora-mod
claude plugin update aurora-studio@claude-aurora-mod
```

> **升级后请重启客户端**：执行安装或 `claude plugin update` 后，请**彻底退出并重新打开 Claude Desktop**，让新版 `Placed` 原生快捷栏与 30fps GPU 伙伴交互着色器完整加载。你自制的主题（`~/.claude/aurora-themes/`）和独立伙伴（`~/.claude/aurora-buddies/`）均保存在插件缓存目录之外，**每次升级 100% 完整保留、绝不丢失**！

### 方式三：克隆仓库免安装直接体验

```sh
git clone https://github.com/NingyuSUN/claude-aurora-mod.git
claude --plugin-dir ./claude-aurora-mod/mods/aurora-studio
```

---

## 新手保姆级图文教程

### 第一步：认识常驻快捷栏 &amp; 三行极简主页（四大特效独立开关）

完全不用记命令！Claude Aurora 会在 **Claude Desktop** 输入框上方原生挂载单行 `Placed` 交互快捷栏（终端 CLI 自动适配 `AbovePrompt`，也可随时输入 `/aurora pane` 打开独立侧边栏）：

```text
[✦ Aurora]  [◫ Mods]  [🐾 Buddies]  [✦ Create]  [● ON]  [✦ Bongo Cat · Tap 200 · ★T3]
```

点击 **`[✦ Aurora]`** 即可展开清爽的**三行工作台主页**：

<p align="center">
  <img src="docs/v5/studio-home.png" alt="Claude Aurora v3.7.0 三行极简主页：Bg / Chat / Sidebar / Buddy 四大独立开关、PowerTools 运行流光与 200 击皇冠 Bongo Cat" width="96%" />
</p>

1. **第一行 — 全局总控**：
   - **`[● ON]` / `[○ Aurora OFF · Turn On]`** — **全局总开关**（或 `/aurora off` / `/aurora on`）。点击关闭会立即调用 `$.theme.clear()` 恢复原生界面、清空场景与调色板缓存、清除 `$.ui.status` 并跳过所有 Hook 与 Backdrop 渲染（**零后台内存与 CPU 开销**），仅保留一个 `[○ Aurora OFF · Turn On]` 按钮；再次点击即刻无损恢复！
   - **`[Eco]`** — 一键开启 **0fps 纯静态省电模式**（剥离 100% CSS 动画计时器；注：插件开箱默认已处于 **`0px` 高斯模糊低内存模式**）。
   - **`[↺ Reset]`** 与 **`[✕]`** — 一键恢复默认 **Apple Liquid Glass**，或收起面板回到单行快捷栏。
2. **第二行 — 四大功能入口**：
   - **`[◫ Mods (N)]`** · **`[🐾 Buddies]`** · **`[⚙ Style & Motion]`** · **`[✦ Create]`** — 按需点进子面板，主页永远整洁不拥挤。
3. **第三行 — 四大特效独立开关（`effects`）**：
   - **`[● Bg]`** — 独立开关背景天幕氛围与自定义矢量徽标（`background`），不影响配色本身。
   - **`[● Chat]`** — 独立开关底部输入框对话框流光灯带与柔光晕（`composer`）。
   - **`[● Sidebar]`** — 独立开关 PowerTools 运行中任务流光、任务状态条与底部 `$.ui.status` 实时栏（`sidebar`）。
   - **`[● Buddy:<名称>]`** — 独立开关右下角可点击桌面伙伴与 GPU 交互着色器（`buddy`）。

---

### 第二步：在 `◫ Mod Library` 分类翻页选风格 &amp; 用 `⚙ Style &amp; Motion` 精细调参

点击快捷栏上的 **`[◫ Mods]`**（或输入 `/aurora mods`）打开**独立分页 Mod 分类库**：

<p align="center">
  <img src="docs/v5/mod-library.png" alt="支持分类筛选与每页 6 项翻页的 Mod Library，以及更新安全的豆包 Doubao Prism 自定义主题" width="96%" />
</p>

- **五维分类筛选**：一键切换 **`All`**、**`Built-in (10)`**（内置精选）、**`★ My Mods`**（你在 `~/.claude/aurora-themes/` 中保存或对话生成的主题）、**`Dark`**（暗色）与 **`Light`**（亮色）。
- **每页 6 项清爽翻页（`← Prev` · `Page X / Y` · `Next →`）**：哪怕收藏上百套自定义 Mod，也绝不会撑爆输入框上方区域。
- **`⚙ Style &amp; Motion` 子页（`/aurora settings`）**：随时单独循环切换底层参数——`Style`（背景氛围）、`Beam`（灯带引擎）、`Speed`（`calm` / `normal` / `hyper` / `still`）、`Glass`（`0px`–`24px` 毛玻璃模糊度与不透明度）、`Zone`、`Buddy`、`Core`、`Reactive` 与 `State` 四态预览。

| 发光区域 (`glowZone`) | 点亮范围 | 推荐场景 |
| --- | --- | --- |
| **`composer-tasks`** *(默认)* | **活跃输入框对话框** + **PowerTools 运行中 / 待审批任务卡片** | 日常主力：高信噪比焦点清晰，空闲区域保持安静 |
| **`composer`** | 仅照亮**底部对话框边框** | 沉浸式写代码与阅读长文 |
| **`tasks`** | 仅照亮**运行中 / 待审批任务卡片** | 并行挂多个后台子 Agent 时一眼盯进度 |
| **`frame`** | 极细窗口外框流光 | 轻量环境状态提示 |
| **`all`** | 对话框 + 运行中任务 + 窗口外框全开 | 多显示器 / 演示展示模式 |
| **`off`** | 关闭动态流光（仅保留纯净静态配色） | 极致专注 / 笔记本省电 |

---

### 第三步：`🐾 Buddy Picker` 选伙伴 + 鼠标直点小猫解锁 `10 / 100 / 200 / 500` 四阶庆典特效！

点击快捷栏上的 **`[🐾 Buddies]`**（或输入 `/aurora buddies` / `/aurora buddy`）进入**专属伙伴画廊（`🐾 Buddy Gallery`）**：

<p align="center">
  <img src="docs/v5/buddy-milestones.gif" alt="Buddy Gallery 伙伴选择器 + 鼠标直接点击 Bongo Cat / 豆包 / DeepSeek 伙伴触发 10 / 100 / 200 / 500 里程碑烟花与皇冠解锁演示" width="94%" />
</p>

- **一键切换内置伙伴 &amp; 独立自定义伙伴**：
  - **内置伙伴**：**`Bongo Cat`**（Steam 同款左右爪交替拍桌小猫 + 开心眯眼 `^ ^` 表情）、**`Pikachu`**、**`Umbreon`**、**`Gengar`**、**`Eevee`** 或 **`None`**。
  - **更新安全的独立用户伙伴（`~/.claude/aurora-buddies/*.json`）**：自动以 `★` 星标展示（如 **`★ Doubao`**、**`★ DeepSeek`**，超 6 个自动翻页），可**自由搭配任意一套内置或自定义主题**！
- **30fps 官方 GPU 着色器鼠标直点互动（`buddy-tap-shader.ts`）**：
  - 直接把鼠标移到 Claude Desktop 右下角**点击小猫 / Buddy 本身**！基于 `claude-code/shader` 的轻量 30fps GPU 通道会实时检测点击坐标，立即触发**弹性挤压回弹跳动**、**左右爪交替拍桌冲击波**与**上浮 `✦` 星芒**，并零延迟累加下方的**纯矢量 7 段数码管计数器**（`🐾 0008 → 0009`，纯几何路径绘制，macOS / Windows / Linux 永不出现字体方块乱码！）。
  - 同时支持点击快捷栏 **`[✦ <Buddy> · Tap N]`**、画廊内 **`[✦ Tap +1]`** 或输入 `/aurora tap`（`/aurora tap reset` 或 **`[↺ Reset Taps]`** 一键清零），每轮对话开始时也会自动陪你拍一下！
- **全新 `10 / 100 / 200 / 500` 敲击里程碑庆典与常驻外观进化**：
  - 每次跨过里程碑都会在屏幕右下角绽放 **2.4 秒专属 GPU 庆典特效** + 顶部祝贺提示，并永久解锁对应阶位的常驻光环/皇冠外观（跨重启持久化）：

| 敲击里程碑 | 阶位称号与徽章 | 2.4 秒专属庆典爆发特效 | 永久解锁的常驻外观 |
| :---: | --- | --- | --- |
| **`10` 次** | **Tier 1 — Golden Spark（流金星火 · `★T1`）** | 双层扩散流金光环 + 6 道放射金星 + 暖金闪光 | LED 计数胶囊解锁**常驻流金镶边**（`★ Tier 1 · 10+`） |
| **`100` 次** | **Tier 2 — Neon Prism（霓虹棱镜 · `★T2`）** | 青紫双光谱冲击波环 + 8 颗旋转菱形星芒 | 伙伴周身解锁**常驻青紫棱镜呼吸光环**（`★ Tier 2 · 100+`） |
| **`200` 次** | **Tier 3 — Solar Crown（曜金皇冠 · `★T3`）** | 三重日冕冲击波 + 10 道黄金星芒放射 | 伙伴头顶永久悬浮一顶**镶宝迷你纯金小皇冠**（`★ Tier 3 · 200+`） |
| **`500` 次**<br /><sub>*(1000+ 起每 500 次再庆典)*</sub> | **Tier 4 — Celestial Supernova（天穹超新星 · `★T4`）** | 全光谱彩虹极光漩涡环 + 12 星超新星爆发 + 双彗星 | **流光彩虹小皇冠** + **双子环绕彗星** + **幻彩棱镜计数胶囊光晕**（`★ Tier 4 · 500+`） |

---

### 第四步：PowerTools 风格运行中任务流光 &amp; Claude Desktop 官方沙箱边界说明

当 Claude 正在执行工具或派生并行子任务（`agent.spawn`）时，Claude Aurora 会使用与 `agy-powertools` 完全同源的**四色极光渐变（`#29E09E` 翡翠绿 → `#26BDFA` 电光青 → `#7561FA` 极光紫 → `#DB70FA` 兰花紫）**实时点亮活跃任务，等待人工审批（`AskUserQuestion` / 权限确认）时自动切为**香槟琥珀呼吸光**，报错时切为**绯红警示**：

1. **内侧边栏接缝处像素级 PowerTools 运行卡片（`Backdrop` + 30fps 着色器同步）**：沿着左侧边栏内侧可见边缘（`x = 266`）动态渲染 1–3 张活跃任务卡片，包含工作区/任务标题、**`N sub`** 青色子任务胶囊、2×2 四点呼吸指示灯、目录与工具名、**`N steps`** 步数统计，以及底部滑行极光扫边 + 向上柔和漫射光羽（即使开启 GPU 伙伴着色器也保持 30fps 丝滑流动！）。
2. **官方原生 `$.ui.status(...)` 输入框底部实时状态栏**：任务运行期间在输入框正下方原生状态位实时固定展示 `● <工作区> · N sub · N steps · <当前工具>`；回合结束空闲或关闭 `Sidebar` 开关时自动调用 `$.ui.status(undefined)` 干净隐藏。
3. **`Placed` 快捷栏顶部任务条**：在快捷栏上方同步汇总当前主对话与并行子 Agent 进度。

> **关于 Claude Desktop 左侧会话栏的诚实技术说明**：在 Antigravity 中，`agy-powertools` 是通过 Chrome DevTools Protocol（`connectCdp`）直接连入 Electron 页面并修改 `.agy-sidebar-row` DOM 节点来实现原生会话行发光的。而 **Claude Desktop（`2.1.325 – 2.1.335+`）** 采用严格的**进程外沙箱插件架构**，插件没有任何 Electron 外层 DOM / CSS 选择器权限，左侧会话列表（`x < ~260`）由客户端不透明背景层绘制且未开放 `SidebarItem` 插槽。为了绝不篡改客户端二进制文件、保证每次官方升级 100% 稳定兼容，Claude Aurora 采用**侧边栏内侧接缝 PowerTools 发光卡片 + 官方 `$.ui.status(...)` 底部状态栏 + `Placed` 顶部状态条**三重原生联动方案，通过严格 `--strict` 零错误零告警校验！

---

### 第五步：自制专属 Mod 与专属可点击伙伴 *(100% 更新安全不丢失！)*

不管是鼠标点选调色，还是直接在聊天框用中文跟 Claude 说一句话，都能零门槛做出专属主题与双姿态可点击伙伴（**免手动 `/aurora reload`、免重启客户端**）：

<p align="center">
  <img src="docs/v5/create-mode.png" alt="可视化 Create / Edit Mod 创作模式：6 大基底风格、7 色实时色板、Surprise Mix 随机灵感与一键 Save Mod" width="96%" />
</p>

- **玩法 A — 可视化 `✦ Create` 模式（点击 `[✦ Create]` 或输入 `/aurora create`）**：
  - 一键挑选设计基底（`Apple` / `Industrial` / `Pixel` / `Swiss` / `Phosphor` / `Nordic`），点击 7 色实时色板（`Cyan`、`Violet`、`Mint`、`Cobalt`、`Amber`、`Rose`、`Orange`）即刻预览改色，混搭 `Zone / Beam / Style / Buddy / Glass`，点 **`✦ Surprise Mix`** 抽随机配色灵感，最后点 **`Save Mod`** 直接保存至 `~/.claude/aurora-themes/my-aurora-N.json` 并立即生效！
- **玩法 B — 聊天一句话造 Mod / 造专属 Buddy（`.activate.json` 实时热生效）**：
  - **一句话造专属主题**：*"帮我做一个赛博雨夜青紫双色流光 Mod，只照亮对话框和运行中任务，现在直接启用。"*
  - **一句话造独立可点击 Buddy**：*"帮我画一只可爱的双姿态柴犬 / 招财猫可点击 Buddy，点击时眯眼摇尾巴，保存到独立伙伴库并立刻启用。"*
  - 内置 `create-aurora-theme` 技能会自动调用 `scripts/validate-theme.mjs` 校验 WCAG AA 对比度（0 问题）与 SVG 安全白名单（支持 `--buddy` 校验），写入用户目录并触发 `.activate.json` 当前会话秒级热生效！

<p align="center">
  <img src="docs/v4/chat-builder.gif" alt="在 Claude Code 对话中一句话生成自定义主题、自动通过 WCAG AA 校验并通过 .activate.json 即刻热启用" width="92%" />
</p>

> **更新安全用户目录保障（Update-Safe Guarantee）**
> - **用户自定义主题目录**：`~/.claude/aurora-themes/<id>.json` *（同时自动镜像备份至 `$.store`）*
> - **用户独立可点击伙伴目录**：`~/.claude/aurora-buddies/<id>.json` *（同时自动镜像备份至 `$.store`，可搭配任意预设使用！）*
>
> 上述两个目录均位于 `~/.claude/plugins/cache/` 插件缓存之外（内置路径护栏强制保护）。无论执行多少次 `claude plugin update` 或重装插件，**你创作的所有 Mod 与 Buddy 都稳如泰山、绝不被覆盖**！

---

## 10 套大师级精选设计风格 + 开箱即用示例库

100% 基于 **Claude Code 官方 Function Hooks、`Backdrop` 与 `Shader` API** 构建（零 `<script>`、全部 10 套预设通过 WCAG AA 对比度 `0 problems` 校验、完整适配系统 `prefers-reduced-motion` 减弱动态效果）：

| | | |
| :---: | :---: | :---: |
| <img src="docs/v4/apple-glass.gif" alt="Apple Liquid Glass" width="100%" /><br />**◉ Apple Liquid Glass** *(默认 · 苹果液态玻璃)*<br /><sub>深空钛灰玻璃 · Siri 棱镜流体边框光</sub> | <img src="docs/v4/braun-industrial.gif" alt="Braun Industrial" width="100%" /><br />**▣ Braun Industrial** *(博朗 / TE 工业硬件风)*<br /><sub>哑光炭黑金属 · 游标工程刻度 · 安全橙步进 LED</sub> | <img src="docs/v4/pixel-craft.gif" alt="Retro Pixel Craft" width="100%" /><br />**▦ Retro Pixel Craft** *(复古 8-Bit 像素风)*<br /><sub>锐利像素天际线 · 翡翠像素块步进跑马光</sub> |
| <img src="docs/v4/swiss-bauhaus.gif" alt="Swiss Editorial Light" width="100%" /><br />**⊞ Swiss Editorial Light** *(瑞士国际主义亮色)*<br /><sub>温润典藏网格纸 · 极细排版标尺 · 朱红精准信号</sub> | <img src="docs/v4/crt-phosphor.gif" alt="Phosphor Terminal" width="100%" /><br />**▸ Phosphor Terminal** *(复古荧光示波器终端)*<br /><sub>精密示波器刻度网格 · 荧光扫描轨迹</sub> | <img src="docs/v4/obsidian-eclipse.gif" alt="Obsidian Eclipse" width="100%" /><br />**☾ Obsidian Eclipse** *(静奢黑金日蚀)*<br /><sub>香槟鎏金日蚀弧光 · 克制高级暗色丝绒质感</sub> |
| <img src="docs/v4/kyoto-paper.gif" alt="Kyoto Washi Light" width="100%" /><br />**❀ Kyoto Washi Light** *(京都和纸亮色)*<br /><sub>日光白瓷和纸 · 水墨晕染樱粉丝绸微光</sub> | <img src="docs/v4/nordic-frost.gif" alt="Nordic Glacier Glass" width="100%" /><br />**❖ Nordic Glacier Glass** *(北欧冰川毛玻璃)*<br /><sub>极地灰蓝雾面玻璃 · 冰晶折射极静流光</sub> | <img src="docs/v4/linear-cyber.gif" alt="Linear Prism" width="100%" /><br />**◆ Linear Prism** *(Linear 极客棱镜)*<br /><sub>紫靛精密等轴网格 · 锐利双轨开发者流光</sub> |

> **可选第 10 套拓展包（`pokemon-volt`）**：上方 9 套主力设计风格默认 `core: "none"`、`companion: "none"`（不含动漫元素）。可随时输入 `/aurora pokemon` 开启第 10 套 **Pokémon Celestial** 拓展包。

### 开箱即用矢量主题与独立伙伴示例（[`examples/`](examples/)）

把仓库自带示例直接复制到你的更新安全用户目录中（随后点 `[◫ Mods]` / `[🐾 Buddies]` 或执行 `/aurora reload` 即可一键选用）：

- **[`examples/doubao-prism.json`](examples/doubao-prism.json)** &amp; **[`examples/buddies/doubao.json`](examples/buddies/doubao.json)** — **豆包 · Doubao Prism** 三色棱镜玻璃主题 + 独立双姿态可点击 **豆包 Buddy**
- **[`examples/deepseek-abyss.json`](examples/deepseek-abyss.json)** &amp; **[`examples/buddies/deepseek.json`](examples/buddies/deepseek.json)** — **DeepSeek · Abyss** 深海钴蓝主题 + 独立双姿态可点击 **DeepSeek 蓝鲸 Buddy**
- **[`examples/lucario-aura.json`](examples/lucario-aura.json)** — **Lucario Wave Aura** 深钴蓝赛博波导主题

```sh
mkdir -p ~/.claude/aurora-themes ~/.claude/aurora-buddies
cp examples/doubao-prism.json examples/deepseek-abyss.json examples/lucario-aura.json ~/.claude/aurora-themes/
cp examples/buddies/doubao.json examples/buddies/deepseek.json ~/.claude/aurora-buddies/
```

---

## `/aurora` 斜杠命令全表

所有配置、自定义资产与 Buddy 敲击次数均通过 `$.store` 跨重启自动持久化：

| 命令 | 功能说明 |
| --- | --- |
| `/aurora` | 展开 / 收起输入框上方的 **Aurora Studio 主面板**（别名：`studio`, `ui`, `toggle`, `open`, `close`） |
| `/aurora on \| off` | **全局总开关** — 一键彻底关闭 Mod（`$.theme.clear()`，零后台开销）或随时重新开启 |
| `/aurora mods` | 打开分页 **`◫ Mod Library`**（支持 `All / Built-in / ★ My Mods / Dark / Light` 筛选；别名：`themes`, `library`, `presets`） |
| `/aurora buddies` | 打开 **`🐾 Buddy Gallery` 伙伴画廊**（一键选内置或 `~/.claude/aurora-buddies/` 自定义伙伴、查看里程碑阶位；别名：`buddy`, `companions`, `pets`） |
| `/aurora settings` | 打开 **`⚙ Style &amp; Motion`** 图层与动效细调面板（别名：`style`, `motion`, `fx`） |
| `/aurora create [想法]` | 打开可视化 **`✦ Create / Edit` 创作面板**（别名：`make`, `build`） |
| `/aurora pane` | 通过 `$.ui.open` 在独立侧边面板中打开工作台（别名：`panel`, `sidebar`） |
| `/aurora tap [reset]` | 拍打当前 **Buddy**（+1 弹跳、冲击波、LED 计数及 10/100/200/500 里程碑祝贺），传 `reset` 清零计数（别名：`pet`, `bongo`, `boop`） |
| `/aurora eco [on\|off]` | 切换 **0fps 静态省电模式**（`speed: 'still'`, `glassBlur: 0px`；`/aurora eco off` 开启毛玻璃） |
| `/aurora <风格>` | 秒切任意风格（`apple`, `industrial`, `braun`, `pixel`, `swiss`, `phosphor`, `crt`, `obsidian`, `linear`, `kyoto`, `light`, `nordic`, `pokemon` 或自定义 ID） |
| `/aurora set <项> <值>` | 单独微调某一项图层（`zone`, `beam`, `sky`, `companion`, `core`, `speed`, `blur`, `opacity`, `reactive`, `fx.<图层>` 或 `#RRGGBB` 颜色） |
| `/aurora save <id> [名称]` | 将当前混搭保存到 `$.store` 并导出至 `~/.claude/aurora-themes/<id>.json` |
| `/aurora delete <id>` | 删除已保存的自定义主题（别名：`rm`, `remove`） |
| `/aurora delete-buddy <id>` | 删除已保存的独立自定义伙伴（别名：`rm-buddy`） |
| `/aurora reload` | 手动重新扫描 `~/.claude/aurora-themes/*.json` 与 `~/.claude/aurora-buddies/*.json`（聊天生成时由 `.activate.json` 自动触发） |
| `/aurora test <状态>` | 预览实时联动状态：`working` · `tool` · `waiting` · `error` |
| `/aurora export` / `import <json>` | 导出单行分享口令，或一键导入配置片段 / 完整自定义主题 JSON |
| `/aurora list` / `/aurora reset` | 查看当前生效配置、里程碑阶位与已安装清单，或一键恢复默认设置 |

<details>
<summary><strong>展开查看 <code>/aurora set</code> 支持的全部键名与可选值</strong></summary>

- **`enabled`** *(别名 `power`, `on`)*：`on` | `off`
- **`zone`** *(别名 `glow`, `glowZone`, `target`)*：`composer-tasks` | `composer` | `tasks` | `frame` | `all` | `off`
- **`fx.background` / `fx.composer` / `fx.sidebar` / `fx.buddy`** *(也可直接在主页第三行点按钮切换)*：`on` | `off`
- **`beam`**：`liquid` | `industrial` | `pixel` | `swiss` | `phosphor` | `frost` | `cyber` | `aurora` | `pulse` | `minimal` | `off`
- **`sky`** *(背景氛围)*：`apple` | `industrial` | `pixel` | `swiss` | `phosphor` | `nordic` | `calm` | `cybergrid` | `aurora` | `starfall`
- **`companion`** *(别名 `buddy`, `pet`)*：`none` | `bongocat` | `pikachu` | `umbreon` | `gengar` | `eevee` | `custom` | `<任意 ~/.claude/aurora-buddies/ 伙伴 id>`
- **`core`** *(可选拓展包)*：`none` | `pokeball` | `masterball` | `greatball` | `ultraball`
- **`speed`**：`calm`（默认低内存） | `normal` | `hyper` | `still`（0fps 静态省电）
- **`blur`**：`0`–`32`（默认 `0` 节省 GPU 显存）
- **`opacity`**：`0.20`–`0.88` 或 `20%`–`88%`
- **`reactive`**：`on` | `off`
- **自定义 Hex 颜色**：`accent` / `beamPrimary` / `beamSecondary` / `waitingColor` / `surface` / `tint`（传 `#RRGGBB` 或 `clear` 清除）

</details>

---

## 常见问题排查（FAQ）

<details open>
<summary><strong>1. 为什么刚新建一个空白标签页（还没发过消息）时没看到快捷栏？</strong></summary>

Claude Desktop 会在会话初始化触发 `session.start` 时挂载 `Placed` 快捷栏卡片。如果你刚打开一个尚未初始化的全新空白标签页，只需在输入框敲一下 **`/aurora`**（支持 `immediate: true` 即时执行，无需消耗对话额度！）或发送第一条消息，常驻快捷栏就会立刻出现在输入框上方。任何时候也可以输入 **`/aurora pane`** 打开独立侧边控制栏。
</details>

<details>
<summary><strong>2. 为什么发布了新版本，执行 <code>claude plugin update</code> 却提示已是最新？</strong></summary>

Claude Code 会在本地缓存插件市场（Marketplace）的 Git 索引。升级时请务必按顺序执行**两条命令**先拉取最新索引，再更新插件，最后**彻底退出并重开 Claude Desktop**：

```sh
claude plugin marketplace update claude-aurora-mod
claude plugin update aurora-studio@claude-aurora-mod
```
</details>

<details>
<summary><strong>3. 升级或重装插件会把我自己做的主题和 Buddy 删掉吗？</strong></summary>

**绝对不会。** 自定义主题存放在 `~/.claude/aurora-themes/*.json`，独立自定义伙伴存放在 `~/.claude/aurora-buddies/*.json`（且同步备份在 `$.store`），完全独立于 `~/.claude/plugins/cache/` 缓存目录之外。
</details>

<details>
<summary><strong>4. 长时间开着多个窗口写代码，怎么把内存与 GPU 占用降到最低？</strong></summary>

- 插件开箱即处于**默认低内存模式（`glassBlur: 0px`, `speed: 'calm'`）**，默认关闭全屏高斯模糊显存纹理。
- 内置零拷贝 64-bit FNV-1a 场景指纹、4 项 LRU OKLab 调色板缓存、只读工具跳过磁盘探测（减少约 75% 轮次内 I/O）以及 `session.stop` 缓存自动回收。
- 想要 **0% 动画开销**：点一下主页的 **`[Eco]`**（`/aurora eco`）。想临时 **0% 插件开销**：点一下 **`[● ON]`**（`/aurora off`）。
</details>

---

## 零安装浏览器交互预览台（[`preview.html`](preview.html)）

克隆或下载仓库后直接用任意浏览器双击打开 [`preview.html`](preview.html)，无需安装即可在线交互体验 **v3.7.0 常驻快捷栏**、**三行主页（`Bg / Chat / Sidebar / Buddy` 独立开关）**、**`◫ Mod Library`**（预载豆包与 DeepSeek 主题）、**`🐾 Buddy Gallery`**（内置 Bongo Cat / 豆包 / DeepSeek 伙伴）、鼠标直点 **`10 / 100 / 200 / 500` 四阶里程碑庆典烟花**、**PowerTools 运行任务流光**及 **Chat-to-Mod** 实时合成演示！

---

## 本地开发与严格校验

```sh
claude plugin validate --strict --profile directory mods/aurora-studio
claude plugin validate --strict .
claude plugin test mods/aurora-studio
node mods/aurora-studio/tests/validate-theme.test.mjs
node scripts/build-preview.mjs
uvx --with playwright python3 scripts/record-showcase.py
```

---

## 开源协议（License）

[MIT](LICENSE) — 社区开源 Mod，与 Anthropic、Apple、Braun、ByteDance、DeepSeek 或 Nintendo / The Pokémon Company 无官方隶属关系。
