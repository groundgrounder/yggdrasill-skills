# 隔离子代理说明

本页定义 `ygg-novel` 使用隔离子代理执行**第 2 层无剧透防吃书深度审校**与**同步设定回写世界书**的调度规则、契约与预演保存流程。

## 调度通用规则

1. **只用内置隔离能力**：外部命令行宿主使用宿主**内置通用子代理**并继承当前模型；客户端内置 Agent 使用 **`run_isolated_subcall`**。不在 `.agents/agents/` 创建自定义 Agent 定义文件，也不调用 `define_subagent`。无子代理宿主先场外说明，再按串行流程兜底并维持只读与防剧透边界。
2. **作者拍板边界**：防吃书审校严格只读，由作者决定是否改稿；同步设定先经 `--dry-run` 预演并展示摘要，获作者明确确认后再正式写入。

---

## 模式 A：第 2 层无剧透防吃书深度审校

### 1. 主代理触发命令

```sh
ygg novel check [项目目录] [章节相对路径] --deep-prompt --json
```

省略 `[章节相对路径]` 时检查全书；指定章节时聚焦该章（仍校验同序列前序顺叙章时间水位线与所属支线 `支线.yaml`）。第 1 层确定性快检固定覆盖 5 类规则：`reference`、`timeline`、`character_lifecycle`、`spoiler`、`branch_choices`；命中项立即原文回报作者。

### 2. 子代理契约

将 `--json` 输出中的 `deepPrompt`（单章）或 `deepPrompts[]`（全书逐章）的 `messages`（已剥离未来事件详情）与 `schema` 交给只读隔离子代理，聚焦审查 6 类语义问题：`ooc`、`pov_leak`、`timeline`、`spatial`、`setting_conflict`、`continuity`。

```json
{
  "summary": "简短审校结论",
  "issues": [
    {
      "severity": "error | warning | info",
      "category": "ooc | pov_leak | timeline | spatial | setting_conflict | continuity",
      "title": "问题标题",
      "excerpt": "正文摘录片段",
      "explanation": "对照已确立事实的冲突说明",
      "suggestion": "供作者参考的修订建议"
    }
  ]
}
```

主代理合并第 1 层与第 2 层结果呈报作者，由作者决定采纳项。

---

## 模式 B：同步设定回写世界书

### 1. 生成提炼提示词

```sh
ygg novel sync-prompt [项目目录] <章节相对路径> [--out <prompt.json>] [--json]
```

命令返回 `system`, `user`, `messages`, `schema`, `libraryFieldSchemas` 与 `knownIds`。

### 2. 产出 4 类增量提案 JSON

仅基于本章**已确立的正文事实**提炼以下 4 类顶层数组（无新增填空数组 `[]`，跳过 `knownIds` 已有 ID）：

| 顶层键 | 用途 | 必填与关键字段 |
|---|---|---|
| `newRoles` | 新登场且有长期价值的具名角色 | 必填 `id`；可选 `显示名`、`别名`、`性别`、`出生年`、`种族`、`出身`、`体型或外貌`、`体貌特征`、`穿着习惯`、`初始所在`、`核心身份`、`行为准则`、`价值优先`、`自称与称呼`、`通用反应`（`[{情境, 表现}]`）、`表现禁区` |
| `newEntries` | 新地点、势力、装备、技能或自定义库条目 | 必填 `库名`、`id`；按声明可选 `名称`、`上级`、`唯一`、`字段`（`按种类` 库填齐分级字段） |
| `dynamicEvents` | 本章确立的新动态事件与状态变化 | 必填 `id`、`事件概要`；可选 `事件标题`、`主类型`、`标签`、`事件结果`、`影响范围`、`触发时间`（`{最早, 最晚}`）、`地点`、`核心参与者`、`公开信息`、`隐秘信息`、`变化`（`[{路径, 操作, 值}]`，操作取 `设定`/`增加`/`减少`/`新增`/`移除`；可引用同轮 `newRoles`/`newEntries`） |
| `confirmEvents` | 本章已确认发生的预设事件及分支 | 必填 `事件ID`、`分支ID`；可选 `实际时间`、`实际参与者`、`备注` |

**世界书回写红线**：写入 `世界书/` 的所有文本须遵守第四层规范——避开系统/元数据禁词（`FORBIDDEN_TERMS`）、空泛套话（`WRITING_TERMS`）与破折号连用（`——`），采用客观克制的世界内视角陈述；纪年字段符合 `世界书/设定/纪年.yaml` 格式；一次性路人与未定案揣测留稿外。

### 3. `dry-run` 预演 → 作者确认 → 正式保存

1. **预演校验**：`ygg novel sync-apply [项目目录] <章节相对路径> --proposal <提案JSON文件> --dry-run --json`。内核依次校验 `json`、`schema`、`redline`、`worldbook`、`proposal` 与 `worldbook-check`（0 新增世界书错误，磁盘零写入）；失败时按 `stage` 与 `errors` 修正后重跑至 `ok: true`。
2. **展示摘要待确认**：向作者汇报 `applied` 的 4 类明细及 `writtenFiles` / `movedFiles` 清单。
3. **正式保存**：获确认后去掉 `--dry-run` 执行 `ygg novel sync-apply`，内核正式写入增量文件并将该章 Frontmatter 置为 `已记账: true`。
