<div align="center">
  <img src="mods/pokemon-aurora/.claude-plugin/icon.png" width="84" height="84" alt="Pokémon Aurora Studio Icon" />
  <h1>Pokémon Aurora Studio</h1>
  <p><strong>仿 Agy-Powertools 风格的 Claude Desktop 动态流光主题引擎 · 宝可梦动漫画风</strong></p>
  <p>6 套暗/亮色 WCAG AA 预设 · 7 大维度实时自由混搭 · 4 态实时响应 · 输入框上方 <code>/aurora</code> 调色条 · 自定义 JSON/SVG 热重载 · AI 对话造主题</p>
  <p>
    <img src="https://img.shields.io/badge/Claude%20Desktop-2.1.325%2B-38bdf8?style=flat-square" alt="Claude Desktop 2.1.325+" />
    <img src="https://img.shields.io/badge/Platform-macOS%20%7C%20Windows%20%7C%20Linux-6366f1?style=flat-square" alt="Platform" />
    <img src="https://img.shields.io/badge/License-MIT-22c55e?style=flat-square" alt="MIT License" />
    <img src="https://img.shields.io/badge/Tests-20%2F20%20Passing-10b981?style=flat-square" alt="Tests" />
  </p>
</div>

<p align="center">
  <a href="docs/demo.mp4">
    <img src="docs/demo.gif" alt="Pokémon Aurora Studio — Live Theme Switching, 4-State Reactivity & Visual Studio Demo" width="100%" />
  </a>
  <br />
  <sub>实时切换暗/亮预设、4 态流光响应与图层混搭演示（点击可查看 <a href="docs/demo.mp4">1120p 高清原版 MP4</a>）</sub>
</p>

---

## 6 套内置动态预设（暗色 + 亮色，全部 WCAG AA 零告警）

每个预设都由 **仿 Agy-Powertools 四周流光光带** + **全息精灵球能量核心** + **宝可梦动漫剪影** + **动态夜空/樱花氛围** 4 个独立图层组合而成，纯 CSS 硬件加速、零 `<script>`、支持 `prefers-reduced-motion`：

| | | |
| :---: | :---: | :---: |
| <img src="docs/pikachu-aurora.gif" alt="Pikachu Aurora" width="100%" /><br />**⚡ Pikachu Aurora**（默认暗色）<br /><sub>极光流光 · 精灵球 · 皮卡丘</sub> | <img src="docs/gengar-neon.gif" alt="Gengar Phantom Neon" width="100%" /><br />**◆ Gengar Neon**（赛博暗色）<br /><sub>霓虹角标 · 大师球 · 耿鬼</sub> | <img src="docs/rayquaza-emerald.gif" alt="Rayquaza Sky Aurora" width="100%" /><br />**✦ Rayquaza Emerald**（翡翠暗色）<br /><sub>极光苍穹 · 高级球 · 流星雨</sub> |
| <img src="docs/charizard-ember.gif" alt="Charizard Ember" width="100%" /><br />**▲ Charizard Ember**（炽焰暗色）<br /><sub>炽焰双脉冲 · 超级球 · 余烬</sub> | <img src="docs/umbreon-moonlight.gif" alt="Umbreon Eclipse" width="100%" /><br />**☾ Umbreon Moonlight**（极简暗色）<br /><sub>月环微光 · 高级球 · 月亮伊布</sub> | <img src="docs/sylveon-pastel.gif" alt="Sylveon Sakura Light" width="100%" /><br />**❀ Sylveon Pastel**（**亮色模式 ☀**）<br /><sub>樱花粉蓝极光 · 精灵球 · 伊布</sub> |

---

## 4 态实时流光响应（Working / Tool / Waiting / Error）

<p align="center">
  <img src="docs/states-reactive.gif" alt="4-State Reactive Showcase: Working, Tool Surge, Waiting Capture Burst, Error Crimson Pulse" width="88%" />
</p>

- **⚡ Working（工作中）**：四周仿 Agy-Powertools 极光流光顺时针匀速流转，精灵球能量核心稳定充能。
- **⚙ Tool Surge（调用工具超频）**：执行命令或工具期间光带与能量环自动提速超频。
- **★ Waiting（完成 / 等待权限确认）**：四周流光切换为**皮卡丘琥珀金脉冲**，精灵球触发经典**收服摇晃**并迸发金色三连星芒与电火花！
- **▲ Error（工具报错 / 中断）**：即时触发绯红警示波纹，结束后自动恢复。

---

## 为什么比传统主题 Mod 自由度更高、用起来更方便？

