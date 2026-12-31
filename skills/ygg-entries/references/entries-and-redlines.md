# Entries & Redlines

Self-contained reference for **Public Entries** (`ygg-entries`), covering library layout rules, `按上下级`/`按种类` validation boundaries, hidden `技能/` rules, and full wording/ID redlines.

## 1. Library Declaration Boundaries

- **Direct children of `世界书/`**: Each top-level key in `设定/条目库.yaml` maps directly to `世界书/{libName}/` (no wrapper folders; undeclared top-level folders trigger `目录.未声明目录`). Avoid `角色`, `历史`, `设定`, `世界概况`, `扮演准则`, and reserved words.
- **Built-in reserved keys**: Omit built-in `名称`, `ID`, and `{lib}ID` from library `字段`; omit built-in bool `唯一` from `装备` `字段` (redeclaring triggers `设定.字段声明`).
- **Instance keys**: `{lib}ID` is required and equals the filename (or directory name for folder instances). `名称` is optional (defaults to ID). Every other key must be declared in `字段`.
- If declaring `上级类型` or any field's `适用类型`, the library must declare a single-value inline-list field named `类型`.

## 2. Directory Organization Modes

| Mode | Hard Rules for Folders & Instances | Guide Files | Hierarchy & Validation |
|---|---|---|---|
| `按种类` | Requires `分级` (list of single-value enum fields). **Folder depth must equal `分级` length**, and each folder name matches that field's value (`条目.分级`) | Same-named `.txt` at library root and each category folder | None |
| `按上下级` | Mandatory for `地点`. **Every subfolder needs a same-named instance `.txt`** (`条目.上级类型`). A `.txt` named after its folder is an *instance*, not a guide | Only root `{lib}.txt` | Same-named instance's parent is the grandparent instance; others belong to the folder instance. With `上级类型`, **only types mapped to `[]` may live at root** |

- **Special check on same-named instances**: In `按上下级` libraries, same-named instance files (e.g., `地点/幽州/幽州.txt`) share two checks with guide files: the **11 `文本.系统视角` errors** and the **300-char `同名说明` budget warning**.

## 3. Engine-Read Libraries

- **`地点` (Locations)**: `地点ID` and hierarchy chain drive current location, location chain, `角色状态(所在)`, and `当前场景`. Also supports optional built-in spatial fields `坐标`, `独立空间`, `通道`, `底图` (do not redeclare in `条目库.yaml`; see `ygg-map`).
- **`装备` (Equipment)**: `装备ID` and optional built-in bool `唯一` (default `false`, enforces single holder across the session) drive initial gear, change tables, and uniqueness. Never state past/current owners in the entry itself.
- **`技能` (Skills — hidden hard rules)**:
  1. When `技能` exists, `设定/能力.yaml` must exist.
  2. **Every skill must match exact 1 rule** in `技能可用` (0 or ≥ 2 triggers `技能.可用规则`).
  3. Skills matching a `等级门槛` rule treat that rule's **`键字段` and `等级字段` as hidden required fields** (missing triggers `条目.缺必填` even without `必填: true`, and values must match the dimension's keys and rank sequence).
  4. **Context routing expands only skills usable by someone present**: even if mentioned in dialogue, unusable skills are skipped (`不可用`).

## 4. Atomicity Principles

- **Why atomic entries matter**: Routing activates entries by state reference, location chain, and exact ID/name mention window, with per-library character budgets. Bundling multiple objects into one entry breaks single-item selection/ownership, hides individual names from mention routing, and eats the library budget.
- **Library boundaries**:
  - `技能/` holds learnable/usable specific skills only; general theory belongs in a custom lore library, category guides, or `世界概况/`.
  - `装备/` holds single portable objects (or indivisible paired gear). Large fixed buildings or lab installations belong in `地点/` or a custom library — one object per file.
  - Same for `地点/` and `势力/`: never substitute compendium entries for concrete objects.
- **Shared traits in category guides**: In `按种类` libraries, factor class-wide rules into the category's same-named `.txt` (≤ 300 chars) and keep each entry focused on its differences.

## 5. Writing Redlines

- **Boundary leaks** (never in static text): `关系、婚姻、家系、职位、资产、持有物、伤势、当前穿着、能力的取得与丧失、当前所在`.
- **Four-question filter**: Would the model err without it? Info or decoration? Better as a list? Self-contained without the source?
- **All 25 `文本.禁用词` errors**: `stat_data`, `变量`, `schema`, `索引`, `路由`, `ID`, `状态0`, `状态1`, `状态2`, `状态0/1/2`, `候选事件`, `额外模型`, `冲突队列`, `条目`, `注册`, `挂载`, `加载`, `目录`, `记录规则`, `目录规则`, `统一格式`, `登记规则`, `引用边界`, `记录边界`, `维护`.
- **All 11 `文本.系统视角` errors** (guides and `按上下级` same-named instances; 300-char budget): `模块`, `读取`, `登记`, `记录`, `资料`, `写入`, `本文件`, `运行状态`, `定义`, `依据`, `入口`.
- **Format redlines**: No U+2014/U+2015 em-dashes (`文本.破折号`); no standalone wrapper tags (`目录.包裹标签`); single-line fields stay single-line; `短语列表` omits trailing punctuation; IDs are non-empty, trimmed, free of `.` `/` `\`, and avoid `玩家`, `__proto__`, `constructor`, `prototype`.
- Worldbook reference: [`docs/参考/世界书.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/参考/世界书.md).
- Writing spec: [`docs/写作规范.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/写作规范.md).
