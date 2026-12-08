---
name: ygg-novel
description: 世界树·写作（小说写作）：在确定性世界书底座上编排卷章与平行支线、执行 POV 无剧透正文写作与润色、通过隔离子代理防吃书深校与章末记账回写世界书、衔接 ygg-play 试戏与游玩转章及多格式成书导出。作者要求写小说、建卷建章、开番外支线、查吃书、章末同步世界书、卡文试戏、把游玩改成小说或导出全书时使用。
---

# 世界树·写作

所有命令使用 `ygg novel ...`（默认作用于当前创作项目目录，也可显式传入 `[项目目录]`）。若 `ygg novel` 报命令不存在，优先提示作者运行 `npm install -g github:groundgrounder/Yggdrasill`（或询问作者本地已克隆的仓库路径后使用 `node <世界树仓库>/cli/ygg.mjs novel ...`），**严禁臆猜本地仓库路径**。

本 Skill 面向外部 Agent CLI 与客户端内置 Agent 双宿主共用，全部流程围绕 `ygg novel <子动作>` 与 `<项目目录>/小说/` 标准目录展开；`小说/` 与 `世界书/` 平级隔离，不污染 `ygg check`、`ygg pack` 与世界书哈希。

## 起步与书目编排

- **初始化与盘点**：用 `ygg novel init [项目目录] [--title <书名>] [--author <作者>] [--style <文风>] [--force] [--json]` 建立 `小说/书目.yaml` 及 `正文/`、`番外/`、`笔记/`；随时用 `ygg novel list [项目目录] [--branch <支线ID>] [--json]` 查看卷章树、状态、已记账标记与字数。
- **建章与多场景**：用 `ygg novel new [项目目录] --title <标题> [--volume <卷目录>] [--branch <支线ID>] [--chapter-dir <章目录>] [--time <纪年>] [--location <地标ID>] [--pov <角色组ID>] [--present <ID,ID>] [--json]` 按自然序号新建单文件章、大章拆出的多场景目录或番外章节 `.md`，并预填标准 YAML Frontmatter。
- **开平行支线（What-If）**：用 `ygg novel branch [项目目录] <支线ID> --title <支线名> [--worldline <ID>] [--time <纪年>] [--premise <前提>] [--choice <事件ID>:<分支ID或未发生>]... [--json]` 创建 `小说/番外/<支线ID>/支线.yaml`，自动校验世界线、纪年与历史选择合法性。
- **排序与隔离约定**：文件系统按自然数字序 + 码点序作为唯一顺序事实源，作者或 Agent 直接增删 `.md` 即自动识别；大章可按需升格为章目录多场景（含可选 `章节.yaml`）；`番外/` 承载平行世界线与历史选择覆写；`笔记/` 仅存大纲、伏笔备忘与灵感碎片，不参与成书导出。目录布局与 14 项章节 Frontmatter 字段见 [目录布局与章节格式](references/novel-format.md)。

## POV 零剧透写作、续写与润色

1. 动笔或润色前，先执行 `ygg novel context [项目目录] <章节相对路径> --json`，获取严格剥离锚点后未来事件、并过滤非 POV 角色私密/隐秘字段的可见事实、前章梗概、作者节拍注释 `<!-- ... -->` 与已写正文尾部（核对 `anchor`、`excludedFutureEventCount` 与 `warnings`）。
2. 按 [小说写作与改编准则](references/writing-rules.md) 撰写、续写或润色纯文学正文：
   - 严守当前时间锚点与 POV 认知边界，不提前剧透未来事件、不揭露非 POV 角色私密内心，平行支线严格忠实于 `历史选择` 推演后果。
   - **文学正文与世界书红线分离**：**小说正文不受世界书第四层禁用破折号（`——`）或机械短语/套话词表规则束缚**，可自由运用文学修辞；保留作者节拍注释 `<!-- ... -->`（写作上下文保留，字数统计与成书导出自动剥离）。
   - 输出纯小说正文段落，不向正文夹带系统标签、JSON 或元说明。

## 隔离子代理防吃书审校与章末记账回写

防吃书深度审校与章末事实提炼统一通过宿主**内置通用子代理**隔离执行（完整输入/输出契约与红线见 [审校与记账子代理说明](references/sync-and-review-agent.md)）：

