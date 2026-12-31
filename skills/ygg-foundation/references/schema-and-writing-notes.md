# Schema & Writing Notes

Self-contained reference for **World Foundation** (`ygg-foundation`), covering all declaration files in `worldbook/settings/`, the 7 field-declaration syntaxes, the `yggdrasill.yaml` runtime parameters, single-source rules, and full banned-term / ID boundaries.

## 1. Command Conventions

- Prefer `ygg <cmd>`; when off `PATH`, run `node <yggdrasill-repo>/cli/ygg.mjs <cmd>`.
- Init: `ygg init <project-dir> [--era-prefix <prefix>] [--year-digits <int>] [--months <int>] [--days-per-month <int>] [--force] [--json]` (defaults to authoritative English schema).
- Static check: `ygg check <worldbook-dir> --static-only [--json]`
- Legacy compatibility: Existing Chinese projects (`设定/*.yaml`, `纪年.yaml`, etc.) stay 100% readable. Never mix English and Chinese directories or keys in one project — keep the original language or run `ygg migrate --to-english`.
- Default templates: [`defaults/settings/`](https://github.com/groundgrounder/Yggdrasill/tree/main/defaults/settings)
- Worldbook reference: [`docs/参考/世界书.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/参考/世界书.md)
- Character reference: [`docs/参考/角色.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/参考/角色.md)

## 2. Schema Declarations (`worldbook/settings/*.yaml`)

`worldbook/settings/` holds `.yaml` files only:

| File | Legacy Alias | When Required | Structure & Validation Boundaries |
|---|---|---|---|
| `calendar.yaml` | `纪年.yaml` | **Always required** | `prefix` (may be `""` or trailing-space era like `"AD "`), `year_digits` (1–11), `months` (1–99), `days_per_month` (1–99 int or int array matching `months`), optional `format` (`iso` default for EN / `cjk` default for ZH). ISO dates: `AR001-04-02`, `AD 0512-05-01`, `0512-05-01`, `AR-005`; legacy CJK: `中平001年04月02日`, `中平前001年` (never `000` BCE). Use year-only or day precision |
| `event-types.yaml` | `事件分类.yaml` | **Always required** | `main_types`, optional `world_event` (one of `main_types`), `tags`, `outcomes` (outcome → supporting fields list, may be `[]`). Built-in supporters: `profile_transition`, `plot_flags`, `equipment`, `present`, `location`, `life_state`, `appearance_changes`, plus ability dims and Layer-2 character fields. Declaring `world_event` enables `事件.世界依赖个人` and `事件.世界事件含核心参与者` hints |
| `session-vars.yaml` | `本局变量.yaml` | **Always required** | `vocab` (first item is default; **always define `vocab.equipment_state` even with no equipment library**), `character` (required map), optional `world` map, optional `max_step_delta` (positive int, default `100`). Do not collide with Layer-1 skeleton fields or ability dimensions. Adjust/remove default `position` if there is no `factions` library |
| `ranks.yaml` | `等级.yaml` | When declaring rank dims or `ranks.*` refs | `{sequence}` → non-empty, unique rank list ordered low to high |
| `abilities.yaml` | `能力.yaml` | When `skills` library or `abilities.*` refs exist | Both `dimensions` and `skill_rules` are required (see Section 3) |
| `libraries.yaml` | `条目库.yaml` | When public entry libraries exist | `{library}` → `{organization, levels (req for category), allowed_parents (opt for hierarchy), fields}` |
| `plot-flags.yaml` | `剧情标记.yaml` | When story flags exist | `{flagID}` → non-empty unique value list (first item is opening default) |
| `character-types.yaml` | `角色分类.yaml` | **Required when any character group exists** | Non-empty unique `packs` and `categories` lists |
| `text-rules.yaml` | `文本规范.yaml` | Optional (Layer 5) | `banned_words`, `id_rules`, `extra_profile_fields`, `length_budgets` (**tighten Layer 4 only**, never loosen; see Section 4) |
| `time-loop.yaml` | `时间回溯.yaml` | Optional | `enabled`, `subjects`, `retained_fields` (dot paths with `<subject>`), `checkpoint_strategy` (`monotonic` / `free_anchor`), `private_memory_limit` (`count`, `chars`) |
| `space.yaml` | `空间.yaml` | Optional | `base_unit`, `unit_conversions`, `time_unit`, `travel_rates`, `default_mode`, optional `terrain_factors` (see `ygg-map`) |

## 3. Field Declaration Syntax

### 7 Field Forms, 3 Modifiers, 5 Value Domains, 5 Text Forms

Every field declaration must use **exact 1** of the 7 forms below (multiple or missing triggers `设定.字段声明`):

| Form | Legacy Alias | Applies To | Notes |
|---|---|---|---|
| `shape: <text-form>` | `形态` | Entry libs, session vars, extra profile fields | Layer-4 text field |
| `values: <domain>` | `取值` | Same | Layer-3 constrained value |
| `ref: <lib / character_group / event>` | `引用` | Same | Layer-3 reference (`character_group`, `event`, `locations`, `equipment`, `skills`, or custom lib) |
| `subfields: {subkey: decl, ...}` | `子字段` | Same | Fixed non-empty subkey map |
| `map: {key: decl, value: decl}` | `映射` | Same | Dictionary with uniform value structure |
| `number: [min, max]` | `数值` | **Session vars only** | Integer range (`min <= max`), clamped on update |
| `set: <member-decl>` | `集合` | **Session vars only** | Unordered unique set, updated only via `add`/`remove` |

- **3 modifiers**: `required` (`必填`, bool); `list` (`列表`, bool, **`values` or `ref` only**); `applies_to` (`适用类型`, type list, **entry libs only**, referencing a single-value inline-list field `type` / `类型`).
- **5 value domains**: inline list (non-empty unique), `ranks.<seq>`, `abilities.<rankMapDim>`, `vocab.<vocab>`, `calendar`.
- **5 text forms**:
  1. `text` (`文本`): non-empty single-line text (no newlines);
  2. `text_list` (`文本列表`): non-empty unique single-line string list;
  3. `phrase_list` (`短语列表`): no trailing sentence punctuation (`。！？；`);
  4. `situation_list` (`情境列表`): list of single-key maps `situation: reaction`;
  5. `ban_list` (`禁区列表`): every item must start with Chinese `不` or an English negative prefix (`never`, `do not`, `don't`, `must not`, `cannot`, `can't`, `will not`, `won't`, `should not`, `no`, `not`, `avoid`, `refrain`, case-insensitive word boundary).

### `abilities.yaml` Dimension Rules

- **Three dimension kinds (`dimensions`)**:
  - `rank_map` (`等级映射`): required `type`, `rank` (rank sequence), `keys` (unique list or `{groupName: [keys]}` unique across groups).
  - `single_rank` (`单值等级`): required `type`, `rank`; optional `overall_power` (bool; **at most 1 per project** for `present_power_count` conditions).
  - `set` (`集合`): required `type`, `member` (`text` or `{library: libName, where: {field: value}}`).
- **Two `skill_rules` kinds** (when `skills` library exists, **every skill must match exact 1 rule**):
  - `rank_threshold` (`等级门槛`): required `when`, `rule: rank_threshold`, `dimension` (rank-map dim), `key_field`, `rank_field`; optional `key_group`.
  - `set_member` (`集合持有`): required `when`, `rule: set_member`, `dimension` (set dim).

## 4. Extension Config Contracts

### `settings/text-rules.yaml` (4 Optional Keys)

- `banned_words`: additional banned terms triggering `文本.禁用词`.
- `id_rules`: namespace → rule map. Allowed namespaces: `all`, `character_group_id`, `variant_id`, `profile_id`, `plot_flag_id`, `ability_key`, `event_id`, `{lib}_id`. `chinese_only: true` works on all namespaces; `prefix_field: <field>` works on `{lib}_id` only (enforces `value·name`).
- `extra_profile_fields`: `basic_info` or `persona` → extra optional fields (no name collisions, never `required: true`).
- `length_budgets`: only these 4 keys, positive ints not exceeding Layer-4 defaults: `same_name_note` ≤ `300`, `basic_info` ≤ `500`, `persona` ≤ `600`, `event` ≤ `800`.

### Project-Root `yggdrasill.yaml` (Runtime Parameters)

Top level allows **only `settings`** (legacy `运行参数`), with non-negative integer values (unknown keys trigger `运行参数.格式`):

```yaml
settings:
  experiences:
    count: 6
    chars: 3000
  candidates:
    count: 4
    chars: 4000
  foreshadowing:
    count: 6
    chars: 1500
  present_characters:
    full_count: 6
    chars: 12000
  entry_chars:
    default: 1500
    # Optional per-library override: <libName>: <non-negative int>
  mention_window: 2
```

## 5. Design Boundaries

- **Single-source redline**: Declare Layer-2 types, ranks, relationship stages, writable fields, and location lists once in `settings/` and entry libraries. **Never repeat those lists inside world overview, roleplay guidelines, guide files, or author notes** — templates generate them automatically.
- **One topic per file**: Split `overview/` and `roleplay-rules/` cleanly by topic (both inject in full every turn, so keep them lean). Keep custom entry libraries homogeneous.
- **Ability dimension choice**: Use `rank_map` only for universal categories truly ranked on that sequence. Unique signature moves, unranked arts, or innate physiques belong in `set` (with `set_member`) or profile `abilities.traits`.
- **POV compatibility in guidelines**: Default `roleplay-rules/` to the player's current in-scene perspective, compatible with custom players and playing any character group (unless intentionally single-protagonist).
- **`roleplay-rules/` container redline**: Because `roleplay-rules/` injects in full every turn, write only cross-scene POV, turn length, dialogue ratio, and tone rules. Never place protagonist or single-character appearance, ranks, abilities, gear, relationship notes, or Act-1 opening scenes here. Single characters belong in `characters/{group}/`; default protagonist, `greeting`, and Act-1 scenes belong in project-root `card.yaml` and `history/opening-plans/`.

## 6. Writing Redlines

- **Boundary leaks** (never in static text regardless of field name): relationships, marriage, lineage, official position (`position`), assets, held items, injuries, current attire, gained/lost abilities, current location.
- **Four-question filter**: Would the model err without it? Info or decoration? Better as a list? Self-contained without the source?
- **All 25 `文本.禁用词` errors** (`.txt` prose and `.yaml` display fields): `stat_data`, `变量`, `schema`, `索引`, `路由`, `ID`, `状态0`, `状态1`, `状态2`, `状态0/1/2`, `候选事件`, `额外模型`, `冲突队列`, `条目`, `注册`, `挂载`, `加载`, `目录`, `记录规则`, `目录规则`, `统一格式`, `登记规则`, `引用边界`, `记录边界`, `维护`.
- **Format bans**: No U+2014 (`—`) / U+2015 (`―`) em-dashes in non-quote prose (`文本.破折号`); no standalone `<...>` wrapper tags (`目录.包裹标签`).
- **ID character safety**: Non-empty, no leading/trailing spaces, no `.` `/` `\`, and avoid reserved words `player`, `玩家`, `__proto__`, `constructor`, `prototype`. Reserved word `player` / `玩家` denotes only the runtime anonymous custom-player slot; **named protagonist groups** are distinct and must be created under `worldbook/characters/{ProtagonistID}/`.
