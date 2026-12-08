# yggdrasill-skills

**Yggdrasill（世界树）——AI 小说工作台 · 属于每个人的造梦工具**的官方 AI Agent Skills 唯一源码仓。

本仓库完整保留 15 个实战原子 Skill 的细粒度红线、出口门禁与零依赖辅助脚本，按 **四大板块**经机读清单 [`catalog.json`](catalog.json) 统一归组：既服务外部 AI Coding Agent（Antigravity / Claude Code / Codex 等）轻量按需安装，也供主仓 [`groundgrounder/Yggdrasill`](https://github.com/groundgrounder/Yggdrasill) 全平台客户端的内置 Agent 在构建期锁版打包离线消费。

- **双引擎平权**：**小说写作**与**沉浸游玩**共享同一套确定性世界书底座——既可以从一句灵感热生长开玩、把碰撞出的角色与名场面沉淀成世界书与小说，也可以为长篇世界观分层建库、反复推演分支。
- **SillyTavern 可选适配**：角色卡迁移、外观定制、打包、五维验收与外部 `.jsonl` 聊天合流统一归入可选扩展组，不再主导世界构筑或日常游玩流程。

---

## 四大板块与技能总览

> 机读索引见 [`catalog.json`](catalog.json)（当前版本 `0.2.0`，兼容引擎 `>=0.8.1`）；仓内共享速查见 [`skills/shared/工具与检查.md`](skills/shared/工具与检查.md) 与 [`skills/shared/写作红线.md`](skills/shared/写作红线.md)，分层总览见 [`skills/README.md`](skills/README.md)。每个 `skills/ygg-*` 目录本身均已自包含所需参考页与脚本，可脱离仓库单独安装运行。

### 1. 世界构筑（`worldbuilding`，8 个）

服务小说写作与沉浸游玩的确定性世界书构筑与维护，兼顾**原创轻起步**与**大型/改编世界 0→4b 完整分层构筑**：

| Skill | 名称 | 职责 | 入口 |
|---|---|---|---|
| `ygg-guide` | 世界树·统筹 | 只读诊断项目分层与缺口，提供轻起步与分层构筑双路径分流及编排推进 | [`skills/ygg-guide/SKILL.md`](skills/ygg-guide/SKILL.md) |
| `ygg-read` | 世界树·通读 | 第 0 层：分批抽坐标并消歧归并出五份全局总账（不动 `世界书/`） | [`skills/ygg-read/SKILL.md`](skills/ygg-read/SKILL.md) |
| `ygg-foundation` | 世界树·地基 | 第 1 层：建立第二层声明、世界概况、扮演准则与运行参数 | [`skills/ygg-foundation/SKILL.md`](skills/ygg-foundation/SKILL.md) |
| `ygg-entries` | 世界树·条目 | 第 2 层：铺设地点、势力、技能、装备等平铺公共条目库 | [`skills/ygg-entries/SKILL.md`](skills/ygg-entries/SKILL.md) |
| `ygg-skeleton` | 世界树·骨架 | 第 3 层：搭全名单角色组、事件树、事件串、世界线与开局逻辑骨架 | [`skills/ygg-skeleton/SKILL.md`](skills/ygg-skeleton/SKILL.md) |
| `ygg-profile` | 世界树·档案 | 第 4a 层：纵向写人，按角色与分期精写基本信息与角色印象 | [`skills/ygg-profile/SKILL.md`](skills/ygg-profile/SKILL.md) |
| `ygg-scenes` | 世界树·填景 | 第 4b 层：横向写事，补实事件正文与角色位置、摘原台词并校准上下文 | [`skills/ygg-scenes/SKILL.md`](skills/ygg-scenes/SKILL.md) |
| `ygg-edit` | 世界树·修订 | 建成后局部改动与跨层小修，按改动级别只跑最小必要检查 | [`skills/ygg-edit/SKILL.md`](skills/ygg-edit/SKILL.md) |

### 2. 沉浸游玩（`play`，1 个）

| Skill | 名称 | 职责 | 入口 |
|---|---|---|---|
| `ygg-play` | 世界树·游玩 | 零预设热生长沙盒、挂载世界树项目/成品卡、普通酒馆卡快转、独立记账、无损撤销与续章导出 | [`skills/ygg-play/SKILL.md`](skills/ygg-play/SKILL.md) |

### 3. 小说写作（`novel`，1 个）

与 `ygg-play` 严格平权对称的单入口小说写作工作流：

| Skill | 名称 | 职责 | 入口 |
|---|---|---|---|
| `ygg-novel` | 世界树·写作 | 卷章与平行支线编排、POV 无剧透写作润色、隔离子代理防吃书深校与章末记账回写、试戏/游玩转章与 MD/TXT/EPUB 3 导出 | [`skills/ygg-novel/SKILL.md`](skills/ygg-novel/SKILL.md) |

### 4. SillyTavern 适配（`sillytavern`，可选扩展组 · 5 个）

仅在需要迁入既有酒馆角色卡、定制卡专属外观、导出 SillyTavern 兼容角色卡或回流外部 `.jsonl` 聊天记录时按需启用：

| Skill | 名称 | 职责 | 内置脚本 | 入口 |
|---|---|---|---|---|
| `ygg-migrate` | 世界树·迁移 | 拆包既有酒馆角色卡（PNG/JSON）或独立世界书并映射到同构总账 | `scripts/unpack-card.mjs` | [`skills/ygg-migrate/SKILL.md`](skills/ygg-migrate/SKILL.md) |
| `ygg-theme` | 世界树·前端 | 定制 `<项目目录>/外观/` 声明式卡专属主题，离线校验与暗/亮/移动端预览 | `scripts/theme-tool.mjs` | [`skills/ygg-theme/SKILL.md`](skills/ygg-theme/SKILL.md) |
| `ygg-pack` | 世界树·打包 | 定稿 `卡面.yaml`，执行 `ygg pack` 离线打包与产物四项核对 | — | [`skills/ygg-pack/SKILL.md`](skills/ygg-pack/SKILL.md) |
| `ygg-playtest` | 世界树·验收 | 大型打包卡只读离线挂载与五维反原作剧本试玩验收 | `scripts/mount-card.mjs` | [`skills/ygg-playtest/SKILL.md`](skills/ygg-playtest/SKILL.md) |
| `ygg-canonize` | 世界树·合流 | 将外部 SillyTavern 聊天记录（`.jsonl`）去噪提炼并规范合流回世界书 | `scripts/extract-chat.mjs` | [`skills/ygg-canonize/SKILL.md`](skills/ygg-canonize/SKILL.md) |

---

## 按需安装套餐

本仓库遵循通用 Agent Skills（`SKILL.md`）格式，可通过 `npx skills add` 完整安装或按场景点选安装：

### 全套安装（世界构筑 + 沉浸游玩 + 小说写作 + SillyTavern 可选扩展）

```sh
npx skills add groundgrounder/yggdrasill-skills
```

### 仅装小说写作（单入口 `ygg-novel`）

```sh
npx skills add groundgrounder/yggdrasill-skills --skill ygg-novel
```

单个 `ygg-novel` 即可覆盖 `<项目目录>/小说/` 卷章与平行支线编排、POV 无剧透正文写作润色、隔离子代理防吃书深校与章末记账回写、试戏/游玩转章及 MD/TXT/EPUB 3 成书导出。

### 写作 + 游玩双引擎（「写 ⇄ 玩」双向闭环）

```sh
npx skills add groundgrounder/yggdrasill-skills \
  --skill ygg-novel \
  --skill ygg-play
```

适合边写边试戏：卡文时用 `ygg novel play` 从当前章拉起沉浸试戏，碰撞出名场面后再用 `ygg novel adapt` 转成正式章节并回写世界书。

### 仅装沉浸游玩（推荐装在专属游玩目录）

```sh
npx skills add groundgrounder/yggdrasill-skills --skill ygg-play
```

单个 `ygg-play` 即可覆盖一句话零预设热生长开玩、挂载既有世界书或成品卡、普通酒馆卡快转与 `ygg play export` 续章固化。

### 仅装世界构筑组（小说写作与沉浸游玩共享底座）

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

日常局部维护也可按需单装 `ygg-edit`。

### 按需加装 SillyTavern 可选扩展组

```sh
npx skills add groundgrounder/yggdrasill-skills \
  --skill ygg-migrate \
  --skill ygg-theme \
  --skill ygg-pack \
  --skill ygg-playtest \
  --skill ygg-canonize
```

---

## 与主仓 `groundgrounder/Yggdrasill` 的配合

- **命令行引擎（`ygg` CLI）**：在任意终端安装主仓提供的 CLI（需 Node.js >= 20）：
  ```sh
  npm install -g github:groundgrounder/Yggdrasill
  ```
  安装后即可在任意创作项目目录直接调用 `ygg init`、`ygg check`、`ygg context`、`ygg if`、`ygg preview`、`ygg format`、`ygg tree`、`ygg play`、`ygg novel` 等命令；若需要执行源码打包（`ygg pack`）或参与主仓开发，可克隆 [`groundgrounder/Yggdrasill`](https://github.com/groundgrounder/Yggdrasill) 后运行 `npm ci && npm link`。
- **全平台客户端内置 Agent**：主仓全平台客户端将在构建期锁定 `yggdrasill-skills` 版本并将 `catalog.json` 与 `skills/` 打包进应用资产，供内置 Tool-Calling Agent 离线渐进式加载，无需用户额外配置命令行。
- **主仓规范正本**：完整世界书规范与字段参考表见主仓 [`docs/README.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/README.md)。

---

## 本地自检与测试

本仓库零第三方 npm 运行依赖，在 Node.js >= 20 环境下可直接离线执行全量校验与自包含单测：

```sh
npm run check:skills
npm test
```

- `npm run check:skills`：校验 `catalog.json` 与 `skills/ygg-*` 1:1 一致性、全部 `SKILL.md` YAML frontmatter、全仓相对链接与锚点、禁用术语与隐私路径防泄露。
- `npm test`：覆盖 `catalog.json` 与 `check-skills.mjs` 正反例契约测试，以及 4 个内置辅助脚本（`unpack-card.mjs`、`theme-tool.mjs`、`mount-card.mjs`、`extract-chat.mjs`）的自包含单测。

---

## 许可证与创作者作品版权声明

- **开源与商业双许可**：本仓库的全部 Skills、参考文档、索引清单、脚本与测试采用 **GNU Affero General Public License v3.0（`AGPL-3.0-only`）** 授权，完整条款见 [`LICENSE`](LICENSE) 与 [`NOTICE`](NOTICE)。如需在闭源软件、闭源商业发行或闭源在线服务中使用本仓库内容，请联系版权人 `groundgrounder` 另行获取书面商业授权。
- **创作者作品版权免责声明**：使用 Yggdrasill 工具或本仓库中任何 Skills 创作的小说正文、世界书、角色档案、事件设定、剧本、大纲及其他用户作品，其版权与许可**完全归创作者本人所有**，不受 `AGPL-3.0-only` 约束。