| 维度 | 传统整包主题 Mod（如 `claude-desktop-themes`） | **Pokémon Aurora Studio** |
| --- | --- | --- |
| **底层机制 & 平台** | 依赖非官方扩展 + CSS 注入，不支持 Linux | **100% 官方 Claude Code Function Hooks & `Backdrop` API**，原生支持 **macOS / Windows / Linux** |
| **定制自由度** | 整包预设切换为主 | **7 大维度独立自由混搭**：6 套预设 × 5 种流光 × 5 种精灵球 × 5 种伙伴 × 4 种天空 × 磨砂模糊/透明度 × 4 档速度 + 任意 Hex 改色 + 安全过滤 `customSvg` |
| **交互与分享** | 需记命令或手工改本地配置 | **双端可视化**：会话内 `/aurora` 弹出 **AbovePrompt 切换条**；浏览器打开 `preview.html` 拖滑块调好后**一键复制 `/aurora import ...`** 或导出 `.json` 分享 |
| **扩展方式** | 静态文件维护 | `~/.claude/aurora-themes/*.json` **免重启 `/aurora reload` 热重载** + `/aurora save <id>` + 内置 **`create-aurora-theme` AI 生成技能** |

---

## 一键安装到 Claude Desktop

> 环境要求：Claude Code `2.1.325+`（Claude Desktop 的 **Code** 标签页）。

### 方式一：Claude Desktop 图形界面安装（推荐）

1. 打开 **Claude Desktop** → **Settings → Plugins**
2. 点击 **Add → Add marketplace**
3. 输入仓库地址：`https://github.com/NingyuSUN/pokemon-aurora-studio.git`
4. 安装 **`pokemon-aurora`**，重启 Claude Desktop，在 Code 标签页发一条消息即刻生效！

### 方式二：命令行一键安装

```sh
claude plugin marketplace add NingyuSUN/pokemon-aurora-studio
claude plugin install pokemon-aurora@pokemon-aurora-mods
```

### 方式三：克隆后免配置临时试用

```sh
git clone https://github.com/NingyuSUN/pokemon-aurora-studio.git
claude --plugin-dir ./pokemon-aurora-studio/mods/pokemon-aurora
```

---

## 上手即用：`/aurora` 命令与可视化调色台

安装后在 Claude Desktop 会话中直接输入（所有更改通过 `$.store` 自动持久化，重启不丢失）：

| 命令 | 作用 |
| --- | --- |
| `/aurora` | 打开 / 关闭输入框上方的 **Aurora Studio 可视化切换条** |
| `/aurora <预设名>` | 秒切预设（支持简写：`pikachu` / `gengar` / `rayquaza` / `charizard` / `umbreon` / `sylveon` / `light` / `dark` 或自定义 ID） |
| `/aurora set <项> <值>` | 单独微调任意图层，不覆盖其他配置 |
| `/aurora save <id> [名称]` | 保存当前混搭（持久化到插件 Store 并写入 `~/.claude/aurora-themes/<id>.json`） |
| `/aurora delete <id>` | 删除已保存的自定义主题（别名 `rm` / `remove`） |
| `/aurora reload` | 免重启热重载 `~/.claude/aurora-themes/*.json` |
| `/aurora test <状态>` | 实时预览：`working` / `tool` / `waiting` / `error` |
| `/aurora export` | 导出单行分享命令 `/aurora import ...` |
| `/aurora import <json>` | 一键导入配置 JSON 或完整自定义主题 JSON（如 [`examples/lucario-aura.json`](examples/lucario-aura.json)） |
| `/aurora list` / `/aurora reset` | 查看当前配置与清单 / 一键恢复默认 |

<details>
<summary><strong>展开查看 <code>/aurora set</code> 支持的全部自由度参数</strong></summary>

- **`beam`**：`aurora` | `pulse` | `cyber` | `minimal` | `off`
- **`core`**：`pokeball` | `masterball` | `greatball` | `ultraball` | `none`
- **`companion`**：`pikachu` | `umbreon` | `gengar` | `eevee` | `none`
- **`sky`**：`aurora` | `starfall` | `cybergrid` | `calm`
- **`speed`**：`calm` | `normal` | `hyper` | `still`（静止省电）
- **`blur`**：`0`–`32`（磨砂模糊像素）
- **`opacity`**：`0.20`–`0.88` 或 `20%`–`88%`（毛玻璃透明度）
- **`reactive`**：`on` | `off`（开关状态联动动画）
- **自定义 Hex 配色**：`accent` / `beamPrimary` / `beamSecondary` / `waitingColor` / `surface` / `tint`（传 `#RRGGBB` 或 `clear` 清除）

</details>

---

## AI 一句话定制专属主题 & 浏览器调色台

1. **AI 造主题（内置 `create-aurora-theme` Skill）**：直接对 Claude 说 *"帮我做一个初音未来赛博流光主题"* 或 *"做一个路卡利欧波导主题"*，Claude 会自动生成通过对比度校验的 JSON（可选带安全矢量 `customSvg` 图层）并写入 `~/.claude/aurora-themes/`，执行 `/aurora reload` 即可免重启启用。
2. **浏览器零安装调色台**：下载仓库后直接双击打开根目录的 [`preview.html`](preview.html)，拖滑块/取色器实时预览，点击 **「复制 `/aurora` 命令」** 粘贴进 Claude Desktop 即可一键同步。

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

[MIT](LICENSE) — 社区开源 Mod，与 Anthropic 或 The Pokémon Company 无官方隶属关系。
