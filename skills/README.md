# Yggdrasill 官方技能目录

本目录存放 Yggdrasill 的全部官方 AI Agent 技能（当前 `v0.3.4`，含各独立技能与仓内共享速查文档），按四大板块登记在仓根 [`catalog.json`](../catalog.json) 中。项目定位、按需安装方式与许可说明见仓根 [`README.md`](../README.md)。

## 目录索引

### 1. 世界构筑

从零搭建或整理作品设定，建立角色、地点与事件脉络（`ygg-map` 为可选空间地图技能）。

| Skill | 名称 | 职责 | 文件 |
|---|---|---|---|
| `ygg-guide` | 创作引导 | 检查当前作品进度与缺口，引导选择合适的起步或整理步骤 | [`ygg-guide/SKILL.md`](ygg-guide/SKILL.md) |
| `ygg-read` | 资料通读 | 通读长篇素材或大纲，整理人物、地点、势力与时间清单 | [`ygg-read/SKILL.md`](ygg-read/SKILL.md) |
| `ygg-foundation` | 基础设定 | 建立作品纪年、规则分类、常用变量与世界概况等基础文件 | [`ygg-foundation/SKILL.md`](ygg-foundation/SKILL.md) |
| `ygg-entries` | 公共条目 | 整理地点、势力、物品与能力等公共条目，保持一物一文件 | [`ygg-entries/SKILL.md`](ygg-entries/SKILL.md) |
| `ygg-skeleton` | 故事骨架 | 搭建角色分组、事件因果关系、故事线与开局方案 | [`ygg-skeleton/SKILL.md`](ygg-skeleton/SKILL.md) |
| `ygg-profile` | 角色档案 | 按阶段编写角色基本信息与人物关系，保持当前阶段视角一致 | [`ygg-profile/SKILL.md`](ygg-profile/SKILL.md) |
| `ygg-scenes` | 事件正文 | 补充事件详细经过、人物位置与经典对白，完善场景细节 | [`ygg-scenes/SKILL.md`](ygg-scenes/SKILL.md) |
| `ygg-edit` | 局部修订 | 按改动影响范围局部修改既有设定或正文，并执行必要校验 | [`ygg-edit/SKILL.md`](ygg-edit/SKILL.md) |
| `ygg-map`（可选） | 空间地图 | 规划物理尺度、地点坐标与通道，测距核验并绘制对齐的静态安全 SVG 底图 | [`ygg-map/SKILL.md`](ygg-map/SKILL.md) |

### 2. 扮演

供外部命令行与外部独立 MCP 环境按世界设定推进互动剧情，同步更新角色位置与事件状态。Yggdrasill 客户端已内置独立的「扮演」工作台模块，因此客户端内的 AI 助手会自动屏蔽 `ygg-play`，专注世界构筑、空间地图、创作规范与写作共创。

| Skill | 名称 | 职责 | 文件 |
|---|---|---|---|
| `ygg-play` | 扮演 | 开始自由互动扮演，支持中途撤销改动、同步状态与续写章节 | [`ygg-play/SKILL.md`](ygg-play/SKILL.md) |

### 3. 写作

按章与故事线推进正文写作，检查设定冲突并导出成书。

| Skill | 名称 | 职责 | 文件 |
|---|---|---|---|
| `ygg-novel` | 写作 | 编排章节与分支故事线，按当前角色视角续写、检查并导出 | [`ygg-novel/SKILL.md`](ygg-novel/SKILL.md) |

### 4. SillyTavern 适配

可选扩展，用于导入已有 SillyTavern 角色卡、定制外观、打包检查与导入聊天记录。

