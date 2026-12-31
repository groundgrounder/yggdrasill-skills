# Skeleton Fields & Checks

Self-contained reference for **Story Skeleton** (`ygg-skeleton`), covering the 5 hard `core_participants` mechanics, change-table matrix, `none` lifetime exclusion, year-start comparison trap, 3-value logic, 5 event-tree redlines, 4 mechanical split tests, character-group/profile resolution, and arc/worldline/opening validation.

---

## 1. Five Hard Mechanics of `core_participants` (Minimize!)

`core_participants` (legacy `核心参与者`) is not a cast list or bystander list — it drives 5 hard runtime mechanics:

1. **Hard exclusion prerequisite (highest priority)**: Disabling any core participant excludes the entire event (`excluded`), overriding time window and gates during sealing, solving, pending commits, and live play. List only groups **without whom the event cannot happen**. **World events normally use `core_participants: []`** so disabling one supporting character never collapses the story arc.
2. **Candidate routing admission**: During roleplay, candidate events enter context only if a core participant is present, the event's `location` intersects the location chain, or `core_participants` is `[]`. Higher count of present core participants ranks earlier.
3. **Actual-participants source**: Sealed and auto-confirmed events copy `core_participants` directly as actual participants (during play, unioned with explicitly named participants). Actual participants govern `character_appeared`, `on_appearance` initialization, and shared-experience routing recall.
4. **Change-table enablement guarantee**: Every character group targeted by a branch's `changes` path or map key must either sit in `core_participants` or be positively guaranteed enabled by event + branch gates (only `character_enabled`, `character_variant`, `character_appeared`, `character_state`, `co_located` provide guarantees), else static check raises `变化.角色未保证启用`.
5. **Opening UI mandatory lock**: Selecting an event (value ≠ `not_occurred` / `未发生`) in opening `history_choices` locks all of its `core_participants` as mandatory-enabled groups.

---

## 2. Character Group Rules (`characters/{groupID}/group.yaml`)

- **Named protagonists must be standard character groups**: Create every original or adapted named protagonist under `characters/{ProtagonistID}/` (e.g., `category: protagonist`, `init_mode: on_appearance`, `initial_location`) — never inside `roleplay-rules/`. Prohibitions against `player` / `玩家` in `core_participants` and `changes` block only the literal reserved word (anonymous custom-player slot); named protagonist IDs work normally everywhere including `card.yaml` `player`.

### Field Definitions

- **Group fields**: `display_name` (defaults to ID), `aliases` (≥ 2 chars, **no single-char aliases**; unique within group across variants), `pack`, `category` (from `settings/character-types.yaml`), `enabled_by_default` (bool), `default_variant`, `init_mode` (`explicit` / `on_appearance`), `initial_location` (location ID), `variants` (list of `{variant_id, display_name, aliases, summary}`), `profiles` (non-empty list matching `profiles/` subfolders).
- **Single-variant vs. multi-variant**:
  - No `variants` key → omit `default_variant` and profile `variants` (`variant_id` equals group ID).
  - Writing `variants` (even 1 item) → both `default_variant` and every profile's `variants` are required.
- **Profile item fields**: `profile_id` (matches subfolder), `variants`, `default` (bool, max 1 per variant; default profile omits `condition`), `parent_profile`, `condition` (required on non-default profiles; must contain at least 1 positive `event_confirmed` or positive `worldline`, using sealing-evaluable conditions referencing prior state), `initial_abilities`, `initial_equipment` (non-empty list of `{equipment_id, state, position}` or legacy `{装备ID, 状态, 位置}`, unique IDs, state from `vocab.equipment_state`).
- Every profile folder requires `persona.txt`. When a group-root `basic-info.txt` baseline exists, stage `basic-info.txt` holds deltas only (omit if unchanged); otherwise each stage holds a complete `basic-info.txt`. No other files belong in stage folders.
- `initial_abilities` inherits/overrides along `parent_profile` (rank maps merge by key, single ranks overwrite, sets replace whole list and allow `[]`). `initial_equipment` never inherits implicitly — declare explicitly per stage.

### Initialization Lifecycle

