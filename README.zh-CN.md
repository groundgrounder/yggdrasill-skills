<p align="right"><sub><a href="README.md">English</a></sub></p>

# yggdrasill-skills

Yggdrasill 官方 AI Agent 技能集，面向写作、扮演与世界书维护提供分板块独立技能与配套离线脚本。

在 Antigravity, Claude Code, Codex, Cursor 等外部 AI Agent 中发送下面这句话，即可由 Agent 完成官方技能集与 `ygg` 命令行工具安装：

```text
请阅读 https://github.com/groundgrounder/yggdrasill-skills 中的 INSTALL.zh-CN.md，为我安装 Yggdrasill 官方技能与 ygg 命令行工具。
```

按需选装时，在句尾补充场景即可（如「只安装写作和扮演技能」「只安装写作技能」「只安装世界构筑技能」「同时安装 SillyTavern 适配技能」）。供 AI Agent 读取的完整步骤与手动回退说明见 [`INSTALL.zh-CN.md`](INSTALL.zh-CN.md)（英文版见 [`INSTALL.md`](INSTALL.md)）。

所有技能按四大板块登记在机读清单 [`catalog.json`](catalog.json)（当前版本 `0.4.1`，兼容引擎 `>=1.0.3`；其中可选技能 `ygg-map` 的 `ygg map` 子命令需 `Yggdrasill >= 1.1.0`，`ygg norms` 与 `ygg novel config` 需 `Yggdrasill >= 1.2.0`，`ygg mcp` 需 `Yggdrasill >= 1.3.0`，权威英文磁盘协议与 `ygg migrate --to-english` 需 `Yggdrasill >= 1.4.1`）中。`catalog.json` 默认展示字段自 `0.4.0` 起为英文，并在 `i18n.zh` 中保留完整中文展示元数据供中文界面读取。外部 AI Agent 可按需安装单个技能或整套技能；主仓 [`groundgrounder/Yggdrasill`](https://github.com/groundgrounder/Yggdrasill) 客户端在构建阶段会将锁定版本的技能资产内置进应用，供内置 Agent 离线调用，无需额外配置命令行。

- **共享世界书**：写作（`ygg-novel`）与扮演（`ygg-play`）共用同一份本地世界书，既可从一句话灵感开始扮演并导出标准世界书，也可按分层流程搭建长篇世界观并反复推演分支。
- **SillyTavern 可选适配**：导入已有角色卡、定制外观、离线打包、检查打包卡与导入外部 `.jsonl` 聊天记录归入可选扩展板块，不介入日常写作或扮演。

---

## 技能总览

仓内共享速查（英文正本）见 [`skills/shared/tools-and-checks.md`](skills/shared/tools-and-checks.md) 与 [`skills/shared/writing-redlines.md`](skills/shared/writing-redlines.md)，完整目录与流程速览见 [`skills/README.md`](skills/README.md)。每个 `skills/ygg-*` 目录均包含自身所需的参考文档与脚本，可脱离仓库单独安装运行。

### 1. 世界构筑（`worldbuilding`）

从零搭建或整理作品设定，建立角色、地点与事件脉络，兼顾轻量原创起步与大型改编作品的 `0→4b` 分层构筑（`ygg-map` 为可选空间地图技能）。

| Skill | 名称 | 职责 | 入口 |
|---|---|---|---|
| `ygg-guide` | 创作引导 | 检查当前作品进度与缺口，引导选择合适的起步或整理步骤 | [`skills/ygg-guide/SKILL.md`](skills/ygg-guide/SKILL.md) |
| `ygg-read` | 资料通读 | 通读长篇素材或大纲，整理人物、地点、势力与时间清单 | [`skills/ygg-read/SKILL.md`](skills/ygg-read/SKILL.md) |
| `ygg-foundation` | 基础设定 | 建立作品纪年、规则分类、常用变量与世界概况等基础文件 | [`skills/ygg-foundation/SKILL.md`](skills/ygg-foundation/SKILL.md) |
| `ygg-entries` | 公共条目 | 整理地点、势力、物品与能力等公共条目，保持一物一文件 | [`skills/ygg-entries/SKILL.md`](skills/ygg-entries/SKILL.md) |
| `ygg-skeleton` | 故事骨架 | 搭建角色分组、事件因果关系、故事线与开局方案 | [`skills/ygg-skeleton/SKILL.md`](skills/ygg-skeleton/SKILL.md) |
| `ygg-profile` | 角色档案 | 按阶段编写角色基本信息与人物关系，保持当前阶段视角一致 | [`skills/ygg-profile/SKILL.md`](skills/ygg-profile/SKILL.md) |
| `ygg-scenes` | 事件正文 | 补充事件详细经过、人物位置与经典对白，完善场景细节 | [`skills/ygg-scenes/SKILL.md`](skills/ygg-scenes/SKILL.md) |
| `ygg-edit` | 局部修订 | 按改动影响范围局部修改既有设定或正文，并执行必要校验 | [`skills/ygg-edit/SKILL.md`](skills/ygg-edit/SKILL.md) |
| `ygg-map`（可选） | 空间地图 | 规划物理尺度、地点坐标与通道，测距核验并绘制对齐的静态安全 SVG 底图 | [`skills/ygg-map/SKILL.md`](skills/ygg-map/SKILL.md) |

### 2. 扮演（`play`）

供外部命令行与外部独立 MCP 环境按世界设定推进互动剧情，同步更新角色位置与事件状态。Yggdrasill 客户端已内置独立的「扮演」工作台模块，因此客户端内的 AI 助手会自动屏蔽 `ygg-play`。

| Skill | 名称 | 职责 | 入口 |
|---|---|---|---|
| `ygg-play` | 扮演 | 开始自由互动扮演，支持中途撤销改动、同步状态与续写章节 | [`skills/ygg-play/SKILL.md`](skills/ygg-play/SKILL.md) |

### 3. 写作（`novel`）

按章与故事线推进正文写作，检查设定冲突并导出成书。

| Skill | 名称 | 职责 | 入口 |
|---|---|---|---|
| `ygg-novel` | 写作 | 编排章节与分支故事线，按当前角色视角续写、检查并导出 | [`skills/ygg-novel/SKILL.md`](skills/ygg-novel/SKILL.md) |

### 4. SillyTavern 适配（`sillytavern`，可选扩展）

可选扩展，用于导入已有 SillyTavern 角色卡、定制外观、打包检查与导入聊天记录。

| Skill | 名称 | 职责 | 内置脚本 | 入口 |
|---|---|---|---|---|
| `ygg-migrate` | 角色卡迁移 | 将已有角色卡或独立世界书拆解整理为当前作品设定目录 | `scripts/unpack-card.mjs` | [`skills/ygg-migrate/SKILL.md`](skills/ygg-migrate/SKILL.md) |
| `ygg-theme` | 外观定制 | 为导出角色卡配置界面配色与样式，并支持本地多端预览 | `scripts/theme-tool.mjs` | [`skills/ygg-theme/SKILL.md`](skills/ygg-theme/SKILL.md) |
| `ygg-pack` | 角色卡打包 | 确认卡面信息后离线打包角色卡文件，并核对输出完整性 | — | [`skills/ygg-pack/SKILL.md`](skills/ygg-pack/SKILL.md) |
| `ygg-playtest` | 角色卡检查 | 离线检查已打包的角色卡，验证触发条件与基础运行状态 | `scripts/mount-card.mjs` | [`skills/ygg-playtest/SKILL.md`](skills/ygg-playtest/SKILL.md) |
| `ygg-canonize` | 导入聊天记录 | 从外部聊天记录中提取新事件与人物变化，经确认后写入设定 | `scripts/extract-chat.mjs` | [`skills/ygg-canonize/SKILL.md`](skills/ygg-canonize/SKILL.md) |

---

## 安装方式

本仓库遵循通用 Agent Skills（`SKILL.md`）格式。外部 AI Agent 可直接按首屏的一句话提示词读取 [`INSTALL.zh-CN.md`](INSTALL.zh-CN.md) 完成 `ygg` 命令行工具与技能安装，未指定范围时默认安装全套技能。

### 场景选装

| 场景 | 技能范围 | 核心用途 |
|---|---|---|
| 全套 | 全部技能 | 覆盖世界构筑（含可选空间地图）、扮演、写作与 SillyTavern 适配全流程 |
| 仅写作 | `ygg-novel` | 管理 `<作品目录>/novel/`（兼容旧版 `<作品目录>/小说/`）下的章节与分支故事线，按当前角色视角续写正文，调用隔离子代理检查设定冲突并同步设定，导出为 Markdown, TXT 或 EPUB 3 文件 |
| 双引擎协同 | `ygg-novel`, `ygg-play` | 在写作与扮演间双向切换；卡文时用 `ygg novel play` 从当前章节开始扮演，推演出满意片段后再用 `ygg novel adapt` 整理为正式章节并同步回世界书 |
| 仅扮演 | `ygg-play` | 从零设定开始扮演、挂载既有世界书或成品卡、快转普通 SillyTavern 角色卡，并用 `ygg play export` 导出续章世界书 |
| 仅世界构筑 | 世界构筑 | 从零搭建或分层整理作品设定（含可选 `ygg-map`）；日常局部修订可单装 `ygg-edit`，空间测距与底图可单装 `ygg-map` |
| SillyTavern 适配 | SillyTavern 可选扩展 | 导入已有角色卡、定制外观、离线打包、检查打包卡与导入聊天记录 |

<details>
<summary>命令行手动安装</summary>

在终端手动安装需要 **Node.js >= 20**。

1. 安装 `ygg` 命令行工具：

   ```sh
   # 全局安装
   npm install -g github:groundgrounder/Yggdrasill

   # NixOS 或 Nix 环境
   nix profile add github:groundgrounder/Yggdrasill#ygg
   ```

   若环境已装旧版 `ygg`（低于 `1.0.3`），重新执行上述 npm 全局安装命令（或在 NixOS 与 Nix 环境执行 `nix profile upgrade`）即可升级至支持 `ygg novel` 等全部命令的当前版本。

   安装后可在任意作品目录调用 `ygg init`, `ygg check`, `ygg context`, `ygg if`, `ygg preview`, `ygg format`, `ygg tree`, `ygg play`, `ygg novel`, `ygg norms`, `ygg map`, `ygg mcp` 等命令（`ygg map` 需 `Yggdrasill >= 1.1.0`，`ygg norms` 与 `ygg novel config` 需 `Yggdrasill >= 1.2.0`，`ygg mcp` 需 `Yggdrasill >= 1.3.0`）。如需使用 `ygg pack` 打包 SillyTavern 角色卡（依赖 `esbuild`）或参与主仓开发，请克隆 [`groundgrounder/Yggdrasill`](https://github.com/groundgrounder/Yggdrasill) 后执行 `npm ci && npm link`。

2. 安装官方技能：

   ```sh
   # 安装全套技能
   npx skills add groundgrounder/yggdrasill-skills

   # 按需单装写作、扮演、双引擎协同或空间地图
   npx skills add groundgrounder/yggdrasill-skills --skill ygg-novel
   npx skills add groundgrounder/yggdrasill-skills --skill ygg-play
   npx skills add groundgrounder/yggdrasill-skills --skill ygg-novel --skill ygg-play
   npx skills add groundgrounder/yggdrasill-skills --skill ygg-map
   ```

3. 手动目录复制：若当前环境不使用 `npx skills` 或宿主采用自定义技能目录，按 [`INSTALL.zh-CN.md`](INSTALL.zh-CN.md) 中的手动回退步骤浅克隆仓库并复制选中的 `skills/ygg-*` 完整目录（含 `SKILL.md`, `references/`, `scripts/`）。

</details>

---

## 主仓配合

- **客户端内置 Agent**：主仓客户端在构建阶段锁定 `yggdrasill-skills` 版本，并将 `catalog.json` 与 `skills/` 打包为内置资产，供内置 Agent 离线按需加载，无需额外安装命令行工具；因客户端已内置独立的「扮演」工作台模块，客户端内的 AI 助手会自动屏蔽 `ygg-play`，专注世界构筑、空间地图、创作规范与写作共创。
- **本机 CLI Agent**：桌面端客户端除内置 Agent 离线加载本仓技能外，也支持直接切换本机 CLI Agent 并自动挂载随包世界树 MCP 服务；外部 AI Agent 亦可通过 `ygg mcp`（`Yggdrasill >= 1.3.0`）接入同一套读写工具与资源，并在外部命令行或外部独立 MCP 环境使用 `ygg-play` 开展互动扮演。
- **世界书规范正本**：完整世界书格式规范与字段参考表见主仓 [`docs/README.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/README.md)。

---

## 本地自检

本仓库不依赖第三方 npm 包，在 Node.js >= 20 环境下可直接离线运行校验与测试：

```sh
npm run check:skills
npm test
```

- **目录校验**：`npm run check:skills` 校验 `catalog.json` 与 `skills/ygg-*` 的一一对应关系、全部 `SKILL.md` YAML frontmatter、英文主干与 `i18n.zh` 双语元数据、含 `INSTALL.md` / `.zh-CN.md` 在内的全仓相对链接与锚点、禁用术语及隐私路径防泄露。
- **单元测试**：`npm test` 覆盖 `catalog.json` 与 `check-skills.mjs` 正反例测试，以及内置辅助脚本（`unpack-card.mjs`, `theme-tool.mjs`, `mount-card.mjs`, `extract-chat.mjs`）的自包含单测。

---

## 许可声明

- **双许可协议**：本仓库的全部技能文档、参考说明、索引清单、脚本与测试采用 **GNU Affero General Public License v3.0（`AGPL-3.0-only`）** 授权，完整条款见 [`LICENSE`](LICENSE) 与 [`NOTICE`](NOTICE)。如需在闭源软件、闭源商业发行或闭源在线服务中使用本仓库内容，请联系版权人 `groundgrounder` 另行获取书面商业授权。
- **创作者作品版权免责声明**：使用 Yggdrasill 工具或本仓库中任何技能创作的书稿正文、世界书、角色档案、事件设定、剧本、大纲及其他用户作品，其版权与许可完全归创作者本人所有，不受 `AGPL-3.0-only` 约束。
