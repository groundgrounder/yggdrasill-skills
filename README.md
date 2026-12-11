# yggdrasill-skills

Yggdrasill 官方 AI Agent 技能集，面向写作、扮演与世界书维护提供 15 个独立技能与配套离线脚本。

```sh
npx skills add groundgrounder/yggdrasill-skills
```

所有技能按四大板块登记在机读清单 [`catalog.json`](catalog.json)（当前版本 `0.2.2`，兼容引擎 `>=0.8.1`）中。外部 AI Agent（如 Antigravity, Claude Code, Codex）可按需安装单个技能或整套技能；主仓 [`groundgrounder/Yggdrasill`](https://github.com/groundgrounder/Yggdrasill) 客户端在构建阶段会将锁定版本的技能资产内置进应用，供内置 Agent 离线调用，无需额外配置命令行。

- **共享世界书**：写作（`ygg-novel`）与扮演（`ygg-play`）共用同一份本地世界书，既可从一句话灵感开始扮演并导出标准世界书，也可按分层流程搭建长篇世界观并反复推演分支。
- **SillyTavern 可选适配**：导入已有角色卡、定制外观、离线打包、检查打包卡与导入外部 `.jsonl` 聊天记录归入可选扩展板块，不介入日常写作或扮演。

---

## 技能总览

仓内共享速查见 [`skills/shared/工具与检查.md`](skills/shared/工具与检查.md) 与 [`skills/shared/写作红线.md`](skills/shared/写作红线.md)，完整目录与流程速览见 [`skills/README.md`](skills/README.md)。每个 `skills/ygg-*` 目录均包含自身所需的参考文档与脚本，可脱离仓库单独安装运行。

### 1. 世界构筑（`worldbuilding`，8 个）

从零搭建或整理作品设定，建立角色、地点与事件脉络，兼顾轻量原创起步与大型改编作品的 `0→4b` 分层构筑。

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

### 2. 扮演（`play`，1 个）

按世界设定推进互动剧情，同步更新角色位置与事件状态。

| Skill | 名称 | 职责 | 入口 |
|---|---|---|---|
| `ygg-play` | 扮演 | 开始自由互动扮演，支持中途撤销改动、同步状态与续写章节 | [`skills/ygg-play/SKILL.md`](skills/ygg-play/SKILL.md) |

### 3. 写作（`novel`，1 个）

按章与故事线推进正文写作，检查设定冲突并导出成书。

| Skill | 名称 | 职责 | 入口 |
|---|---|---|---|
| `ygg-novel` | 写作 | 编排章节与分支故事线，按当前角色视角续写、检查并导出 | [`skills/ygg-novel/SKILL.md`](skills/ygg-novel/SKILL.md) |

### 4. SillyTavern 适配（`sillytavern`，可选扩展，5 个）

可选扩展，用于导入已有 SillyTavern 角色卡、定制外观、打包检查与导入聊天记录。

| Skill | 名称 | 职责 | 内置脚本 | 入口 |
|---|---|---|---|---|
| `ygg-migrate` | 角色卡迁移 | 将已有角色卡或独立世界书拆解整理为当前作品设定目录 | `scripts/unpack-card.mjs` | [`skills/ygg-migrate/SKILL.md`](skills/ygg-migrate/SKILL.md) |
| `ygg-theme` | 外观定制 | 为导出角色卡配置界面配色与样式，并支持本地多端预览 | `scripts/theme-tool.mjs` | [`skills/ygg-theme/SKILL.md`](skills/ygg-theme/SKILL.md) |
| `ygg-pack` | 角色卡打包 | 确认卡面信息后离线打包角色卡文件，并核对输出完整性 | — | [`skills/ygg-pack/SKILL.md`](skills/ygg-pack/SKILL.md) |
| `ygg-playtest` | 角色卡检查 | 离线检查已打包的角色卡，验证触发条件与基础运行状态 | `scripts/mount-card.mjs` | [`skills/ygg-playtest/SKILL.md`](skills/ygg-playtest/SKILL.md) |
| `ygg-canonize` | 导入聊天记录 | 从外部聊天记录中提取新事件与人物变化，经确认后写入设定 | `scripts/extract-chat.mjs` | [`skills/ygg-canonize/SKILL.md`](skills/ygg-canonize/SKILL.md) |

---

## 按需安装

本仓库遵循通用 Agent Skills（`SKILL.md`）格式，可通过 `npx skills add` 全套安装或按场景挑选安装。

### 全套技能

```sh
npx skills add groundgrounder/yggdrasill-skills
```

### 仅装写作

```sh
npx skills add groundgrounder/yggdrasill-skills --skill ygg-novel
```

单独安装 `ygg-novel` 即可管理 `<项目目录>/小说/` 下的章节与分支故事线，按当前角色视角续写正文，调用隔离子代理检查设定冲突并同步设定，最后导出为 Markdown, TXT 或 EPUB 3 文件。

### 双引擎协同

```sh
npx skills add groundgrounder/yggdrasill-skills \
  --skill ygg-novel \
  --skill ygg-play
```

同时安装 `ygg-novel` 与 `ygg-play` 可在写作与扮演间双向切换。卡文时用 `ygg novel play` 从当前章节开始扮演，推演出满意片段后再用 `ygg novel adapt` 整理为正式章节并同步回世界书。

### 仅装扮演

```sh
npx skills add groundgrounder/yggdrasill-skills --skill ygg-play
```

单独安装 `ygg-play` 即可从零设定开始扮演、挂载既有世界书或成品卡、快转普通 SillyTavern 角色卡，并用 `ygg play export` 导出续章世界书。

### 仅装世界构筑

```sh
npx skills add groundgrounder/yggdrasill-skills \
  --skill ygg-guide \
  --skill ygg-read \
  --skill ygg-foundation \
  --skill ygg-entries \
  --skill ygg-skeleton \
  --skill ygg-profile \
  --skill ygg-scenes \
  --skill ygg-edit
```

日常局部维护既有设定时，也可按需单独安装 `ygg-edit`。

### SillyTavern 可选扩展

```sh
npx skills add groundgrounder/yggdrasill-skills \
  --skill ygg-migrate \
  --skill ygg-theme \
  --skill ygg-pack \
  --skill ygg-playtest \
  --skill ygg-canonize
```

---

## 主仓配合

- **命令行引擎**：在任意终端安装主仓提供的 `ygg` CLI（需要 Node.js >= 20）。
  ```sh
  npm install -g github:groundgrounder/Yggdrasill
  ```
  安装完成后，在任意作品目录可直接调用 `ygg init`, `ygg check`, `ygg context`, `ygg if`, `ygg preview`, `ygg format`, `ygg tree`, `ygg play`, `ygg novel` 等命令。如需使用 `ygg pack` 打包角色卡或参与主仓开发，可克隆 [`groundgrounder/Yggdrasill`](https://github.com/groundgrounder/Yggdrasill) 后运行 `npm ci && npm link`。
- **客户端内置 Agent**：主仓客户端在构建阶段锁定 `yggdrasill-skills` 版本，并将 `catalog.json` 与 `skills/` 打包为内置资产，供内置 Agent 离线按需加载，无需额外安装命令行工具。
- **世界书规范正本**：完整世界书格式规范与字段参考表见主仓 [`docs/README.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/README.md)。

---

## 本地自检

本仓库不依赖第三方 npm 包，在 Node.js >= 20 环境下可直接离线运行校验与测试：

```sh
npm run check:skills
npm test
```

- **目录校验**：`npm run check:skills` 校验 `catalog.json` 与 `skills/ygg-*` 的一一对应关系、全部 `SKILL.md` YAML frontmatter、全仓相对链接与锚点、禁用术语及隐私路径防泄露。
- **单元测试**：`npm test` 覆盖 `catalog.json` 与 `check-skills.mjs` 正反例测试，以及 4 个内置辅助脚本（`unpack-card.mjs`, `theme-tool.mjs`, `mount-card.mjs`, `extract-chat.mjs`）的自包含单测。

---

## 许可声明

- **双许可协议**：本仓库的全部技能文档、参考说明、索引清单、脚本与测试采用 **GNU Affero General Public License v3.0（`AGPL-3.0-only`）** 授权，完整条款见 [`LICENSE`](LICENSE) 与 [`NOTICE`](NOTICE)。如需在闭源软件、闭源商业发行或闭源在线服务中使用本仓库内容，请联系版权人 `groundgrounder` 另行获取书面商业授权。
- **创作者作品版权免责声明**：使用 Yggdrasill 工具或本仓库中任何技能创作的书稿正文、世界书、角色档案、事件设定、剧本、大纲及其他用户作品，其版权与许可完全归创作者本人所有，不受 `AGPL-3.0-only` 约束。
