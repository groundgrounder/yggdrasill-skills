---
name: ygg-play
description: 扮演：零预设开局、挂载世界书或角色卡、快转酒馆卡、推进每轮扮演、撤销进度与导出续章时使用。
---

# 扮演

与玩家共享同一份本地世界书，支持零预设起局与挂载既有作品/角色卡。面向玩家一律用「扮演」「扮演偏好」「保存」「第 N 轮」。

## 适用宿主与执行方式

| 宿主 | 调用方式 | 后台记账与边界 |
|---|---|---|
| **外部命令行宿主** | `ygg play ...`（未装则提示 `npm install -g github:groundgrounder/Yggdrasill` 或用 `node <世界树仓库>/cli/ygg.mjs play ...`） | 宿主**内置通用子代理**承担 `ygg-bookkeeper` |
| **外部独立 MCP 宿主** | `ygg mcp` 或外部接入的 `yggdrasill-mcp`，调用 `ygg_play_*` 与 `ygg_norms_*` | 宿主隔离子代理生成同步 JSON 后调用 `ygg_play_commit` |

- **Yggdrasill 客户端边界**：客户端内的互动扮演由工作台独立的**「扮演」模块**直接承载，AI 助手不加载 `ygg-play`。若在客户端助手会话中被误触发，直接引导用户切换到工作台「扮演」页面，仅协助准备 `世界书/`、`地图/` 与 `规范/` 预设。

默认存档目录为 `saves/`（或设 `YGG_PLAY_SAVES_DIR` / `--saves-dir`）。固定本局工作目录与存档 ID。

## 开局与挂载

- **零预设开局**：确认背景、开局日期、扮演方式、场景与五类扮演偏好：文本规范（跟随作品默认/关闭/`内置默认`/自定义预设）、文风（跟随作品默认/不限定/6 套内置或自定义预设+人称/篇幅）、旁白角色（关闭/`客观史官`/`场外吐槽役`/自定义预设或内联四字段）、动态新增设定（`--living`）、结尾行动选项（`text`/`native`/关闭）。按 [零预设规格与快转指南](references/sandbox-spec.md) 写 `spec.json`（首选键 `扮演偏好`），执行 `ygg play sandbox-init <saveId> --spec spec.json`（自动开动态扩展）。
- **挂载既有作品或角色卡**：先运行 `ygg play inspect <来源>`（附独立世界书加 `--lorebook`；输出大加 `--out`）。
  - `yggdrasill-card` / `yggdrasill-project`：展示方案、世界线与角色并确认偏好，执行 `ygg play card-init <saveId> --source <来源>`（默认只读；动态补条目加 `--living`；覆写见参考页）。
  - `sillytavern`：按 [参考页](references/sandbox-spec.md) 清洗 HTML/EJS/MVU/宏残片并提炼为 `spec.json`，确认日期、扮演方式与偏好后执行 `sandbox-init`；需正式多期重构时转交 `ygg-migrate`。

**完成标准**：存档已初始化并取得开场白、有效状态与本局偏好。

## 每轮扮演

1. **取上下文**：`ygg play context <saveId> [--input <文本> | --input-file <文件>] --json` 读取上下文与 `preferences`。遇 `stage: "pending"` 先等后台记账完成，或经玩家同意 `ygg play stage <saveId> --clear` 后重取。
2. **写纯正文并暂存**：按 [叙事准则](references/narrative-rules.md) 仅以玩家所见所知续写纯正文，无论 `turnOptions` 开关均停在现场镜头切口（不抛选项、不提问或集体定格收尾）。命令行宿主写 `<saves-dir>/.tmp/<saveId>/draft.txt` 后执行 `ygg play stage <saveId> --narration-file <正文文件> --input <玩家输入>`（多行或含特殊字符改用 `--input-file <文件>`；仅无玩家发言的开场轮可省略）。
3. **隔离记账**：候选事件、未到剧情与动态伏笔只交给后台侧。用宿主**内置通用子代理**，不建 `.agents/agents/` 文件、不调 `define_subagent`。将 [后台记账说明](references/bookkeeper-agent.md)、工作目录、存档 ID、存档目录与 `stage` 返回路径交给它。支持异步的宿主后台派发并继承当前模型；仅同步宿主同步完成；无子代理宿主场外告知后串行兜底。
4. **先发正文再收尾**：原样发出纯正文（选项绝不入 `draft.txt` 与存档），再按 `turnOptions` / `turnOptionsMode` 结束：
   - `text`（默认）：正文外 `---` 后附 2–4 条不同方向极简编号参考，注明可回复编号或自由输入并结束。
   - `native`：调用宿主原生提问控件给 2–4 条参考；无控件宿主自动降级 `text`。
   - 关闭：发完纯正文直接结束。
5. **回传确认**：后台返回时只输出 `message`（`（已保存 · 第 N 轮 · 时间 · 地点链[ · 场景]）`），不续写；遇旧词先规范化。失败先后台重试，无法自修才场外说明。
6. **长局切换**：连续 20–30 轮上下文变厚时，可压缩或新开会话沿用同一存档 ID。

**完成标准**：纯正文送达，玩家本轮输入已随 `stage` 落盘无遗漏，选项与确认提示严格隔离在正文外，本轮已保存。

## 创作规范与预设共创

支持把文本规范、文风与旁白角色保存为 `<作品目录>/规范/` 下的纯 Markdown 预设，并与 `世界书/` 平级隔离（详见 [规格与速查](references/sandbox-spec.md)）：

1. **查看或导出底稿**：`ygg norms list [项目目录] [--category <文本规范|文风|旁白>]` 查看现有预设与默认绑定；`ygg norms show [项目目录] <类别> <名称> --raw` 导出完整底稿（内置 `内置默认`、6 套文风与 2 套旁白示范只读）。
2. **共创并保存预设**：与玩家对话打磨规则后，执行 `ygg norms save [项目目录] <类别> <预设名> --file <文件> [--force]` 存入 `<作品目录>/规范/{文本规范,文风,旁白}/<预设名>.md`。
3. **询问绑定范围**：明确询问玩家是绑定为全作品共用默认（`ygg norms use [项目目录] [--text-norms ...] [--style ...]`），还是仅作用于当前存档（`ygg play config <saveId> --text-norms / --style-preset / --narrator-preset`）。

外部独立 MCP 宿主可调用 `ygg_norms_*` 或 `ygg_play_config` 协作读写；在 Yggdrasill 客户端内则由 AI 助手共创 `规范/` 预设后，直接在「扮演」模块的扮演偏好中选用。

## 场外操作与导出衔接

- 常用命令：`list`、`status`、`cast [--role] [--present] [--json]`、`undo --to <轮次>`、`check`、`stage --clear`、`ygg norms` 及扩展 `config`（含 `--text-norms`/`--style-mode`/`--narrator-preset`/`--living`，参数见 [参考页](references/sandbox-spec.md) 与 `--help`；`config` 仅改 `session.json`）。
- 导出续章：`ygg play export <saveId> --out <新项目目录>`（可选 `--plan-id`, `--adopt-player`, `--promote-events`, `--pack`），汇报路径、摘要与警告。
- 写作衔接：`ygg novel play [项目目录] <章节> --save <saveId> [--living]`；`ygg novel adapt [项目目录] --save <saveId> [--from] [--to]` 或转交 `ygg-novel`。