- **`init_mode` defaults to `explicit`**: Setting a never-appeared group to `present: true` in `write_scene` raises `协议.场景` unless initialized first via `confirm_init`. Large casts should opt non-critical supporting characters into `on_appearance`.
- **Initialized once per lifetime**: Writes `first_appearance:{groupID}` (legacy `初次登场·{groupID}`) and marks initialized; stage switches never re-initialize.
- **Fill-missing only, never overwrite or steal**: Fills missing rank keys/sets/gear only; never restores removed ability keys; skips `unique: true` gear already held elsewhere.

### Profile Resolution Rules

- **`parent_profile` expresses chronological replacement, not priority**: Follows only profiles valid for the current variant; any active ancestor is superseded. Keep chains acyclic and overlapping variant scope.
- **Parallel stage mutual exclusion**: Two non-default profiles without a predecessor link that can be active simultaneously trigger `抽样.档案冲突`. At runtime, conflict or zero active profiles drop the entire profile body (leaving only ID and display name).
- **4096 combination cap**: If event states referenced by a variant's stage conditions exceed 4096 combinations, sampling warns `抽样.组合过多` and skips that variant.

---

## 3. Event Structure (`history/events/{eventID}/event.txt`)

- **Required**: `event_id` (matches folder), `summary`, `main_type`, `tags`, `outcomes`, `trigger_time` (`{earliest, latest}`), `confirmation_policy` (`auto` / `conditional` / `candidate_only`), `core_participants` (no `player`), `default_branch`, `branches`.
- **Optional**: `title`, `scope`, `location` (**not a gate**, routing relevance only), `prerequisites`, `related_events` (author ref only, no self-ref), `narrative_conditions`, `public_info`, `secret_info`.
- **Branch fields**:
  - Required: `branch_id` (unique within event), `branch_conditions` (distinguishable condition text), `branch_outcomes`.
  - Optional structural: `prerequisites` (an `auto` event with any gated branch **must include an ungated fallback branch**, else `分支.缺兜底`), `changes` (`{path, op, value}` list).
  - **Four branch-override text fields (optional)**: `summary`, `scope`, `public_info`, `secret_info`. On **confirmed/pending** events, declared branch fields **override** top-level fields (no concatenation); **hidden during candidate stage** to prevent spoilers.
- **Branch selection order**: If the event gate holds but no branch gate holds, event is excluded. Sealing/pending prefers `default_branch` *only* if its gate holds; otherwise selects the first passing branch in file order.

---

## 4. `trigger_time` Semantics

- **Window**: Year-only (ISO e.g. `AR001` / `0512`, legacy `001年`) or day precision (ISO `AR001-04-02` / `AD 0512-05-01`, legacy `001年04月02日`); avoid month-only. Both `earliest` and `latest` required (`earliest` start < `latest` end). Events have no duration — use `history/arcs/` for spans.
- **Negative / BCE syntax**: ISO `AR-005` / `-0512` (legacy `{prefix}前005年`); never zero BCE.
- **Year-start comparison trap**: When checking `事件树.前置超出窗口` and `事件树.前置倒流`, **year-only dates use month 01 day 01 as their start**. If an earlier prerequisite in the same year is day-precise (e.g., `AR001-04-01`) and a later event uses year-only, `01-01 < 04-01` triggers an error. Fix by setting the later event's `latest` to year-end day (e.g., `AR001-12-30`) or matching precision — never fabricate `-01-01` for unknown source dates.
- **Solving order**: Ascending by `trigger_time` end start (tie-break: code point). Later-written state enabling an earlier event raises `封卷.时间顺序冲突`.

---

## 5. Condition Evaluation Rules

