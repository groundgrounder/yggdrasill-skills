# Skeleton Fields & Checks

Self-contained reference for **Story Skeleton** (`ygg-skeleton`), covering the 5 hard `核心参与者` mechanics, change-table matrix, `none` lifetime exclusion, year-start comparison trap, 3-value logic, 5 event-tree redlines, 4 mechanical split tests, character-group/profile resolution, and arc/worldline/opening validation.

---

## 1. Five Hard Mechanics of `核心参与者` (Core Participants — Minimize!)

`核心参与者` is not a cast list or bystander list — it drives 5 hard runtime mechanics:

1. **Hard exclusion prerequisite (highest priority)**: Disabling any core participant excludes the entire event (`已排除`), overriding time window and gates during sealing, solving, pending commits, and live play. List only groups **without whom the event cannot happen**. **World events normally use `核心参与者: []`** so disabling one supporting character never collapses the story arc.
2. **Candidate routing admission**: During roleplay, candidate events enter context only if a core participant is present, the event's `地点` intersects the location chain, or `核心参与者` is `[]`. Higher count of present core participants ranks earlier.
3. **`实际参与者` source**: Sealed and auto-confirmed events copy `核心参与者` directly as `实际参与者` (during play, unioned with explicitly named participants). `实际参与者` governs `角色已出场`, `出场自动` initialization, and shared-experience routing recall.
4. **Change-table enablement guarantee**: Every character group targeted by a branch's `变化` path or map key must either sit in `核心参与者` or be positively guaranteed enabled by event + branch gates (only `角色启用`, `角色版本`, `角色已出场`, `角色状态`, `同处` provide guarantees), else static check raises `变化.角色未保证启用`.
5. **Opening UI mandatory lock**: Selecting an event (value ≠ `未发生`) in opening `历史选择` locks all of its `核心参与者` as mandatory-enabled groups.

---

## 2. Character Group Rules (`角色/{groupID}/角色组.yaml`)

- **Named protagonists must be standard character groups**: Create every original or adapted named protagonist under `角色/{ProtagonistID}/` (e.g., `分类: 主角`, `初始化方式: 出场自动`, `初始所在`) — never inside `扮演准则/`. Prohibitions against `玩家` in `核心参与者` and `变化` block only the literal reserved word `玩家` (anonymous custom-player slot); named protagonist IDs work normally everywhere including `卡面.yaml` `扮演角色组`.

### Field Definitions

- **Group fields**: `显示名` (defaults to ID), `别名` (≥ 2 chars, **no single-char aliases**; unique within group across variants), `角色包`, `分类` (from `设定/角色分类.yaml`), `默认启用` (bool), `默认版本`, `初始化方式` (`显式确认` / `出场自动`), `初始所在` (location ID), `版本` (list of `{版本ID, 显示名, 别名, 简介}`), `档案` (non-empty list matching `档案/` subfolders).
- **Single-variant vs. multi-variant**:
  - No `版本` key → omit `默认版本` and profile `适用版本` (`版本ID` equals `角色组ID`).
  - Writing `版本` (even 1 item) → both `默认版本` and every profile's `适用版本` are required.
- **Profile item fields**: `档案ID` (matches subfolder), `适用版本`, `默认` (bool, max 1 per variant; default profile omits `生效条件`), `前置档案`, `生效条件` (required on non-default profiles; must contain at least 1 positive `事件确认` or positive `世界线`, using sealing-evaluable conditions referencing prior state), `初始能力`, `初始装备` (non-empty list of `{装备ID, 状态, 位置}`, unique IDs, status from `词表.装备状态`).
- Every profile folder requires `角色印象.txt`. When a group-root `基本信息.txt` baseline exists, stage `基本信息.txt` holds deltas only (omit if unchanged); otherwise each stage holds a complete `基本信息.txt`. No other files belong in stage folders.
- `初始能力` inherits/overrides along `前置档案` (rank maps merge by key, single ranks overwrite, sets replace whole list and allow `[]`). `初始装备` never inherits implicitly — declare explicitly per stage.

### Initialization Lifecycle