- **严禁**在 `.agents/agents/` 创建自定义 Agent 定义文件，也**严禁**调用自定义 Agent 定义工具（如 `define_subagent`）。
- Antigravity 直接调用内置 `self` 子代理并默认继承当前模型（`inherit`）；Codex 使用内置通用子代理；无子代理宿主在场外向作者说明后按串行流程兜底，并严守只读与防剧透边界。

### 防吃书审校（只读汇报，不擅自改稿）

1. 执行 `ygg novel check [项目目录] [章节相对路径] --deep-prompt --json`。
2. **第 1 层确定性快检**（引用合法性、纪年合法性与跨章非倒叙时间倒流及正文未来日期且 `倒叙`/`插叙` 豁免、角色生命周期冲突、未来与跨世界线/What-If 互斥剧透、支线历史选择合法性）的错误与警告立即汇报作者。
3. 将 `--deep-prompt` 产出的无剧透提示词与 Schema 交给只读隔离子代理做第 2 层语义深校（`ooc`、`pov_leak`、`timeline`、`spatial`、`setting_conflict`、`continuity`），合并第 1、2 层问题清单与修改建议向作者呈报，**未经作者同意绝不擅自覆盖或改写正文**。

### 章末记账回写世界书（`dry-run` 预演 → 作者确认 → 落盘）

1. 执行 `ygg novel sync-prompt [项目目录] <章节相对路径> [--out <提示文件>] [--json]`，交隔离子代理从本章已确立正文提炼 4 类增量提案 JSON（`newRoles` / `newEntries` / `dynamicEvents` / `confirmEvents`），写入提案文件；回写世界书的文本须严守世界书第四层规范（禁用系统词与空泛套话、无破折号连用、客观世界内视角）。
2. 执行 `ygg novel sync-apply [项目目录] <章节相对路径> --proposal <提案JSON文件> --dry-run --json` 预演校验（内核在内存中校验红线、合法 YAML 与 `checkWorldbookCore` 0 新增错误，此时零写盘）；若报错则按 `stage` 与 `errors` 修正提案后重跑预演。
3. **向作者展示变更摘要（4 类新增明细与拟写世界书文件清单）并获明确确认后**，去掉 `--dry-run` 执行 `ygg novel sync-apply [项目目录] <章节相对路径> --proposal <提案JSON文件> --json` 正式回写 `世界书/`，内核自动将该章 Frontmatter 置为 `已记账: true`。

## 「写 ⇄ 玩」双向闭环

- **卡文 / 试戏（写 → 玩）**：执行 `ygg novel play [项目目录] <章节相对路径> --save <saveId> [--saves-dir <目录>] [--living] [--force] [--json]`，从当前章锚点与所属支线历史选择推导开局种子，初始化可续玩的真实 `ygg play` 存档（加 `--living` 允许在存档独立副本内热生长，不改动正本世界书），再转交 `世界树·游玩`（`ygg-play`）沉浸试戏。
- **游玩转章（玩 → 写）**：执行 `ygg novel adapt [项目目录] --save <saveId> [--saves-dir <目录>] [--from <起楼>] [--to <止楼>] [--out-chapter <章节相对路径>] [--prompt-only] [--json]`，自动剥离 `<命令>`、`<世界状态>`、`<think>` 与注释等系统残片，输出润色提示词及带 `来源存档` 溯源的标准章节 `.md` 骨架，再按 [小说写作与改编准则](references/writing-rules.md) 与全书文风润色成正式章节。

## 成书导出

执行 `ygg novel export [项目目录] --format <md|txt|epub> --out <输出文件> [--scope <main|all|branch:<ID>|chapter:<路径>>] [--json]`：

- 支持导出 Markdown（`md`）、纯文本（`txt`）或零第三方依赖合规 EPUB 3（`epub`）；
- `--scope` 缺省为 `main`（主线正文），可选 `all`（正文 + 全部番外）、`branch:<支线ID>` 或 `chapter:<章节相对路径>`；
- 自动剥离 Frontmatter 与 `<!-- ... -->` 作者节拍注释并排除 `笔记/`；导出完成后向作者汇报输出路径、章数、字数与字节数。
