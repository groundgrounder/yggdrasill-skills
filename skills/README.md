# 世界树官方 Skills 目录

本目录存放 **Yggdrasill（世界树）** 的全部官方 AI Agent Skills（当前 `v0.2.0` 共 15 个实战原子 Skill 与 2 份仓内共享速查页），按四大板块经仓根 [`catalog.json`](../catalog.json) 统一归组。项目定位、按需安装套餐与许可说明见仓根 [`README.md`](../README.md)。

## 四大板块与目录索引

### 1. 世界构筑（8 个，服务小说写作与沉浸游玩共享底座）

| Skill | 名称 | 职责 | 文件 |
|---|---|---|---|
| `ygg-guide` | 世界树·统筹 | 只读诊断项目分层与缺口，提供原创轻起步与分层构筑双路径分流及编排推进 | [`ygg-guide/SKILL.md`](ygg-guide/SKILL.md) |
| `ygg-read` | 世界树·通读 | 第 0 层：两遍读法建分卷坐标账本与五份全局总账（不动 `世界书/`） | [`ygg-read/SKILL.md`](ygg-read/SKILL.md) |
| `ygg-foundation` | 世界树·地基 | 第 1 层：第二层声明、世界概况、扮演准则与运行参数 | [`ygg-foundation/SKILL.md`](ygg-foundation/SKILL.md) |
| `ygg-entries` | 世界树·条目 | 第 2 层：公共条目库（地点 / 势力 / 技能 / 装备 / 自定义） | [`ygg-entries/SKILL.md`](ygg-entries/SKILL.md) |
| `ygg-skeleton` | 世界树·骨架 | 第 3 层：角色组、事件树、事件串、世界线与开局逻辑骨架 | [`ygg-skeleton/SKILL.md`](ygg-skeleton/SKILL.md) |
| `ygg-profile` | 世界树·档案 | 第 4a 层：纵向写人，按角色与分期精写基本信息与角色印象 | [`ygg-profile/SKILL.md`](ygg-profile/SKILL.md) |
| `ygg-scenes` | 世界树·填景 | 第 4b 层：横向写事，补实事件正文与角色位置、摘原台词并校准上下文 | [`ygg-scenes/SKILL.md`](ygg-scenes/SKILL.md) |
| `ygg-edit` | 世界树·修订 | 建成后局部改动与跨层小修，按改动级别只跑最小必要检查 | [`ygg-edit/SKILL.md`](ygg-edit/SKILL.md) |

### 2. 沉浸游玩（1 个）

| Skill | 名称 | 职责 | 文件 |
|---|---|---|---|
| `ygg-play` | 世界树·游玩 | 零预设热生长沙盒、挂载世界树项目/成品卡、普通酒馆卡快转、独立记账、无损撤销与续章导出 | [`ygg-play/SKILL.md`](ygg-play/SKILL.md) |

### 3. 小说写作（1 个，与沉浸游玩平权）

| Skill | 名称 | 职责 | 文件 |
|---|---|---|---|
| `ygg-novel` | 世界树·写作 | 卷章与平行支线编排、POV 无剧透写作润色、隔离子代理防吃书深校与章末记账回写、从章试戏/游玩转章与多格式成书导出 | [`ygg-novel/SKILL.md`](ygg-novel/SKILL.md) |

### 4. SillyTavern 适配（5 个，可选扩展组）

仅在需要迁入既有酒馆角色卡、定制卡专属外观、导出 SillyTavern 兼容角色卡或回流外部 `.jsonl` 聊天记录时按需启用：

| Skill | 名称 | 职责 | 文件 |
|---|---|---|---|
| `ygg-migrate` | 世界树·迁移 | 第 0 层可选：拆包现有酒馆角色卡/世界书并映射到同构全局总账 | [`ygg-migrate/SKILL.md`](ygg-migrate/SKILL.md) |
| `ygg-theme` | 世界树·前端 | 可选：定制 `<项目目录>/外观/` 声明式卡专属主题与离线预览 | [`ygg-theme/SKILL.md`](ygg-theme/SKILL.md) |
| `ygg-pack` | 世界树·打包 | 可选：卡面定稿与 SillyTavern 兼容离线打包及四项核对 | [`ygg-pack/SKILL.md`](ygg-pack/SKILL.md) |
| `ygg-playtest` | 世界树·验收 | 大型打包卡推荐：只读离线挂载与五维反原作剧本试玩验收 | [`ygg-playtest/SKILL.md`](ygg-playtest/SKILL.md) |
| `ygg-canonize` | 世界树·合流 | 可选：将外部 SillyTavern `.jsonl` 聊天记录去噪提炼并合流回正本世界书 | [`ygg-canonize/SKILL.md`](ygg-canonize/SKILL.md) |

## 分层构筑流程速览

```text
原创轻起步：直接用 世界树·游玩（ygg-play）零预设热生长边玩边长，再用 ygg play export 固化为标准世界书
大型/改编世界分层构筑：
  第 0 层 通读   两遍读法·第一遍：分批 Map 抽坐标，Reduce 消歧归并出五份全局总账（不动 世界书/）
  [可选 迁移]    原卡迁入（SillyTavern）：拆包现有酒馆角色卡/世界书，产出同构全局总账
     ↓
  第 1 层 地基   设定声明 + 世界概况 + 扮演准则
     ↓
  第 2 层 条目   公共条目库舞台（地点 / 势力 / 技能 / 装备 / 自定义）
     ↓
  第 3 层 骨架   全名单角色组 + 事件树 + 事件串 + 开局；逻辑跑通再填肉
     ↓
  第 4a 层 档案  两遍读法·第二遍：纵向写人，按坐标回查原文精写档案
  第 4b 层 填景  两遍读法·第二遍：横向写事，按坐标回查原文补实事件、逐字摘原台词
     ──────────────
  建成后   修订   局部改动与跨层小修，按改动级别只跑最小必要检查
  双平权主线引擎   世界树·写作（ygg-novel）⇄ 世界树·游玩（ygg-play）：从章试戏 / 游玩转章 / 章末记账回写 / 成书导出
  [可选 SillyTavern 扩展]  前端（外观定制）→ 打包（ygg pack）→ 验收（大型卡五维试玩）/ 合流（.jsonl 反哺）
```

`世界树·统筹` 的轻重双路径分流、引导/自动运行模式与隔离子代理交接口径见 [`ygg-guide/SKILL.md`](ygg-guide/SKILL.md)。

## 仓内共享速查页与主仓规范

- 完整工具口径、最小检查矩阵与 `作者资料/` 子目录速查见 [`shared/工具与检查.md`](shared/工具与检查.md)。
- 越界清单、条件文本五槽、文本四问、事件树红线与精确词表见 [`shared/写作红线.md`](shared/写作红线.md)。
- 每个 `ygg-*` 目录本身已内置自包含的必要参考与辅助脚本（`SKILL.md` 及各自的 `./references/`、`./scripts/`），脱离仓库单独安装时同样可独立工作。
- 安装方式（`npx skills add groundgrounder/yggdrasill-skills` 与按板块点选，含 `--skill ygg-novel` 与写作 + 游玩双引擎套餐）及 `ygg` CLI 安装见仓根 [`README.md`](../README.md)；模型可按 `description` 自动触发，或直接以 `name`（如 `世界树·统筹`、`ygg-novel`、`ygg-play`）点名调用。
- 世界书完整规范与字段参考正本见主仓 [`docs/README.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/README.md) 与 [`docs/参考/`](https://github.com/groundgrounder/Yggdrasill/tree/main/docs/参考)。