- **`初始化方式` defaults to `显式确认`**: Setting a never-appeared group to `在场: true` in `写场景` raises `协议.场景` unless initialized first via `确认初始化`. Large casts should opt non-critical supporting characters into `出场自动`.
- **Initialized once per lifetime**: Writes `初次登场·{groupID}` (branch `初始化`) and sets `已初始化: true`; stage switches never re-initialize.
- **Fill-missing only, never overwrite or steal**: Fills missing rank keys/sets/gear only; never restores keys in `能力移除记录`; skips `唯一: true` gear already held elsewhere.

### Profile Resolution Rules

- **`前置档案` expresses chronological replacement, not priority**: Follows only profiles valid for the current variant; any active ancestor is superseded. Keep chains acyclic and overlapping variant scope.
- **Parallel stage mutual exclusion**: Two non-default profiles without a predecessor link that can be active simultaneously trigger `抽样.档案冲突`. At runtime, conflict or zero active profiles drop the entire profile body (leaving only ID and display name).
- **4096 combination cap**: If event states referenced by a variant's stage conditions exceed 4096 combinations, sampling warns `抽样.组合过多` and skips that variant.

---

## 3. Event Structure (`历史/事件/{eventID}/事件.txt`)

- **Required**: `事件ID` (matches folder), `事件概要`, `主类型`, `标签`, `事件结果`, `触发时间` (`{最早, 最晚}`), `确认策略` (`自动确认` / `条件确认` / `仅作候选`), `核心参与者` (no `玩家`), `默认分支`, `分支`.
- **Optional**: `事件标题`, `影响范围`, `地点` (**not a gate**, routing relevance only), `门槛`, `关联事件` (author ref only, no self-ref), `叙事条件`, `公开信息`, `隐秘信息`.
- **Branch fields**:
  - Required: `分支ID` (unique within event), `分支条件` (distinguishable condition text), `分支结果`.
  - Optional structural: `门槛` (an `自动确认` event with any gated branch **must include an ungated fallback branch**, else `分支.缺兜底`), `变化` (`{路径, 操作, 值}` list).
  - **Four branch-override text fields (optional)**: `事件概要`, `影响范围`, `公开信息`, `隐秘信息`. On **confirmed/pending** events, declared branch fields **override** top-level fields (no concatenation); **hidden during candidate stage** to prevent spoilers.
- **Branch selection order**: If the event gate holds but no branch gate holds, status is `不适用` (excluded). Sealing/pending prefers `默认分支` *only* if its gate holds; otherwise selects the first passing branch in file order.

---

## 4. `触发时间` Semantics

- **Window**: Year-only (`{前缀}{year}年`) or day precision (`{前缀}{year}年{MM}月{DD}日`); avoid month-only. Both `最早` and `最晚` required (`最早` start < `最晚` end). Events have no duration — use `事件串` for spans.
- **BCE syntax**: `{前缀}前{year}年` or `{前缀}前{year}年{MM}月{DD}日` (`前001年` precedes `000年`; never `前000年`).
- **Year-start comparison trap**: When checking `事件树.前置超出窗口` and `事件树.前置倒流`, **year-only dates use `01月01日` as their start**. If an earlier prerequisite in the same year is day-precise (e.g., `04月01日`) and a later event uses year-only, `01月01日 < 04月01日` triggers an error. Fix by setting the later event's `最晚` to year-end day (e.g., `12月30日`) or matching precision — never fabricate `01月01日` for unknown source dates.
- **Solving order**: Ascending by `触发时间.最晚` start (tie-break: code point). Later-written state enabling an earlier event raises `封卷.时间顺序冲突`.

---

## 5. Condition Evaluation Rules

