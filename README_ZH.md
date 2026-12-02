<div align="center">
  <img src="mods/pokemon-aurora/.claude-plugin/icon.png" width="84" height="84" alt="Claude Aurora Mod Icon" />
  <h1>Claude Aurora Mod</h1>
  <p><strong>给 Claude Desktop 打造的动态流光 &amp; 电影级主题 Mod 引擎</strong></p>
  <p>仿 Agy-Powertools 液态棱镜流光边框 · 6 套高级暗/亮色主题（黑金月蚀 / 极境翡翠 / 紫晶霓虹 / 熔金绯阳 / 樱雪瓷白 / 宝可梦可选）· 7 维实时自由混搭 · 4 态响应 · 输入框上方 <code>/aurora</code> 切换条 · AI 一句话造主题</p>
  <p>
    <a href="README.md">English</a> | <strong>简体中文</strong>
  </p>
  <p>
    <img src="https://img.shields.io/badge/Claude%20Desktop-2.1.325%2B-60a5fa?style=flat-square" alt="Claude Desktop 2.1.325+" />
    <img src="https://img.shields.io/badge/Platform-macOS%20%7C%20Windows%20%7C%20Linux-818cf8?style=flat-square" alt="Platform" />
    <img src="https://img.shields.io/badge/License-MIT-34d399?style=flat-square" alt="MIT License" />
    <img src="https://img.shields.io/badge/Tests-20%2F20%20Passing-10b981?style=flat-square" alt="Tests" />
  </p>
</div>

<p align="center">
  <a href="docs/v2/demo.mp4">
    <img src="docs/v2/demo.gif" alt="Claude Aurora Mod — 实时切换主题、4 态流光响应与 Studio 调色台演示" width="100%" />
  </a>
  <br />
  <sub>实时切换暗/亮预设、4 态流光响应与图层混搭演示（点击可查看 <a href="docs/v2/demo.mp4">1120p 高清原版 MP4</a>）</sub>
</p>

---

## 6 套电影级内置主题（极简奢华 / 赛博 / 动漫 / 宝可梦自由选）

全部基于 **Claude Code 官方 Function Hooks & `Backdrop` API**（零 `<script>`、纯 CSS 硬件加速、WCAG AA 对比度零告警、支持 `prefers-reduced-motion`）。**精灵球能量核心与宝可梦动漫剪影均为独立可选图层**，一键可关闭切换为纯粹的黑金月蚀 / 极光极简风：

| | | |
| :---: | :---: | :---: |
| <img src="docs/v2/umbreon-moonlight.gif" alt="Obsidian Eclipse" width="100%" /><br />**☾ Obsidian Eclipse**（极简黑金）<br /><sub>月蚀鎏金 · 湖面倒影 · 极简微光</sub> | <img src="docs/v2/pikachu-aurora.gif" alt="Celestial Volt" width="100%" /><br />**⚡ Celestial Volt**（星穹电光 · Pokémon）<br /><sub>丝绸极光 · 镜面精灵球 · 皮卡丘</sub> | <img src="docs/v2/gengar-neon.gif" alt="Obsidian Amethyst" width="100%" /><br />**◆ Obsidian Amethyst**（暗夜紫晶）<br /><sub>赛博地平线 · 大师球 · 耿鬼</sub> |
| <img src="docs/v2/rayquaza-emerald.gif" alt="Nordic Jade Aurora" width="100%" /><br />**✦ Nordic Jade**（极境翡翠）<br /><sub>深海极光 · 双尾彗星雨 · 高级球</sub> | <img src="docs/v2/charizard-ember.gif" alt="Crimson Sol" width="100%" /><br />**▲ Crimson Sol**（熔金绯阳）<br /><sub>黑曜火山 · 熔金双脉冲 · 超级球</sub> | <img src="docs/v2/sylveon-pastel.gif" alt="Sakura Alabaster Light" width="100%" /><br />**❀ Sakura Alabaster**（**亮色模式 ☀**）<br /><sub>樱雪瓷白 · 飘落樱瓣 · 伊布丝带</sub> |

---

