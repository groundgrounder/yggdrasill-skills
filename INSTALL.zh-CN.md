<p align="right"><sub><a href="INSTALL.md">English</a></sub></p>

# Yggdrasill 技能安装手册

## 适用说明

本手册面向具备终端执行与文件读写能力的 AI Agent（如 Antigravity, Claude Code, Codex, Cursor），用于协助用户安装 Yggdrasill 官方技能集与配套 `ygg` 命令行工具。整个过程仅做非破坏性检查与文件安装，开始前先按用户需求确定安装范围，再按顺序执行下列步骤。

## 安装范围

用户未指定范围时，默认安装**全套技能**。若用户对范围表示不确定，可先简短确认是否只需安装部分板块，再执行安装。多组场景可合并去重后一次安装。

| 用户场景 | 安装组合 | 对应技能 ID（`skills/<id>/`） |
|---|---|---|
| 默认全套 | 全套 | `ygg-guide`, `ygg-read`, `ygg-foundation`, `ygg-entries`, `ygg-skeleton`, `ygg-profile`, `ygg-scenes`, `ygg-edit`, `ygg-map`, `ygg-play`, `ygg-novel`, `ygg-migrate`, `ygg-theme`, `ygg-pack`, `ygg-playtest`, `ygg-canonize` |
| 只装写作 | 写作 | `ygg-novel` |
| 只装扮演 | 扮演 | `ygg-play` |
| 只装写作与扮演 | 写作扮演协同 | `ygg-novel`, `ygg-play` |
| 只装世界构筑 | 世界构筑 | `ygg-guide`, `ygg-read`, `ygg-foundation`, `ygg-entries`, `ygg-skeleton`, `ygg-profile`, `ygg-scenes`, `ygg-edit`, `ygg-map`（日常局部修订可单装 `ygg-edit`，空间测距与底图可单装 `ygg-map`） |
| 扩展酒馆角色卡 | SillyTavern 适配 | `ygg-migrate`, `ygg-theme`, `ygg-pack`, `ygg-playtest`, `ygg-canonize` |

表内技能与仓根 [`catalog.json`](catalog.json) 登记清单一致；常见自然语言需求（如「只安装写作和扮演技能」「只安装写作技能」「只安装世界构筑技能」「只安装空间地图技能」「同时安装 SillyTavern 适配技能」）直接按上表映射到对应 `skills/ygg-*` 目录。

## 命令行工具

1. **核对 Node.js 版本**：先运行 `node -v`，确认当前环境满足 **Node.js >= 20**。若未安装 Node.js 或主版本号低于 20，先停止后续步骤，提示用户升级 Node.js 后再继续。
2. **检查现有版本**：运行 `ygg --version`，正常输出形如 `yggdrasill 1.0.3`。解析其中的语义版本号，并与仓根 [`catalog.json`](catalog.json) 中的 `compatibleEngineRange`（当前为 **`>=1.0.3`**）比对：仅当命令可用且已安装版本号 >= `1.0.3` 时，才跳过命令行安装，直接进入技能安装步骤；若未安装 `ygg`、命令执行失败，或已安装版本低于 `1.0.3`（例如旧版 `0.8.1` 缺少 `ygg novel` 子命令），不得跳过，必须执行下一步安装或升级。如需 MCP 服务接入（`ygg mcp`），需 `Yggdrasill >= 1.3.0`。
3. **安装升级工具**：按系统环境选择对应命令；首次安装与旧版覆盖升级使用同一命令。

   ```sh
   # 通用方式（macOS, Linux, Windows）
   npm install -g github:groundgrounder/Yggdrasill

   # NixOS 或 Nix 环境（首次安装）
   nix profile add github:groundgrounder/Yggdrasill#ygg
   ```

   - 旧版来自本地克隆仓库的 `npm link` 时，先在原仓库拉取最新 `main` 后执行 `npm ci && npm link`，或执行上述 npm 全局安装命令覆盖。
   - NixOS 或 Nix 环境已装旧版时，执行 `nix profile upgrade` 升级对应条目，或通过 `nix profile list` 查明旧条目后移除重装。