- **Combinators**: `all` (AND), `any` (OR), `none` (NOR) — non-empty lists, never `null`. Even-nested `none` makes `事件确认` positive; odd-nested `none` makes it an exclusion.
- **All 12 condition types**:
  | Condition | Params | Sealing-Evaluable | Key Boundary |
  |---|---|---|---|
  | `角色启用` | `角色组ID` | Yes | Guarantees enablement |
  | `角色版本` | `角色组ID`, `版本ID` | Yes | Guarantees enablement |
  | `事件确认` | `事件ID`, opt `分支ID` | Yes | Effective state == 1; inside `none`, lifetime exclusion |
  | `事件串状态` | `事件串ID`, `状态` (`未开始`/`进行中`/`已结束`) | Yes | Prefer over `none` for ordering |
  | `当前时间` | `比较` (`小于`/`大于等于`), `值` (date) | Yes | Prefer over `none` for "before date" |
  | `剧情标记` | `标记ID`, `比较` (`等于`/`不等于`), `值` | Yes | Missing flag is unknown |
  | `角色状态` | `角色组ID`, `字段`, `属于` (list) | Yes | **Only `所在` (matches ancestors) and Layer-2 enum fields** (map keyed to entry); guarantees enablement |
  | `同处` | `角色组ID` (≥ 2) | Yes | Disabled → false; unknown location → unknown; guarantees enablement |
  | `角色已出场` | `角色组ID` | Yes | Present, initialized, or confirmed participant; guarantees enablement |
  | `世界线` | `世界线ID` | Yes | Requires declared worldlines |
  | `当前场景` | `地标`, `场景` | **No** | Allowed on `仅作候选` events only |
  | `在场实力人数` | `最低实力`, `最少人数`, opt `排除角色组` | **No** | Same; requires `综合实力: true` in `能力.yaml` |

- **Three-value logic (`true` / `false` / `unknown`)**: `none(unknown)` stays `unknown`; gates and profile conditions treat `unknown` as `false`. Always set `初始所在` for groups referenced by `所在`/`同处`.
- **`none` lifetime exclusion rule**: Once event A confirms, every subsequent commit re-checks its `none` exclusions; if excluded event B confirms later, `协议.排斥冲突` fires (or `封卷.配置冲突` at sealing). Use `当前时间` or `事件串状态` when you only mean "before B".

---

## 6. `变化` (Change Table) Matrix

Each entry is `{路径, 操作, 值}`. Path roots: `世界.剧情标记.{flagID}`, `世界.{layer2WorldField}`, `角色.{groupID}.{field}` (including `所在`, `装备.{itemID}`, and ability dimensions).

| Field Kind | Path | Allowed Ops | Value & Runtime Semantics |
|---|---|---|---|
| Story flag | `世界.剧情标记.{flagID}` | `设定` | Required; must be declared value |
| Scalar (enum/ref/text/`所在`) | Field path | `设定` | Required; `所在` must be location ID |
| Set (identity/knowledge/set dim) | Set field path | `新增`, `移除` | **`值` required for both**; item-level add/remove only |
| Map (relations/positions/custom) | Key path, e.g., `关系.{groupID}` | `设定`, `新增`, `移除` | `新增` writes only if missing; **omit `值` on `移除`** |
| Number / numeric map | Field or key path | `增加`, `减少` | Positive int ≤ `单次增减上限` (default 100); starts from 0 if unset, clamped |
| Rank dim (single / rank map) | Dim or key path | `提升`, `设定`, `移除` | `提升` never downgrades (clears removal record); `设定` allows downgrade; **omit `值` on `移除`** (records `能力移除记录`) |
| Equipment | `角色.{groupID}.装备.{itemID}` | `新增`, `设定`, `移除` | `{状态, 位置}` for `新增`/`设定`; **omit `值` on `移除`** |

- **`唯一: true` gear in presets**: `新增` skips if anyone already holds it. To transfer ownership forcibly, use `设定` (auto-removes from prior holder) or explicitly `移除` first.
- **Write bans**: Never write engine-owned `能力移除记录` or `已初始化` (`变化.协议字段`). Never use reserved word `玩家` in preset paths, keys, or refs (`变化.玩家`). `事件结果` and changes cross-check via `事件.结果缺支撑` / `事件.结果遗漏` (reserved supporter `档案切期`).

---

## 7. What-If Design Principles