## 4 态实时流光响应（Working / Tool / Waiting / Error）

<p align="center">
  <img src="docs/v2/states-reactive.gif" alt="4 态实时响应：Working、Tool Surge、Waiting 琥珀金星芒、Error 绯红波纹" width="88%" />
</p>

- **⚡ Working（工作中）**：三层液态棱镜流光沿窗口边缘顺时针流转，底部输入框同步扫光。
- **⚙ Tool Surge（调用工具超频）**：执行工具或命令期间流光与星象环自动提速超频。
- **★ Waiting（完成 / 等待确认）**：边缘流光切换为**香槟琥珀金脉冲**，提醒你回来查看结果或审批权限（开启精灵球核心时同步触发经典收服摇晃与三连金星爆发）。
- **▲ Error（工具报错 / 中断）**：即时触发绯红警示波纹，结束后自动恢复。

---

## 为什么自由度更高、用起来更方便？

| 维度 | 传统整包主题 Mod（如 `claude-desktop-themes`） | **Claude Aurora Mod** |
| --- | --- | --- |
| **底层机制 & 跨平台** | 依赖非官方扩展 + CSS 注入，不支持 Linux | **100% 官方 Function Hooks & `Backdrop` API**，原生支持 **macOS / Windows / Linux**，通过 `--strict --profile directory` 0 警告校验 |
| **风格与自由度** | 整包预设切换为主 | **极简黑金 / 极光 / 赛博 / 樱花 / 宝可梦一网打尽，7 维独立混搭**：6 套预设 × 5 种流光 × 4 种天空氛围 × 5 种可选核心 × 5 种可选伙伴 × 磨砂模糊/透明度 × 任意 Hex 改色 + 安全过滤 `customSvg` |
| **上手与分享** | 需记命令或手工改本地文件 | **双端可视化**：会话内 `/aurora` 弹出 **AbovePrompt 切换条**；浏览器打开 `preview.html` 拖滑块调好后**一键复制 `/aurora import ...`** 或导出 `.json` 分享 |
| **AI 造主题 & 热重载** | 静态文件维护 | `~/.claude/aurora-themes/*.json` **免重启 `/aurora reload` 热重载** + `/aurora save <id>` + 内置 **`create-aurora-theme` AI 技能** |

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
| `/aurora` | 打开 / 关闭输入框上方的 **Aurora Studio 可视化切换条** |
| `/aurora <预设名>` | 秒切预设（支持简写：`eclipse` / `minimal` / `celestial` / `pikachu` / `amethyst` / `jade` / `crimson` / `sakura` / `light` / `dark` 或自定义 ID） |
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

- **`beam`**：`aurora` | `pulse` | `cyber` | `minimal` | `off`
- **`sky`**：`aurora`（丝绸极光） | `starfall`（彗星雨） | `cybergrid`（赛博地平线） | `calm`（黑金月蚀）
- **`core`**：`none`（纯极简） | `pokeball` | `masterball` | `greatball` | `ultraball`
- **`companion`**：`none`（纯极简） | `pikachu` | `umbreon` | `gengar` | `eevee`
- **`speed`**：`calm` | `normal` | `hyper` | `still`（静止省电）
- **`blur`**：`0`–`32`（磨砂模糊像素）
- **`opacity`**：`0.20`–`0.88` 或 `20%`–`88%`（毛玻璃透明度）
- **`reactive`**：`on` | `off`（开关状态联动动画）
- **自定义 Hex 配色**：`accent` / `beamPrimary` / `beamSecondary` / `waitingColor` / `surface` / `tint`（传 `#RRGGBB` 或 `clear` 清除）

</details>

---

## AI 一句话定制专属主题 & 浏览器调色台

1. **AI 造主题（内置 `create-aurora-theme` Skill）**：直接对 Claude 说 *"帮我做一个京都夜樱暗色流光主题"* 或 *"做一个初音未来赛博流光主题"*，Claude 会自动生成通过对比度校验的 JSON（可选带安全矢量 `customSvg` 图层）并写入 `~/.claude/aurora-themes/`，执行 `/aurora reload` 即可免重启启用。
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