4. **打包依赖例外**：仅当用户需要运行 `ygg pack` 打包 SillyTavern 角色卡（依赖主仓 `devDependencies` 中的 `esbuild`）时，再克隆 `https://github.com/groundgrounder/Yggdrasill`，在仓库根目录执行 `npm ci && npm link`。
5. **只装通读例外**：若用户仅安装 `ygg-read` 且明确跳过命令行工具，可跳过本节并在核验汇报中写明未安装 `ygg`。

## 技能安装

### 优先方式

优先使用 `npx skills add` 安装。根据用户意图决定装到当前作品目录，还是全局技能目录（命令支持时可附 `-g`）。

```sh
# 安装全套技能（默认）
npx skills add groundgrounder/yggdrasill-skills

# 按需选装（示例：写作扮演协同）
npx skills add groundgrounder/yggdrasill-skills \
  --skill ygg-novel \
  --skill ygg-play
```

按需选装其他组合时，将上表对应的技能 ID 逐项追加为 `--skill <id>` 参数。

### 手动回退

当环境缺少 `npx skills`、交互菜单在当前终端阻塞或宿主使用自定义技能目录时，改用浅克隆加完整目录复制：

1. **浅克隆临时副本**：执行 `git clone --depth 1 https://github.com/groundgrounder/yggdrasill-skills.git <临时目录>`。
2. **复制完整技能目录**：将选中的每个 `skills/ygg-*` **完整目录**（包含 `SKILL.md` 及该目录自带的 `references/`, `scripts/` 子目录，切勿只复制单个文件）复制到下表对应的宿主技能目录。
3. **清理临时副本**：复制完成后删除 `<临时目录>`。
4. **忽略共享参考目录**：仓内 `skills/shared/` 仅作仓库共享参考，每个 `skills/ygg-*` 已自包含所需参考文档与脚本，无需额外复制。

| 宿主环境 | 项目级技能目录 | 全局技能目录 |
|---|---|---|
| 通用（Antigravity, OpenCode, Codex 项目级） | `.agents/skills/` | `~/.agents/skills/` |
| Claude Code | `.claude/skills/` | `~/.claude/skills/` |
| Codex 全局 | — | `~/.codex/skills/` |

## 安装核验

1. **核验命令行工具**：运行 `ygg --version`，确认输出正常且版本号 **>= `1.0.3`**，满足 [`catalog.json`](catalog.json) 的 `compatibleEngineRange`。安装范围包含 `ygg-novel` 时，额外运行 `ygg novel --help` 并确认退出码为 `0`；包含 `ygg-play` 时，额外运行 `ygg play --help` 并确认退出码为 `0`（其中 `ygg norms` 与 `ygg novel config` 多预设与规范配置命令需 `Yggdrasill >= 1.2.0`，若已装版本低于 `1.2.0`，请重新运行全局安装或 `nix profile upgrade` 升级至最新正式版）；包含 `ygg-map` 时，额外运行 `ygg map --help` 并确认退出码为 `0`（`ygg map` 子命令需 `Yggdrasill >= 1.1.0`，若当前环境低于 `1.1.0` 且缺少 `ygg map`，请重新运行全局安装或 `nix profile upgrade` 升级至最新正式版）。仅装 `ygg-read` 且明确跳过命令行安装时，在此注明已跳过。
2. **核验技能文件**：检查目标技能目录下每个已选 `ygg-*/SKILL.md` 均已存在，并核对对应技能的 `references/`, `scripts/` 子目录已完整复制（各技能子目录清单见 [`catalog.json`](catalog.json) 中的 `hasReferences`, `hasScripts` 字段）。
3. **回报安装结果**：向用户简明列出已安装技能清单、安装位置与 `ygg` 版本号，并附 1–2 句起手使用示例（例如用 `ygg-guide` 梳理作品进度或选择起步路径，用 `ygg-novel` 写作，用 `ygg-play` 扮演）。若本次执行了旧版升级，顺带注明由旧版本升至新版本。
