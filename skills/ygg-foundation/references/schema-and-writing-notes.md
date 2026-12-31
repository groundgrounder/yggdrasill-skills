# Schema & Writing Notes

Self-contained reference for **World Foundation** (`ygg-foundation`), covering all declaration files in `世界书/设定/`, the 7 field-declaration syntaxes, the 9 `yggdrasill.yaml` runtime parameters, single-source rules, and full banned-term / ID boundaries.

## 1. Command Conventions

- Prefer `ygg <cmd>`; when off `PATH`, run `node <yggdrasill-repo>/cli/ygg.mjs <cmd>`.
- Init: `ygg init <project-dir> [--era-prefix <prefix>] [--year-digits <int>] [--months <int>] [--days-per-month <int>] [--force] [--json]`
- Static check: `ygg check <worldbook-dir> --static-only [--json]`
- Default templates: [`defaults/设定/`](https://github.com/groundgrounder/Yggdrasill/tree/main/defaults/设定)
- Worldbook reference: [`docs/参考/世界书.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/参考/世界书.md)
- Character reference: [`docs/参考/角色.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/参考/角色.md)

## 2. Schema Declarations (`世界书/设定/*.yaml`)

`世界书/设定/` holds `.yaml` files only:

| File | When Required | Structure & Validation Boundaries |
|---|---|---|
| `纪年.yaml` | **Always required** | `前缀` (trimmed string), `年位数` (1–11), `月数` (1–99), `每月天数` (1–99 int or int array matching `月数`); no extra keys. Supports BCE-style `{前缀}前{year}年[MM月DD日]` (never `前000年`). Event dates use year-only or day precision (avoid month-only) |
| `事件分类.yaml` | **Always required** | `主类型`, optional `世界事件` (one of `主类型`), `标签`, `事件结果` (outcome → supporting fields list, may be `[]`). Valid supporters: Layer-1 skeleton fields, ability dimensions, Layer-2 character fields, `剧情标记`, and reserved `档案切期`. Declaring `世界事件` enables `事件.世界依赖个人` and `事件.世界事件含核心参与者` hints |
| `本局变量.yaml` | **Always required** | `词表` (first item is default; **always define `词表.装备状态` even with no equipment library**), `角色` (required map), optional `世界` map, optional `单次增减上限` (positive int, default `100`). Do not collide with Layer-1 skeleton fields (`在场`, `所在`, `装备`, `能力移除记录`, `已初始化`, `当前时间`, `当前地点`, `剧情标记`) or ability dimensions. Adjust/remove default `职位` if there is no `势力` library |
| `等级.yaml` | When declaring rank dims or `等级.*` refs | `{sequence}` → non-empty, unique rank list ordered low to high |
| `能力.yaml` | When `技能` library or `能力.*` refs exist | Both `维度` and `技能可用` are required (see Section 3) |
| `条目库.yaml` | When public entry libraries exist | `{library}` → `{分法, 分级 (req for 按种类), 上级类型 (opt for 按上下级), 字段}` |
| `剧情标记.yaml` | When story flags exist | `{flagID}` → non-empty unique value list (first item is opening default) |
| `角色分类.yaml` | **Required when any character group exists** | Non-empty unique `角色包` and `分类` lists |
| `文本规范.yaml` | Optional (Layer 5) | `禁用词`, `ID命名`, `档案追加字段`, `长度预算` (**tighten Layer 4 only**, never loosen; see Section 4) |
| `空间.yaml` | Optional | `基准单位`, `单位换算`, `时间基准`, `行程速率`, `默认行程`, optional `地形系数` (see `ygg-map`) |

## 3. Field Declaration Syntax

### 7 Field Forms, 3 Modifiers, 5 Value Domains, 5 Text Forms

Every field declaration must use **exact 1** of the 7 forms below (multiple or missing triggers `设定.字段声明`):

| Form | Applies To | Notes |
|---|---|---|
| `形态: <text-form>` | Entry libs, session vars, extra profile fields | Layer-4 text field |
| `取值: <domain>` | Same | Layer-3 constrained value |
| `引用: <lib / 角色组 / 事件>` | Same | Layer-3 reference to existing object ID |
| `子字段: {subkey: decl, ...}` | Same | Fixed non-empty subkey map |
| `映射: {键: decl, 值: decl}` | Same | Dictionary with uniform value structure |
| `数值: [min, max]` | **Session vars only** | Integer range (`min <= max`), clamped on update |
| `集合: <member-decl>` | **Session vars only** | Unordered unique set, updated only via `新增`/`移除` |

- **3 modifiers**: `必填` (bool); `列表` (bool, **`取值` or `引用` only**); `适用类型` (type list, **entry libs only**, referencing a single-value inline-list field `类型`).
- **5 value domains**: inline list (non-empty unique), `等级.<seq>`, `能力.<rankMapDim>`, `词表.<vocab>`, `纪年`.
- **5 text forms**:
  1. `文本`: non-empty single-line text (no newlines);
  2. `文本列表`: non-empty unique single-line string list;
  3. `短语列表`: no trailing sentence punctuation (`。！？；`);
  4. `情境列表`: list of single-key maps `situation: reaction`;
  5. `禁区列表`: every item **must start with `不`** ("do not").

### `能力.yaml` Dimension Rules

- **Three dimension kinds**:
  - `等级映射`: required `类型`, `等级` (rank sequence), `键` (unique list or `{groupName: [keys]}` unique across groups).
  - `单值等级`: required `类型`, `等级`; optional `综合实力` (bool; **at most 1 per project** for `在场实力人数` conditions).
  - `集合`: required `类型`, `成员` (`文本` or `{条目库: libName, 条件: {field: value}}`).
- **Two `技能可用` rules** (when `技能` library exists, **every skill must match exact 1 rule**):
  - `等级门槛`: required `适用`, `规则: 等级门槛`, `维度` (rank-map dim), `键字段`, `等级字段`; optional `键组`.
  - `集合持有`: required `适用`, `规则: 集合持有`, `维度` (set dim).

## 4. Extension Config Contracts

### `设定/文本规范.yaml` (4 Optional Keys)

- `禁用词`: additional banned terms triggering `文本.禁用词`.
- `ID命名`: namespace → rule map. Allowed namespaces: `全部`, `角色组ID`, `版本ID`, `档案ID`, `剧情标记ID`, `能力键`, `事件ID`, `{lib}ID`. `只用中文: true` works on all namespaces; `前缀字段: <field>` works on `{lib}ID` only (enforces `value·name`).
- `档案追加字段`: `基本信息` or `角色印象` → extra optional fields (no name collisions, never `必填: true`).
- `长度预算`: only these 4 keys, positive ints not exceeding Layer-4 defaults: `同名说明` ≤ `300`, `基本信息` ≤ `500`, `角色印象` ≤ `600`, `事件` ≤ `800`.

### Project-Root `yggdrasill.yaml` (9 Runtime Parameters)

Top level allows **only `运行参数`**, with non-negative integer values (unknown keys trigger `运行参数.格式`):

```yaml
运行参数:
  经历:
    条数: 6
    字符: 3000
  候选:
    条数: 4
    字符: 4000
  在场角色:
    完整人数: 6
    字符: 12000
  条目字符:
    默认: 1500
    # Optional per-library override: <libName>: <non-negative int>
  提及窗口: 2
```

## 5. Design Boundaries

- **Single-source redline**: Declare Layer-2 types, ranks, relationship stages, writable fields, and location lists once in `设定/` and entry libraries. **Never repeat those lists inside world overview, roleplay guidelines, guide files, or author notes** — templates generate them automatically.
- **One topic per file**: Split `世界概况/` and `扮演准则/` cleanly by topic (both inject in full every turn, so keep them lean). Keep custom entry libraries homogeneous.
- **Ability dimension choice**: Use `等级映射` only for universal categories truly ranked on that sequence. Unique signature moves, unranked arts, or innate physiques belong in `集合` (with `集合持有`) or profile `能力特征`.
- **POV compatibility in guidelines**: Default `扮演准则/` to the player's current in-scene perspective, compatible with custom players and playing any character group (unless intentionally single-protagonist).
- **`扮演准则/` container redline**: Because `扮演准则/` injects in full every turn, write only cross-scene POV, turn length, dialogue ratio, and tone rules. Never place protagonist or single-character appearance, ranks, abilities, gear, relationship notes, or Act-1 opening scenes here. Single characters belong in `角色/{group}/`; default protagonist, `开场白`, and Act-1 scenes belong in project-root `卡面.yaml` and `历史/开局方案/`.

## 6. Writing Redlines

- **Boundary leaks** (never in static text regardless of field name): `关系、婚姻、家系、职位、资产、持有物、伤势、当前穿着、能力的取得与丧失、当前所在`.
- **Four-question filter**: Would the model err without it? Info or decoration? Better as a list? Self-contained without the source?
- **All 25 `文本.禁用词` errors** (`.txt` prose and `.yaml` display fields): `stat_data`, `变量`, `schema`, `索引`, `路由`, `ID`, `状态0`, `状态1`, `状态2`, `状态0/1/2`, `候选事件`, `额外模型`, `冲突队列`, `条目`, `注册`, `挂载`, `加载`, `目录`, `记录规则`, `目录规则`, `统一格式`, `登记规则`, `引用边界`, `记录边界`, `维护`.
- **Format bans**: No U+2014 (`—`) / U+2015 (`―`) em-dashes in non-quote prose (`文本.破折号`); no standalone `<...>` wrapper tags (`目录.包裹标签`).
- **ID character safety**: Non-empty, no leading/trailing spaces, no `.` `/` `\`, and avoid reserved words `玩家`, `__proto__`, `constructor`, `prototype`. Reserved word `玩家` denotes only the runtime anonymous custom-player slot; **named protagonist groups** are distinct and must be created under `世界书/角色/{ProtagonistID}/`.