- **Combinators**: `all` (AND), `any` (OR), `none` (NOR) — non-empty lists, never `null`. Even-nested `none` makes `event_confirmed` positive; odd-nested `none` makes it an exclusion.
- **All 12 condition types**:
  | Condition | Params | Sealing-Evaluable | Key Boundary |
  |---|---|---|---|
  | `character_enabled` | `character_group_id` | Yes | Guarantees enablement |
  | `character_variant` | `character_group_id`, `variant_id` | Yes | Guarantees enablement |
  | `event_confirmed` | `event_id`, opt `branch_id` | Yes | Effective state == 1; inside `none`, lifetime exclusion |
  | `arc_state` | `arc_id`, `state` (`not_started`/`active`/`ended`) | Yes | Prefer over `none` for ordering |
  | `current_time` | `op` (`lt`/`gte`), `time` (date) | Yes | Prefer over `none` for "before date" |
  | `plot_flag` | `flag`, `op` (`eq`/`ne`), `value` | Yes | Missing flag is unknown |
  | `character_state` | `character_group_id`, `path`, `value` / list | Yes | **Only `location` (matches ancestors) and Layer-2 enum fields** (map keyed to entry); guarantees enablement |
  | `co_located` | `character_group_id`, `others` (≥ 1) | Yes | Disabled → false; unknown location → unknown; guarantees enablement |
  | `character_appeared` | `character_group_id` | Yes | Present, initialized, or confirmed participant; guarantees enablement |
  | `worldline` | `worldline_id` | Yes | Requires declared worldlines |
  | `current_scene` | `location`, `scene` | **No** | Allowed on `candidate_only` events only |
  | `present_power_count` | `rank`, `min_count`, opt `exclude_groups` | **No** | Same; requires `overall_power: true` in `abilities.yaml` |

- **Three-value logic (`true` / `false` / `unknown`)**: `none(unknown)` stays `unknown`; gates and profile conditions treat `unknown` as `false`. Always set `initial_location` for groups referenced by `location`/`co_located`.
- **`none` lifetime exclusion rule**: Once event A confirms, every subsequent commit re-checks its `none` exclusions; if excluded event B confirms later, `协议.排斥冲突` fires (or `封卷.配置冲突` at sealing). Use `current_time` or `arc_state` when you only mean "before B".

---

## 6. `changes` (Change Table) Matrix

Each entry is `{path, op, value}` (ops: `set` / `add` / `remove` / `delta`; legacy `设定` / `新增` / `移除` / `增加` / `减少` / `提升`). Path roots: `world.plot_flags.<id>`, `world.<var>`, `character.<id>.(present|location|equipment|life_state|appearance_changes|<dim>|<var>)`.

| Field Kind | Path | Allowed Ops | Value & Runtime Semantics |
|---|---|---|---|
| Story flag | `world.plot_flags.<flagID>` | `set` | Required; must be declared value |
| Scalar (enum/ref/text/`location`/`life_state`) | Field path | `set` | Required; `life_state` in `alive`/`deceased`/`departed` |
| Set (identity/knowledge/set dim) | Set field path | `add`, `remove` | **`value` required for both**; item-level add/remove only |
| Map (relations/positions/custom) | Key path, e.g., `relations.<groupID>` | `set`, `add`, `remove` | `add` writes only if missing; **omit `value` on `remove`** |
| Number / numeric map | Field or key path | `delta` | Positive/signed step within `max_step_delta` (default 100); starts from 0 if unset, clamped |
| Rank dim (single / rank map) | Dim or key path | `set`, `remove` (legacy `提升` upgrades only) | `set` allows updates; **omit `value` on `remove`** |
| Equipment | `character.<groupID>.equipment.<itemID>` | `add`, `set`, `remove` | `{state, position}` for `add`/`set`; **omit `value` on `remove`** |

- **`unique: true` gear in presets**: `add` skips if anyone already holds it. To transfer ownership forcibly, use `set` (auto-removes from prior holder) or explicitly `remove` first.
- **Write bans**: Never write engine-owned internal fields (`变化.协议字段`). Never use reserved word `player` / `玩家` in preset paths, keys, or refs (`变化.玩家`). `outcomes` and changes cross-check via `事件.结果缺支撑` / `事件.结果遗漏` (reserved supporter `profile_transition`).

---

## 7. What-If Design Principles

