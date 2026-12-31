# Entries & Redlines

Self-contained reference for **Public Entries** (`ygg-entries`), covering library layout rules, `hierarchy`/`category` validation boundaries, hidden `skills/` rules, and full wording/ID redlines.

## 1. Library Declaration Boundaries

- **Direct children of `worldbook/`**: Each top-level key in `settings/libraries.yaml` maps directly to `worldbook/{libName}/` (no wrapper folders; undeclared top-level folders trigger `目录.未声明目录`). Avoid `characters`, `history`, `settings`, `overview`, `roleplay-rules`, and reserved words.
- **Built-in reserved keys**: Omit built-in `name`, `id`, and `{lib}_id` (legacy `名称`, `ID`, `{lib}ID`) from library `fields`; omit built-in bool `unique` (`唯一`) from `equipment` `fields` (redeclaring triggers `设定.字段声明`).
- **Instance keys**: `id` is required and equals the filename (or directory name for folder instances; `{library}_id` and legacy `{lib}ID` also accepted, never mix in one file). `name` is optional (defaults to ID). Every other key must be declared in `fields`.
- If declaring `allowed_parents` or any field's `applies_to`, the library must declare a single-value inline-list field named `type` (or legacy `类型`).

## 2. Directory Organization Modes

| Mode | Legacy Alias | Hard Rules for Folders & Instances | Guide Files | Hierarchy & Validation |
|---|---|---|---|---|
| `category` | `按种类` | Requires `levels` (list of single-value enum fields). **Folder depth must equal `levels` length**, and each folder name matches that field's value (`条目.分级`) | Same-named `.txt` at library root and each category folder | None |
| `hierarchy` | `按上下级` | Mandatory for `locations`. **Every subfolder needs a same-named instance `.txt`** (`条目.上级类型`). A `.txt` named after its folder is an *instance*, not a guide | Only root `{lib}.txt` | Same-named instance's parent is the grandparent instance; others belong to the folder instance. With `allowed_parents`, **only types mapped to `[]` may live at root** |

- **Special check on same-named instances**: In `hierarchy` libraries, same-named instance files (e.g., `locations/realm/realm.txt`) share two checks with guide files: the **11 `文本.系统视角` errors** and the **300-char `same_name_note` budget warning**.

## 3. Engine-Read Libraries

- **`locations/` (legacy `地点/`)**: `id` and hierarchy chain drive current location, location chain, `character_state` (`location`), and `current_scene`. Also supports optional built-in spatial fields `coords`, `isolated_space`, `channels`, `basemap` (do not redeclare in `libraries.yaml`; see `ygg-map`).
- **`equipment/` (legacy `装备/`)**: `id` and optional built-in bool `unique` (default `false`, enforces single holder across the session) drive initial gear, change tables, and uniqueness. Never state past/current owners in the entry itself.
- **`skills/` (legacy `技能/` — hidden hard rules)**:
  1. When `skills/` exists, `settings/abilities.yaml` must exist.
  2. **Every skill must match exact 1 rule** in `skill_rules` (0 or ≥ 2 triggers `技能.可用规则`).
  3. Skills matching a `rank_threshold` rule treat that rule's **`key_field` and `rank_field` as hidden required fields** (missing triggers `条目.缺必填` even without `required: true`, and values must match the dimension's keys and rank sequence).
  4. **Context routing expands only skills usable by someone present**: even if mentioned in dialogue, unusable skills are skipped.

## 4. Atomicity Principles

- **Why atomic entries matter**: Routing activates entries by state reference, location chain, and exact ID/name mention window, with per-library character budgets. Bundling multiple objects into one entry breaks single-item selection/ownership, hides individual names from mention routing, and eats the library budget.
- **Library boundaries**:
  - `skills/` holds learnable/usable specific skills only; general theory belongs in a custom lore library, category guides, or `overview/`.
  - `equipment/` holds single portable objects (or indivisible paired gear). Large fixed buildings or lab installations belong in `locations/` or a custom library — one object per file.
  - Same for `locations/` and `factions/`: never substitute compendium entries for concrete objects.
- **Shared traits in category guides**: In `category` libraries, factor class-wide rules into the category's same-named `.txt` (≤ 300 chars) and keep each entry focused on its differences.

## 5. Writing Redlines

- **Boundary leaks** (never in static text): relationships, marriage, lineage, official position (`position`), assets, held items, injuries, current attire, gained/lost abilities, current location.
- **Four-question filter**: Would the model err without it? Info or decoration? Better as a list? Self-contained without the source?
- **All 25 `文本.禁用词` errors**: `stat_data`, `变量`, `schema`, `索引`, `路由`, `ID`, `状态0`, `状态1`, `状态2`, `状态0/1/2`, `候选事件`, `额外模型`, `冲突队列`, `条目`, `注册`, `挂载`, `加载`, `目录`, `记录规则`, `目录规则`, `统一格式`, `登记规则`, `引用边界`, `记录边界`, `维护`.
- **All 11 `文本.系统视角` errors** (guides and `hierarchy` same-named instances; 300-char budget): `模块`, `读取`, `登记`, `记录`, `资料`, `写入`, `本文件`, `运行状态`, `定义`, `依据`, `入口`.
- **Format redlines**: No U+2014/U+2015 em-dashes (`文本.破折号`); no standalone wrapper tags (`目录.包裹标签`); single-line fields stay single-line; `phrase_list` omits trailing punctuation; IDs are non-empty, trimmed, free of `.` `/` `\`, and avoid `player`, `玩家`, `__proto__`, `constructor`, `prototype`.
- Worldbook reference: [`docs/参考/世界书.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/参考/世界书.md).
- Writing spec: [`docs/写作规范.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/写作规范.md).
