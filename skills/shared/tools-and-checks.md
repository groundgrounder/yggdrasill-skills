# 工具速查

十六个官方 Skill（按四大板块归组：世界构筑 9 个，含可选空间地图；扮演 1 个、写作 1 个、SillyTavern 可选扩展 5 个）共用本页速查。本页固定调用口径、最小检查矩阵与 `作者资料/` 标准子目录速查。

- 命令行为、输出与错误码正本见主仓 [`docs/参考/命令.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/参考/命令.md)。
- 写作目录与 `ygg novel` 12 个子动作完整契约见主仓 [`docs/参考/小说.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/参考/小说.md)。

## 调用口径（任意作品目录均可执行）

优先使用 `ygg <命令>`（常规检查、推演、迁移、扮演与写作可直接 `npm install -g github:groundgrounder/Yggdrasill` 全局安装；如需使用命令行 `ygg pack` 打包 SillyTavern 角色卡，可在克隆主仓 `groundgrounder/Yggdrasill` 后执行 `npm ci && npm link`）。`ygg` 未加入 `PATH` 时改用 `node <世界树仓库>/cli/ygg.mjs <命令>`，`<世界书目录>` 与 `<项目目录>` 按当前工作目录（`cwd`）传参，不要求在代码仓库根执行。

打包命令格式为 `ygg pack [项目目录] [--face <卡面文件>] [--prepare-only] [--compatible <64位指纹>]...`。项目目录与 `--face` 均相对当前工作目录（`cwd`）解析；省略项目目录时取当前目录，`--face` 缺省为 `<项目目录>/卡面.yaml`。默认产物输出至 `<世界树仓库>/adapter/dist/<名称>.json`（全局或只读安装时回退为 `<当前工作目录>/adapter/dist/<名称>.json`）。

日常创作默认直接编辑真实作品目录；动手前确认目录有 git 或备份保护。只在两种情况下使用一次性临时副本：破坏性探测（如设定级反向清单探针——复制后删改待改值运行 `check --static-only --json`，用完即弃），以及试验仓库自带的 `examples/三国演义/` 示例。

## 命令

| 用途 | 调用 |
|---|---|
| 综合校验 | `ygg check <世界书目录> [--json]`（静态通过后执行抽样） |
| 上下文预览 | `ygg context <世界书目录> [--worldline <世界线ID>] [--time <纪年>] [--plan <方案ID>] [--state <本局JSON>] [--location <地标ID>] [--scene <场景文本>] [--present <角色组ID>]... [--message <文本>]... [--no-auto-init] [--raw] [--json]` |
| 事件树与台词统计 | `ygg tree <世界书目录> [--out <文件路径>] [--stats-only] [--json]` |
| 项目诊断 | `ygg status [项目目录或世界书目录] [--json]` |
| 初始化 | `ygg init <项目目录> [--era-prefix <前缀>] [--year-digits <整数>] [--months <整数>] [--days-per-month <整数>] [--force] [--json]` |
| 静态检查 | `ygg check <世界书目录> --static-only [--json]` |
| 溯源 | `ygg trace <世界书目录> <对象键> [--json]` |
| 如果视图 | `ygg if <世界书目录> [--worldline <世界线ID>] [--plan <方案ID>] [--exclude <事件ID>]... [--branch <事件ID>:<分支ID>]... [--disable-group <角色组ID>]... [--json]` |
| 初始化与状态预览 | `ygg preview <世界书目录> <角色组ID> [--worldline <世界线ID>] [--time <纪年>] [--plan <方案ID>] [--state <本局JSON>] [--show-state] [--json]` |
| 排版 | `ygg format <世界书目录> [--check] [--write] [--json]` |
| 档案迁移 | `ygg migrate <世界书目录> [--dry-run] [--multi-only] [--json]` |
| 打包（可选酒馆导出） | `ygg pack [项目目录] [--face <卡面文件>] [--prepare-only] [--compatible <64位指纹>]...` |
| 解包 | `ygg unpack <角色卡文件> -o <输出目录> [--force] [--json]` |
| 空间地图 | [空间地图](../ygg-map/SKILL.md) 使用 `ygg map`（`tree`, `distance`, `slice`, `canvas`, `validate-svg`，需 `Yggdrasill >= 1.1.0`）查询拓扑、测距、获取画布像素对照表与校验安全 SVG |
| 扮演 | [扮演](../ygg-play/SKILL.md) 使用 `ygg play` 管理存档、提交每轮状态同步与导出续章 |
| 写作 | [写作](../ygg-novel/SKILL.md) 使用 `ygg novel`（`init`, `list`, `new`, `branch`, `context`, `check`, `sync-prompt`, `sync-apply`, `play`, `adapt`, `export`, `config`）管理 `<项目目录>/小说/`、创作规范绑定、按视角无剧透写作、防吃书审校、同步设定、从本章扮演、扮演改编成章与成书导出 |
| 创作规范与多预设 | [扮演](../ygg-play/SKILL.md) 与 [写作](../ygg-novel/SKILL.md) 共用 `ygg norms`（`list`, `show`, `save`, `delete`, `use`, `import-st`，需 `Yggdrasill >= 1.2.0`）管理 `<项目目录>/规范/` 多预设池（`文本规范/`、`文风/`、`旁白/`）与作品默认 `配置.yaml`，与 `世界书/` 平级且不影响世界书哈希 |

