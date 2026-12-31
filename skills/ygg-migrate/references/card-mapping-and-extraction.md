# Card Mapping & Extraction Rules

Self-contained reference for **Card Migration** (`ygg-migrate`), covering five-layer concept mapping, deprecation & visual recreation handoff, three card-type strategies, event-tree redlines, `core_participants` minimization, and full banned-term / macro cleanup.

## 1. Five-Layer Concept Mapping

| Source Card Element | Target Yggdrasill Location | Extraction & Cleanup Rules |
|---|---|---|
| `description` / `personality` | `characters/{groupID}/profiles/{profileID}/basic-info.txt` + `persona.txt`; dynamic parts → `initial_abilities` / `initial_equipment` / `initial_location` / events / opening | Strip runtime state (current relationships, affection, injuries, attire, held items, location); keep stable traits only |
| `scenario` | `overview/` + default opening plan (`history/opening-plans/`) | Long-term lore → `overview/`; starting time & scene → default plan summary and `start_time` |
| `mes_example` | `persona.txt` `speech` & situational examples | **Explicitly label source as `original mes_example`**; never disguise as canonical quotes in `author/sources/` |
| `system_prompt` / `post_history_instructions` | `roleplay-rules/` (valid tone/prose rules only) | Keep POV, tone, dialogue ratio; strip jailbreaks, CoT, format control, and variable-update instructions |
| `first_mes` / `alternate_greetings` | `author/migration/original-greetings.yaml` → Layer-5 `card.yaml` `greeting` & `plan_openings` | Strip HTML status bars, `<UpdateVariable>`, variable tags, and scripts; map multi-greetings to plans after sign-off |
| `character_book` (`constant: true`) | `overview/`, `roleplay-rules/`, or constant rules | Separate timeless lore from system instructions (deprecate the latter) |
| `character_book` (keyword-triggered) | Atomic entries (`locations/`, `factions/`, `skills/`, `equipment/` w/ opt `unique: true`, custom libs), `characters/`, `history/events/` | Split one object per file; factor shared traits into ≤ 300-char guides; list disabled entries in the mapping table as deprecated or pending |
| EJS conditions (`<% if (...) %>`, `getvar`, `getwi`) | Profile `condition`, event `prerequisites`/`branches`, or `history/worldlines/` | Convert hardcoded date/var checks into causal events or worldline/plan conditions — zero EJS syntax left behind |
| MVU tables (`[InitVar]`, `stat_data`, `_.set`) | `settings/session-vars.yaml`, `settings/abilities.yaml`, `settings/plot-flags.yaml`, and custom player gear/abilities | Extract names, initial values, bounds, and enums from `scripts/extensions.json` and init entries |

## 2. Explicit Deprecation List (Handled Natively by Yggdrasill)

Mark these items "Deprecated (handled natively)" in `inventory-and-plan.md` and `migration-map.yaml` — do not copy into `worldbook/`:

1. **HTML/CSS status panels** (`<style>`, `<div`, `<table>`, `<details>`). *Visual handoff*: if the old panel has notable palette, typography, border, or layout character, write a **Theme Recreation Notes** block for `ygg-theme` (`<project>/appearance/`, zero JS, preserves Worldbook hash).
2. **MVU update prompts** (`<UpdateVariable>`, `_.set(...)`, inline JSON/YAML delta instructions).
3. **Display-only formatting regexes** (`placement` limited to display layer `2` / `markdownOnly`).
4. **Legacy macro/DOM scripts** (TavernHelper / STScript prompt rewriters or UI hacks).
5. **System control prompts** (jailbreaks, `<thinking>` CoT rules, unrelated meta-prompts).

If any regex or script embeds **in-world rules or formulas** (stat conversion, affection thresholds), extract the rule into `world-system.yaml` before deprecating the script shell.

## 3. Strategies for Three Card Types

### 1. Lightweight Single-Character / Small Cast
- Use a minimal compliant skeleton (do not invent fake epic event trees).
- Default calendar when missing: `prefix: AR`, `year_digits: 3`, `months: 12`, `days_per_month: 30`, `format: iso` (log in decision list).
- One default profile unless explicit life-stage splits exist; model hooks as `candidate_only` events.

### 2. Long Multi-Stage EJS Card
- Split stage profiles at true turning points; replace date/var switches with `event_confirmed`.
- Atomize bundled entries into single objects and standalone character groups.
- Map branches into causal event trees & `history/worldlines/` enforcing all event-tree redlines below.

### 3. MVU Stat-Heavy Card (`hasMvu: true`)
- Classify every variable into `session-vars.yaml`, `abilities.yaml`, or `plot-flags.yaml`.
- Preserve player custom gear/ability freedom; strip inline update prompts and HTML panels.

## 4. Event-Tree Structural Redlines

For long/multi-stage/EJS cards building `timeline-and-events.yaml`:

1. **Atomization + 4 mechanical split tests** (no "A and B" bundles): ① counterfactual independent outcome; ② `core_participants` orthogonality; ③ cross-day/cross-location split (use `history/arcs/` for spans); ④ single-focus branch.
2. **Admission gate**: Backstory in default profile; events must pass ≥ 1 of 3 checks (changes/profile switch, causal prerequisite, player-alterable highlight).
3. **True causality**: Ordering via `trigger_time`, not fake `event_confirmed`; decouple world/faction events from personal errands.
4. **`confirmation_policy` triad**: `auto` for off-screen world anchors; `conditional` for skippable personal encounters; `candidate_only` for optional side/flavor events.
5. **`main_type` & calendar precision**: Match impact tier; year-only when month/day are absent (never fabricate `-01-01` / `01月01日`).
6. **`core_participants` minimization (5 hard mechanics)**: Disabling any excludes the whole event; controls routing admission/ranking; populates actual participants; guarantees change-table enablement; locks opening UI checkboxes. **World events normally stay `[]`**; split personal consequences separately.

## 5. Text Cleanup Redlines

1. **Strict fidelity, zero invention**: Never invent unstated lore, timelines, or relationships. Use minimal legal defaults for missing required fields and flag them in `open-decisions.md`.
2. **Strip SillyTavern fragments (including `{{user}}` rule)**:
   - Remove `<%`, `%>`, `getvar(`, `setvar(`, `_.set`, `<UpdateVariable>`, `<div`, `<style`.
   - Replace `{{char}}` with the character's natural name; replace `{{user}}` in prose with natural in-world nouns (never write reserved word `player` / `玩家` in IDs, `core_participants`, preset changes, or gates).
3. **Remove validator-banned items**:
   - Boundary leaks in static profiles: relationships, marriage, lineage, official position (`position`), assets, held items, injuries, current attire, gained/lost abilities, current location.
   - All 25 `文本.禁用词`: `stat_data`, `变量`, `schema`, `索引`, `路由`, `ID`, `状态0`, `状态1`, `状态2`, `状态0/1/2`, `候选事件`, `额外模型`, `冲突队列`, `条目`, `注册`, `挂载`, `加载`, `目录`, `记录规则`, `目录规则`, `统一格式`, `登记规则`, `引用边界`, `记录边界`, `维护`.
   - Non-quote U+2014/U+2015 em-dashes and standalone `<...>` wrapper tags.
4. **Traceable coordinates**: Format ledger refs as `unpacked-card/<rel-path>:Lstart-Lend`. `migration-map.yaml` must cover 100% of core fields and lorebook entries with zero silent drops.
