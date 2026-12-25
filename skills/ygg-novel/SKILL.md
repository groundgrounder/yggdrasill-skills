---
name: ygg-novel
description: 写作：编排章节与分支故事线、按视角续写润色、隔离子代理审校与同步设定、衔接扮演及导出成书时使用。
---

# 写作

围绕 `<项目目录>/小说/` 标准目录管理长篇书目；`小说/` 与 `世界书/` 平级隔离，不影响 `ygg check`、`ygg pack` 与世界书哈希。

## 双宿主执行对照

| 宿主 | 调用方式 | 隔离审校与同步 |
|---|---|---|
| **外部命令行宿主** | `ygg novel ...`（未装则提示 `npm install -g github:groundgrounder/Yggdrasill` 或询问本地仓库路径后用 `node <世界树仓库>/cli/ygg.mjs novel ...`） | 派发宿主**内置通用子代理**（继承当前模型） |
| **客户端内置 Agent** | `ygg_novel_list`/`ygg_novel_context`/`ygg_novel_check`/`ygg_novel_review_prompt`/`ygg_novel_sync_prompt`/`ygg_novel_sync_apply`/`ygg_novel_export` | `run_isolated_subcall` 隔离执行深校与提案提炼 |

两种宿主均在 `.agents/agents/` 外运行，不创建自定义 Agent 文件，也不调用 `define_subagent`。无子代理宿主先场外说明后串行兜底并严守只读与防剧透边界。

## 书目编排

文件系统按自然数字序与码点序作为顺序事实源；增删 `.md` 即自动识别。目录布局与 14 项章节 Frontmatter 见 [目录布局与章节格式](references/novel-format.md)。

- 初始化：`ygg novel init [项目目录] [--title <书名>] [--author <作者>] [--style <文风>] [--force] [--json]`
- 盘点：`ygg novel list [项目目录] [--branch <支线ID>] [--json]`
- 建章：`ygg novel new [项目目录] --title <标题> [--volume <卷目录>] [--branch <支线ID>] [--chapter-dir <章目录>] [--time <纪年>] [--location <地标ID>] [--pov <角色组ID>] [--present <ID,ID>] [--json]`
- 建支线：`ygg novel branch [项目目录] <支线ID> --title <支线名> [--worldline <ID>] [--time <纪年>] [--premise <前提>] [--choice <事件ID>:<分支ID或未发生>]... [--json]`
- 规范配置：`ygg novel config [项目目录] [--branch <支线ID>] [--text-norms <跟随作品默认|关闭|内置默认|预设名>] [--style-preset <跟随作品默认|不限定|预设名>] [--style <补充说明>] [--clear-style] [--json]`

## 创作规范与文风共创

`规范/` 与 `世界书/`、`小说/` 平级存放，不影响世界书哈希；绑定按 `支线.yaml` → `书目.yaml` → `规范/配置.yaml` 三级继承（详见 [目录规范](references/novel-format.md) 与 [写作准则](references/writing-rules.md)）：

1. **查看或导出底稿**：`ygg norms list [项目目录] [--category <文本规范|文风>]` 与 `ygg norms show [项目目录] <类别> <名称> --raw`。
2. **共创并保存预设**：与作者对话打磨规则后，执行 `ygg norms save [项目目录] <类别> <预设名> --file <文件> [--force]` 存入 `<作品目录>/规范/{文本规范,文风}/<预设名>.md`。
3. **按作者选择绑定**：绑定为全作品共用默认（`ygg norms use [项目目录] [--text-norms ...] [--style ...]`），或仅绑定书目/指定故事线（`ygg novel config [--branch]`）。
4. **导入 SillyTavern 预设**：外部 CLI 运行 `ygg norms import-st [项目目录] --file <酒馆预设.json>`（可配合 `--prompt-only` 或 `--save --category ... --name ...`）；客户端内置 Agent 先调用 `ygg_norms_parse_st_preset` 解析清洗，再存入 `规范/`。

客户端内置 Agent 直接读写工作区 `规范/` 预设文件并与书目/故事线设置协作，无需命令行。

## 按视角写作

1. **先取上下文**：运行 `ygg novel context [项目目录] <章节相对路径> --json`，核对 `anchor`、`excludedFutureEventCount` 与 `warnings`。
2. **撰写纯文学正文**：按 [写作与改编准则](references/writing-rules.md) 忠实时间锚点、视角认知边界与支线 `历史选择`，保留作者节拍注释 `<!-- ... -->`（字数统计与导出自动剥离）。**长篇文学正文默认不受世界书第四层禁用破折号（`——`）或套话词表束缚**；当作者主动启用 `文本规范` 预设（如 `内置默认` 或自定义）时，正文遵守生效预设，回写 `世界书/` 时始终遵守第四层红线。

**完成标准**：纯正文已保存，未夹带系统标签/JSON/元说明，未泄露未来事件或非当前视角内心。

## 防吃书审校与同步设定

完整契约与 4 类提案字段见 [审校与同步设定子代理说明](references/sync-and-review-agent.md)。

- **防吃书审校（只读汇报）**：
  1. 执行 `ygg novel check [项目目录] [章节相对路径] --deep-prompt --json`。
  2. 立即向作者回报第 1 层确定性规则命中项；将 `--deep-prompt` 产出的无剧透提示词与 Schema 交隔离子代理完成第 2 层语义深校（`ooc`, `pov_leak`, `timeline`, `spatial`, `setting_conflict`, `continuity`）。
  3. 合并呈报两层问题与建议，经作者同意后才改写正文。
- **同步设定回写世界书**：
  1. 执行 `ygg novel sync-prompt [项目目录] <章节相对路径> [--out <提示文件>] [--json]`，交隔离子代理产出含 4 类数组（`newRoles`, `newEntries`, `dynamicEvents`, `confirmEvents`）的提案 JSON（回写文本须遵守世界书第四层红线）。
  2. 先跑 `ygg novel sync-apply [项目目录] <章节相对路径> --proposal <提案JSON> --dry-run --json` 预演校验至 `ok: true`。
  3. 展示 4 类明细与拟写文件清单并获作者明确确认后，去掉 `--dry-run` 正式回写 `世界书/`（内核自动置 `已记账: true`）。

## 扮演协同与成书导出

- **从本章扮演**：`ygg novel play [项目目录] <章节相对路径> --save <saveId> [--saves-dir <目录>] [--living] [--force] [--json]`，初始化真实存档后转交 `ygg-play`。
- **扮演改编成章**：`ygg novel adapt [项目目录] --save <saveId> [--saves-dir <目录>] [--from <起轮>] [--to <止轮>] [--out-chapter <章节相对路径>] [--prompt-only] [--json]`，剥离系统残片后按 [写作与改编准则](references/writing-rules.md) 润色定稿。
- **成书导出**：`ygg novel export [项目目录] --format <md|txt|epub> --out <输出文件> [--scope <main|all|branch:<ID>|chapter:<路径>>] [--json]`；汇报输出路径、章数、字数与字节数。