1. **True causality only**: Order goes in `trigger_time`, not fake gates.
2. **Minimize `core_participants`**: **World events stay `[]`**.
3. **Separate world events from personal consequences**: World event writes world-level state only; separate personal-consequence events gate on the world event and branch on `location`, `co_located`, relations, or ability with an ungated fallback.
4. **Multi-branch key turns**: Downstream events gate on exact branch IDs.
- **State-driven guidance**: Key gates read `location`/`co_located`/`character_state`/`plot_flag`/`arc_state` so dynamic play naturally reconnects to the tree.
- **First-meeting anti-reentry**: Guard first-meeting events with `none: [{character_appeared: {character_group_id: ...}}]` so meeting early skips redundant replays without disabling later autonomous events.

---

## 8. Five Event-Tree Redlines

1. **Atomization + 4 mechanical split tests** (no "A and B" bundles): ① counterfactual independent outcome; ② `core_participants` orthogonality; ③ cross-day/cross-location split (use `history/arcs/` for spans); ④ single-focus branch. Only indivisible named interactions exempt.
2. **Admission gate**: Backstory in default profile; events must pass ≥ 1 of 3 checks (changes/profile switch, causal prerequisite, player-alterable highlight).
3. **True causality**: Time order in `trigger_time`; decouple world/faction events from protagonist errands.
4. **`confirmation_policy` triad**:
   | Policy | Sealing | Roleplay | Best For |
   |---|---|---|---|
   | `auto` | Fills history if gated | Confirms when window closes even off-screen | World events, politics, hidden plots, anchors |
   | `conditional` | Fills history if gated | Confirms only if played out; expires otherwise | Personal duels, romance, mentorship, skippable beats |
   | `candidate_only` | Skipped at sealing | Triggered only in matching scene/conditions | Optional side quests & hidden flavor |
5. **`main_type` & calendar precision**: Match actual impact tier; year-only when month/day unknown (avoid fabricated `-01-01` / `01月01日`).

---

## 9. Related Objects

- **`history/arcs/{arcID}.yaml`**: `summary` (no ending spoilers — stays in context every turn!), `events` (max 1 arc per event), `endings` (`{event_id}` or `{event_id, branch_id}`). Starts are inferred (≥ 1 required).
- **`history/worldlines/{worldlineID}.yaml`** (optional): `summary` (req), `default` (max 1 `true`), optional `character_groups` overrides; optional `overview/worldlines/{id}/*.txt`.
- **`history/opening-options.yaml`**: `free_combination` (bool, default `false`), `options` (`{event_id, [question], choices}`; no `candidate_only` events; `not_occurred` reserved choice).
- **`history/opening-plans/{planID}.yaml`**: `summary` (req), `worldline` (req if multi-worldline, omit if single), `start_time`, `start_location`, `character_groups` (item keys: `enabled`, `variant_id`, `profile_id`, `present`, `location`), `history_choices` (only keys declared in `opening-options.yaml`, ending ≤ opening start). Override order: `group.yaml < worldline < plan < input`.
- **Project-root `card.yaml`**: Holds default `player`, `opening` (`start_time`, `plan`), Act-1 `greeting`, and optional `opening_commands`/`plan_openings`, shared by desktop **Roleplay** and ST export. Never put Act-1 openings inside `worldbook/roleplay-rules/`.
- **`author/sources/*.yaml` event records**: `{event_id, source}` only.
- **Naming & display bans**: IDs safe (no `.` `/` `\`, no reserved `player`/`玩家`/`__proto__`/`constructor`/`prototype`). YAML display strings (`display_name`, `aliases`, `summary`, `question`, options) obey all 25 banned terms and em-dash rules.

## 10. Layer-3 Exit Commands

- `ygg check <worldbook-dir> [--json]` (review `事件.疑似拼盘` and `事件.世界事件含核心参与者`)
- `ygg if <worldbook-dir> [--worldline <id>] [--plan <id>] [--exclude <eventID>]... [--branch <eventID>:<branchID>]... [--disable-group <groupID>]... [--json]`
- `ygg preview <worldbook-dir> <groupID> [--worldline <id>] [--time <date>] [--plan <id>] [--show-state] [--json]`
- `ygg tree <worldbook-dir> [--out <file>] [--stats-only] [--json]` (or inspect visually in the client Workbench)
- References: [`docs/参考/角色.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/参考/角色.md), [`docs/参考/事件.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/参考/事件.md).
