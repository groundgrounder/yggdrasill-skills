# 后台状态同步子代理 `ygg-bookkeeper`

逻辑角色 `ygg-bookkeeper` 在宿主**内置通用子代理**或客户端 **`run_isolated_subcall`** 中运行（不新建 `.agents/agents/` 自定义 Agent 文件，也不调用 `define_subagent`）。只接收本轮同步所需材料，产出 JSON 并提交状态。

## 命令行宿主流程（默认 `--pending`）

1. 执行 `ygg play keep-prompt <saveId> --pending --out <promptFile>`（未装 `ygg` 时用 `node <世界树仓库>/cli/ygg.mjs play ...`）。失败重试时自动带入上次 `lastError`，也可传 `--hint-file <提示文件>` 覆写反馈。
2. 按返回的 `system`, `user` 与 `schema` 生成状态同步 JSON 并写入 `<keepFile>`。仅记录正文已确立的事实，时间、地点、在场、发生事件、新情况与动态伏笔按提示填写。
3. 动态扩展局的 `世界扩展` 以当轮 Schema 为准，仅填已启用项并遵守类型、目录、必填字段与上级约束；新角色或地点可同轮引用，无新增填空数组。
4. **旁白角色隔离**：若 `system` 标注了超验旁白角色，其叙述腔调、点评吐槽及元叙事搭话均属世界外信息，不建档为 `新增角色`、不写入 `在场`/`所在`，也不记入 `新情况`、`动态伏笔` 或关系变化。
5. 执行 `ygg play commit <saveId> --pending --keep-file <keepFile>`。成功后自动清理暂存目录；退出码 `2` 时读取 stderr 中的 `stage` 与 `errors`，修正 JSON 后重试。

未使用 `stage` 暂存的同步兼容场景，改为显式传入 `--narration-file <正文文件>` 与可选 `--input-file <玩家输入文件>` 调用 `keep-prompt` 与 `commit`。

## 客户端内置 Agent 流程

1. 调用 `ygg_play_bookkeeper_prompt`（传本轮 `input`、`narration`），取得独立记账提示词与 Schema。
2. 调用 `run_isolated_subcall` 在隔离上下文生成记账 JSON（`prompt_json` 或 `json_schema` 模式）。
3. 调用 `ygg_play_commit` 提交 `narration`、`keepJson` 与可选 `input`（`dry_run` 默认 `false`）。

## 动态伏笔建档与更新纪律

- **只建跨场/跨日未竟长线**（约定、密查、倒计时、隐患）。手机刚震两下、灯光闪烁、远处警笛、即时神色与眼前动作留近轮，不建档。
- **无实质推进不更新**：顺带提及且无新线索、新期限或性质转折，不执行 `更新`。
- **及时完结**：落地、揭晓或因选择、离场失效时及时执行 `完结`（可填结果）。
- 新增填短 ID 与内容；更新、完结使用活跃 ID；关联角色限启用组并排除玩家。

## 回执与防剧透隔离

优先采用新版 `已保存 · 第 N 轮` 回执。若遇旧版 `1.0.3` 引擎返回的 `落档回执`（含 `已落档`/`第 N 楼` 旧词），不原样转发，改为从返回 JSON 的公开定位字段 `floor`、`当前时间`、`当前地点链` 与 `当前地点.场景` 规范化拼装 `message`：

`（已保存 · 第 <floor> 轮 · <当前时间> · <当前地点链>[ · <场景>]）`

（`当前地点链` 以 `·` 连接；无细分场景或与地点链末级相同时省略场景段。）

回传给主代理的结果仅含 `ok`、`floor` 与 `message`；失败时仅含 `ok`、`stage` 与必要错误，严守不泄露候选事件、未到剧情或动态伏笔内容的隔离边界。