修改前先运行一次检查，把已有错误与提示记作基线；修改后重跑同命令，只对新增失败负责。未执行的检查不得宣称通过。反映真实因果的跨级过渡提示（如 `事件.世界依赖个人`）允许保留并在复核清单中单列说明，不为凑「零提示」破坏真实因果；`事件.疑似拼盘` 与 `事件.世界事件含核心参与者` 提示应逐条排查处置。原台词与冻结原作原文的逐字核对不在 `ygg` 工具内自动读取原作，可由作者用一次性只读脚本比对 `作者资料/出处/` 与冻结原文完成人工核对。

### trace 对象键

| 类型 | 对象键写法 |
|---|---|
| 事件 | `事件:<ID>` |
| 事件串 | `事件串:<ID>` |
| 角色组 | `角色组:<ID>` |
| 档案 | `档案:<角色组ID>:<档案ID>` |
| 条目 | `条目:<库名>:<条目ID>` |
| 剧情标记 | `剧情标记:<ID>` |
| 世界线 | `世界线:<ID>` |
| 开局选项 | `开局选项:<序号>` |
| 开局方案 | `开局方案:<ID>` |

## 最小检查矩阵

按阶段列出世界构筑与可选酒馆扩展出口门禁（细则见各技能说明）：

| 层 | 出口检查 |
|---|---|
| 0 资料通读 | 不跑工具；门禁是覆盖完整、坐标可查、事件表红线与拼盘豁免通过、作者拍板 |
| 0 角色卡迁移（可选扩展，`ygg-migrate`） | 解包完整、映射表 100% 覆盖原卡字段与条目、总账坐标可查、作者拍板 |
| 1 基础设定 | `check --static-only` |
| 2 公共条目 | `check --static-only` |
| 可选 空间地图（`ygg-map`） | `ygg map validate-svg`（或内置 `ygg_map_save_svg_basemap` 自动校验）+ `check --static-only` |
| 3 故事骨架 | 完整 `check`（含排查 `事件.疑似拼盘` 与 `事件.世界事件含核心参与者`）+ `if` + `preview`（另可在 Yggdrasill 客户端工作台或结合 `ygg tree` 人工审树） |
| 4a/4b 角色档案与事件正文 | 完整 `check` + `format`（`--write` 后必重跑 `check`）+ `tree --stats-only` |
| 上下文校准（第 4 层收口） | `ygg context` 实测典型开局与多人拥挤场景上下文体量与预算审计，按需调优项目根 `yggdrasill.yaml` |
| 可选 外观定制（酒馆扩展，`ygg-theme`） | `theme-tool.mjs validate` 0 错误（核清未知键告警）+ 暗、亮与移动端离线预览无溢出 + `ygg pack` 验证世界书哈希不变 |
| 可选 角色卡打包（酒馆扩展，`ygg-pack`） | `ygg pack` 构建 + 产物四项核对（开场命令、构建清单、资料隔离、多方案导出） |
| 可选 角色卡检查（大型酒馆卡推荐，`ygg-playtest`） | 打包卡离线挂载 + 五维反原作剧本检查（含 `bundle.themes` 外观核验）+ 起止只读哈希核对 + 问题三分法裁决 |

按改动级别（建成后修订，见 [局部修订](../ygg-edit/SKILL.md)）：外观级（`<项目目录>/外观/`）直接交由 `ygg-theme` 处理；设定级执行 `trace` 或临时副本反向清单 + 完整 `check` + 相关 `if`；结构级执行 `trace` + 完整 `check` + 相关 `if` 与 `preview` + `format`；文本级执行 `check` + `format`，纯文本改动不要求运行 `if` 对比。

## `作者资料/` 标准子目录速查

`作者资料/` 放在世界书之外，不进入上下文，也不随 `ygg pack` 打包：

| 子目录 | 用途 |
|---|---|
| `作者资料/通读/` | 第 0 层分卷坐标账本（`分卷/`）、`活词表.yaml` 与 5 份全局总账 |
| `作者资料/迁移/` | 原卡盘点方案、`迁移映射表.yaml` 与 `原卡开场白.yaml` |
| `作者资料/出处/` | 事件级（`事件ID`, `来源`）与台词级（`事件ID`, `角色组ID`, `台词`, `来源`）出处记录 |
| `作者资料/暂存/` | 已写好待接回世界书的内容（保留相对布局）及 `暂存/暂存清单.yaml`（接回后删项） |
| `作者资料/候选/` | 尚未定案的草案与结构缺口备忘，定案写入世界书后移除 |
| `作者资料/归档/` | 撤下或废弃的内容，保留原世界书相对布局供回溯 |
| `作者资料/生成/` | 工具自动生成产物（如事件树导出），不手改 |