| Skill | 名称 | 职责 | 文件 |
|---|---|---|---|
| `ygg-migrate` | 角色卡迁移 | 将已有角色卡或独立世界书拆解整理为当前作品设定目录 | [`ygg-migrate/SKILL.md`](ygg-migrate/SKILL.md) |
| `ygg-theme` | 外观定制 | 为导出角色卡配置界面配色与样式，并支持本地多端预览 | [`ygg-theme/SKILL.md`](ygg-theme/SKILL.md) |
| `ygg-pack` | 角色卡打包 | 确认卡面信息后离线打包角色卡文件，并核对输出完整性 | [`ygg-pack/SKILL.md`](ygg-pack/SKILL.md) |
| `ygg-playtest` | 角色卡检查 | 离线检查已打包的角色卡，验证触发条件与基础运行状态 | [`ygg-playtest/SKILL.md`](ygg-playtest/SKILL.md) |
| `ygg-canonize` | 导入聊天记录 | 从外部聊天记录中提取新事件与人物变化，经确认后写入设定 | [`ygg-canonize/SKILL.md`](ygg-canonize/SKILL.md) |

## 构筑流程速览

```text
轻量原创起步：使用 扮演（ygg-play）从零设定开始扮演并动态补齐设定，再用 ygg play export 导出标准世界书
大型或改编作品分层构筑：
  第 0 层 资料通读  两遍读法第一遍：分批提取坐标并消歧归并五份全局总账（不改 世界书/）
  [可选 角色卡迁移] 导入已有 SillyTavern 角色卡或独立世界书，整理为同构全局总账
     ↓
  第 1 层 基础设定  设定声明 + 世界概况 + 扮演准则
     ↓
  第 2 层 公共条目  公共条目库（地点、势力、技能、装备、自定义）
  [可选 空间地图]   物理尺度、坐标通道、测距核验与对齐静态安全 SVG 底图（ygg-map）
     ↓
  第 3 层 故事骨架  角色分组 + 事件树 + 事件串 + 开局方案，逻辑通过后再写细节
     ↓
  第 4a 层 角色档案 两遍读法第二遍：按角色与阶段回查原文精写档案
  第 4b 层 事件正文 两遍读法第二遍：按事件回查原文补实正文并逐字摘录原台词
     ──────────────
  建成后 局部修订   按改动影响范围局部修改设定或正文，仅执行必要校验
  写作与扮演协同    写作（ygg-novel）⇄ 扮演（ygg-play）：从本章扮演、扮演改编成章、同步设定、成书导出
  [可选 SillyTavern 适配] 外观定制 → 角色卡打包（ygg pack）→ 角色卡检查 / 导入聊天记录（.jsonl）
```

轻量起步与分层构筑的选路规则、引导或自动运行模式以及隔离子代理交接口径见 [`ygg-guide/SKILL.md`](ygg-guide/SKILL.md)。

## 共享速查

- **工具速查**：完整命令行调用口径、最小检查矩阵与 `作者资料/` 标准子目录速查见 [`shared/工具与检查.md`](shared/工具与检查.md)。
- **写作红线**：越界清单、条件文本五槽、文本四问、事件树红线与检查器精确词表见 [`shared/写作红线.md`](shared/写作红线.md)。
- **自包含结构**：每个 `ygg-*` 目录均包含自身所需的参考文档与辅助脚本（`SKILL.md` 及各自的 `./references/` 与 `./scripts/`），脱离仓库单独安装时同样可以独立工作。
- **安装调用**：外部 AI Agent 可按仓根 [`README.md`](../README.md) 中的一句话提示词读取 [`INSTALL.md`](../INSTALL.md) 完成安装；命令行手动安装也支持 `npx skills add groundgrounder/yggdrasill-skills` 及按需 `--skill` 参数。模型可按 `description` 自动触发，也可按技能标识（如 `ygg-guide`, `ygg-novel`, `ygg-play`）直接调用。
- **主仓规范**：世界书完整格式规范见主仓 [`docs/README.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/README.md)。
- **字段参考**：各层配置与字段参考正本见主仓 [`docs/参考/`](https://github.com/groundgrounder/Yggdrasill/tree/main/docs/参考)。
