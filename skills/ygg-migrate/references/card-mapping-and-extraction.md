# Card Mapping & Extraction Rules

Self-contained reference for **Card Migration** (`ygg-migrate`), covering five-layer concept mapping, deprecation & visual recreation handoff, three card-type strategies, event-tree redlines, `核心参与者` minimization, and full banned-term / macro cleanup.

## 1. Five-Layer Concept Mapping

| Source Card Element | Target Yggdrasill Location | Extraction & Cleanup Rules |
|---|---|---|
| `description` / `personality` | `角色/{groupID}/档案/{profileID}/基本信息.txt` + `角色印象.txt`; dynamic parts → `初始能力` / `初始装备` / `初始所在` / events / opening | Strip runtime state (current relationships, affection, injuries, attire, held items, location); keep stable traits only |
| `scenario` | `世界概况/` + default `开局方案` (`历史/开局方案/`) | Long-term lore → `世界概况/`; starting time & scene → default plan summary and start date |
| `mes_example` | `角色印象.txt` `表达规律` & situational examples | **Explicitly label source as `原卡 mes_example`**; never disguise as canonical quotes in `作者资料/出处/` |
| `system_prompt` / `post_history_instructions` | `扮演准则/` (valid tone/prose rules only) | Keep POV, tone, dialogue ratio; strip jailbreaks, CoT, format control, and variable-update instructions |
| `first_mes` / `alternate_greetings` | `作者资料/迁移/原卡开场白.yaml` → Layer-5 `卡面.yaml` `开场白` & `按方案` | Strip HTML status bars, `<UpdateVariable>`, variable tags, and scripts; map multi-greetings to plans after sign-off |
| `character_book` (`constant: true`) | `世界概况/`, `扮演准则/`, or constant rules | Separate timeless lore from system instructions (deprecate the latter) |
| `character_book` (keyword-triggered) | Atomic entries (`地点/`, `势力/`, `技能/`, `装备/` w/ opt `唯一: true`, custom libs), `角色/`, `历史/事件/` | Split one object per file; factor shared traits into ≤ 300-char guides; list disabled entries in the mapping table as deprecated or pending |
| EJS conditions (`<% if (...) %>`, `getvar`, `getwi`) | Profile `生效条件`, event `门槛`/`分支`, or `历史/世界线/` | Convert hardcoded date/var checks into causal events or worldline/plan conditions — zero EJS syntax left behind |
| MVU tables (`[InitVar]`, `stat_data`, `_.set`) | `设定/本局变量.yaml`, `设定/能力.yaml`, `设定/剧情标记.yaml`, and custom player gear/abilities | Extract names, initial values, bounds, and enums from `scripts/extensions.json` and init entries |

## 2. Explicit Deprecation List (Handled Natively by Yggdrasill)

Mark these items "Deprecated (handled natively)" in `原卡盘点与方案.md` and `迁移映射表.yaml` — do not copy into `世界书/`:

1. **HTML/CSS status panels** (`<style>`, `<div`, `<table>`, `<details>`). *Visual handoff*: if the old panel has notable palette, typography, border, or layout character, write a **Theme Recreation Notes** block for `ygg-theme` (`<project>/外观/`, zero JS, preserves Worldbook hash).
2. **MVU update prompts** (`<UpdateVariable>`, `_.set(...)`, inline JSON/YAML delta instructions).
3. **Display-only formatting regexes** (`placement` limited to display layer `2` / `markdownOnly`).
4. **Legacy macro/DOM scripts** (TavernHelper / STScript prompt rewriters or UI hacks).
5. **System control prompts** (jailbreaks, `<thinking>` CoT rules, unrelated meta-prompts).

If any regex or script embeds **in-world rules or formulas** (stat conversion, affection thresholds), extract the rule into `世界体系汇总.yaml` before deprecating the script shell.

## 3. Strategies for Three Card Types

### 1. Lightweight Single-Character / Small Cast
- Use a minimal compliant skeleton (do not invent fake epic event trees).
- Default calendar when missing: `prefix: 序`, 3 year digits, 12 months × 30 days (log in decision list).
- One default profile unless explicit life-stage splits exist; model hooks as `仅作候选` events.

### 2. Long Multi-Stage EJS Card
- Split stage profiles at true turning points; replace date/var switches with `事件确认`.
- Atomize bundled entries into single objects and standalone character groups.
- Map branches into causal event trees & `历史/世界线/` enforcing all event-tree redlines below.

### 3. MVU Stat-Heavy Card (`hasMvu: true`)
- Classify every variable into `本局变量.yaml`, `能力.yaml`, or `剧情标记.yaml`.
- Preserve player custom gear/ability freedom; strip inline update prompts and HTML panels.

## 4. Event-Tree Structural Redlines

For long/multi-stage/EJS cards building `全书年表与因果事件表.yaml`:

1. **Atomization + 4 mechanical split tests** (no "A and B" bundles): ① counterfactual independent outcome; ② `核心参与者` orthogonality; ③ cross-day/cross-location split (use `事件串` for spans); ④ single-focus branch.
2. **Admission gate**: Backstory in default profile; events must pass ≥ 1 of 3 checks (changes/profile switch, causal prerequisite, player-alterable highlight).
3. **True causality**: Ordering via `触发时间`, not fake `事件确认`; decouple world/faction events from personal errands.
4. **`确认策略` triad**: `自动确认` for off-screen world anchors; `条件确认` for skippable personal encounters; `仅作候选` for optional side/flavor events.
5. **`主类型` & calendar precision**: Match impact tier; year-only when month/day are absent (never fabricate `01月01日`).
6. **`核心参与者` minimization (5 hard mechanics)**: Disabling any excludes the whole event; controls routing admission/ranking; populates `实际参与者`; guarantees change-table enablement; locks opening UI checkboxes. **World events normally stay `[]`**; split personal consequences separately.

## 5. Text Cleanup Redlines

1. **Strict fidelity, zero invention**: Never invent unstated lore, timelines, or relationships. Use minimal legal defaults for missing required fields and flag them in `待作者拍板清单.md`.
2. **Strip SillyTavern fragments (including `{{user}}` rule)**:
   - Remove `<%`, `%>`, `getvar(`, `setvar(`, `_.set`, `<UpdateVariable>`, `<div`, `<style`.
   - Replace `{{char}}` with the character's natural name; replace `{{user}}` in prose with natural in-world nouns (never write reserved word `玩家` in IDs, `核心参与者`, preset changes, or gates).
3. **Remove validator-banned items**:
   - Boundary leaks in static profiles: `关系、婚姻、家系、职位、资产、持有物、伤势、当前穿着、能力的取得与丧失、当前所在`.
   - All 25 `文本.禁用词`: `stat_data`, `变量`, `schema`, `索引`, `路由`, `ID`, `状态0`, `状态1`, `状态2`, `状态0/1/2`, `候选事件`, `额外模型`, `冲突队列`, `条目`, `注册`, `挂载`, `加载`, `目录`, `记录规则`, `目录规则`, `统一格式`, `登记规则`, `引用边界`, `记录边界`, `维护`.
   - Non-quote U+2014/U+2015 em-dashes and standalone `<...>` wrapper tags.
4. **Traceable coordinates**: Format ledger refs as `原卡拆包/<rel-path>:Lstart-Lend`. `迁移映射表.yaml` must cover 100% of core fields and lorebook entries with zero silent drops.