1. **True causality only**: Order goes in `触发时间`, not fake gates.
2. **Minimize `核心参与者`**: **World events stay `[]`**.
3. **Separate world events from personal consequences**: World event writes world-level state only; separate personal-consequence events gate on the world event and branch on `所在`, `同处`, `关系`, or ability with an ungated fallback.
4. **Multi-branch key turns**: Downstream events gate on exact branch IDs.
- **State-driven guidance**: Key gates read `所在`/`同处`/`角色状态`/`剧情标记`/`事件串状态` so dynamic play naturally reconnects to the tree.
- **First-meeting anti-reentry**: Guard first-meeting events with `none: [{角色已出场: {角色组ID: ...}}]` so meeting early skips redundant replays without disabling later autonomous events.

---

## 8. Five Event-Tree Redlines

1. **Atomization + 4 mechanical split tests** (no "A and B" bundles): ① counterfactual independent outcome; ② `核心参与者` orthogonality; ③ cross-day/cross-location split (use `事件串` for spans); ④ single-focus branch. Only indivisible named interactions exempt.
2. **Admission gate**: Backstory in default profile; events must pass ≥ 1 of 3 checks (changes/profile switch, causal prerequisite, player-alterable highlight).
3. **True causality**: Time order in `触发时间`; decouple world/faction events from protagonist errands.
4. **`确认策略` triad**:
   | Policy | Sealing | Roleplay | Best For |
   |---|---|---|---|
   | `自动确认` | Fills history if gated | Confirms when window closes even off-screen | World events, politics, hidden plots, anchors |
   | `条件确认` | Fills history if gated | Confirms only if played out; expires otherwise | Personal duels, romance, mentorship, skippable beats |
   | `仅作候选` | Skipped at sealing | Triggered only in matching scene/conditions | Optional side quests & hidden flavor |
5. **`主类型` & calendar precision**: Match actual impact tier; year-only when month/day unknown (avoid fabricated `01月01日`).

---

## 9. Related Objects

- **`历史/事件串/{arcID}.yaml`**: `概述` (no ending spoilers — stays in context every turn!), `事件` (max 1 arc per event), `结局` (`{事件ID}` or `{事件ID, 分支ID}`). Starts are inferred (≥ 1 required).
- **`历史/世界线/{worldlineID}.yaml`** (optional): `概述` (req), `默认` (max 1 `true`), optional `角色组` overrides; optional `世界概况/世界线/{id}/*.txt`.
- **`历史/开局选项.yaml`**: `自由组合` (bool, default `false`), `选项` (`{事件ID, [问题], 选项}`; no `仅作候选` events).
- **`历史/开局方案/{planID}.yaml`**: `概述` (req), `世界线` (req if multi-worldline, omit if single), `开局时间`, `开局地点`, `角色组`, `历史选择` (only keys declared in `开局选项.yaml`, ending ≤ opening start). Override order: `角色组.yaml < 世界线 < 方案 < input`.
- **Project-root `卡面.yaml`**: Holds default `开局.玩家` (e.g., `{模式: 扮演, 扮演角色组: <ProtagonistID>}`), Act-1 `开场白`, and optional `开场命令`/`按方案`, shared by desktop **Roleplay** and ST export. Never put Act-1 openings inside `世界书/扮演准则/`.
- **`作者资料/出处/*.yaml` event records**: `{事件ID, 来源}` only.
- **Naming & display bans**: IDs safe (no `.` `/` `\`, no reserved `玩家`/`__proto__`/`constructor`/`prototype`). YAML display strings (`显示名`, `别名`, `简介`, `概述`, `问题`, options) obey all 25 banned terms and em-dash rules.

## 10. Layer-3 Exit Commands

- `ygg check <worldbook-dir> [--json]` (review `事件.疑似拼盘` and `事件.世界事件含核心参与者`)
- `ygg if <worldbook-dir> [--worldline <id>] [--plan <id>] [--exclude <eventID>]... [--branch <eventID>:<branchID>]... [--disable-group <groupID>]... [--json]`
- `ygg preview <worldbook-dir> <groupID> [--worldline <id>] [--time <date>] [--plan <id>] [--show-state] [--json]`
- `ygg tree <worldbook-dir> [--out <file>] [--stats-only] [--json]` (or inspect visually in the client Workbench)
- References: [`docs/参考/角色.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/参考/角色.md), [`docs/参考/事件.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/参考/事件.md).
