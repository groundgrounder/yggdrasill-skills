# Card Manifest & Pack Checks

Self-contained reference for **Card Packaging** (`ygg-pack`), covering the `card.yaml` contract, dual-mode `player` customization fields, `opening_commands` dry-run rules, four-point verification, and A/B/C save compatibility upgrades. Legacy Chinese `卡面.yaml` remains compatible; never mix English and Chinese keys or directories in one project.

## 1. Card Manifest Contract (`card.yaml`, Legacy `卡面.yaml`)

| Field | Legacy Alias | Req | Constraints |
|---|---|---|---|
| `card_id` | `卡ID` | Yes | Non-empty string; **must remain stable across versions**, decoupled from `name` (primary save-compatibility anchor) |
| `card_version` | `卡版本` | Yes | Human-readable version string (does not replace fingerprint hashes) |
| `name` | `名称` | Yes | Non-empty string; also sets output filename `<name>.json` |
| `description` | `描述` | Yes | Narrator role description; omit command syntax or runtime-mode-specific instructions |
| `greeting` | `开场白` | Yes | Pure prose, no `<命令>` tags (static preset scene or cover placeholder for free-start cards) |
| `opening` | `开局` | Yes | Default opening map (`start_time`, `plan`, plus worldline/character_groups/history_choices) |
| `opening_commands` | `开场命令` | No | List of single-key command maps (e.g., `confirm_init`, `write_scene`); executed only in preset-opening mode and dry-run during packaging |
| `optional_present` | `可选在场` | No | Unique group IDs (exclude `player`); disjoint from `required_groups`; default `[]` |
| `required_groups` | `必需角色组` | No | Unique group IDs (exclude `player`); disabling any rejects preset-opening preview/commit; default `[]` |
| `player` | `开局.玩家` | No | Default player mode and customization block (see Section 2) |
| `plan_openings` | `按方案` | No | Map keyed by existing `history/opening-plans/` IDs; values allow `greeting`, `opening_commands`, `optional_present`, `required_groups` (omitted keys inherit top-level) |

Strict schema whitelist (extra keys like `avatar` fail validation).

## 2. `player` Customization Fields (Dual-Mode)

Supports custom mode (`profile`, `initial_abilities`, `initial_equipment`) and roleplay mode (`character_group_id`), plus 8 customization fields (sealing cleans duplicate `unique: true` gear globally):

| Field | Mode | Constraints |
|---|---|---|
| `custom_equipment` (`自定义装备`) | Both | Non-empty list of `{name, summary, state, position}`; unique legal names, no `.`, no collision with equipment library; `state` in `vocab.equipment_state` |
| `custom_skills` (`自定义技能`) | Both | Non-empty list of `{name, summary, [limits]}`; unique names |
| `extra_skills` (`额外技能`) | Both | Unique skill IDs (requires `skills` library); mutually exclusive with `remove_skills` |
| `remove_skills` (`移除技能`) | Both | Unique skill IDs (requires `skills` library); mutually exclusive with `extra_skills` |
| `ability_overrides` (`能力覆写`) | Roleplay delta | Non-empty map `dim → override` (rank maps merge by key, single ranks/sets overwrite; sets allow `[]`) |
| `remove_abilities` (`移除能力`) | Roleplay delta | Unique relative field paths, disjoint from `ability_overrides` |
| `extra_equipment` (`额外装备`) | Roleplay delta | Non-empty `[{equipment_id, state, position}]`; mutually exclusive with `remove_equipment` |
| `remove_equipment` (`移除装备`) | Roleplay delta | Unique gear IDs; mutually exclusive with `extra_equipment` |

## 3. `opening_commands` Dry-Run Boundaries

- **`explicit` characters must initialize first**: Run `confirm_init` before `write_scene` or packaging fails with `协议.场景`.
- **Auto-pruning played protagonist**: The adapter automatically prunes the played character group from `write_scene` `present`/`location` while keeping its `confirm_init` so initial abilities and gear survive.
- **`optional_present` vs. mandatory groups**: Disabling an `optional_present` group silently prunes its init and scene commands; disabling a non-optional command group or `required_groups` rejects opening preview and commit.
- **Per-plan dry-run**: Packaging seals and dry-runs the top-level opening and every `plan_openings` plan independently. `first_mes` is always top-level `greeting`; `data.alternate_greetings` exports plan greetings in Worldbook order, deduplicated against `first_mes`.

## 4. Packaging Prerequisites & Command

- Run full `ygg check <worldbook-dir>` (0 errors) and `ygg context <worldbook-dir> --plan <planID> --location <landmarkID> --present <groupID>...` to calibrate `yggdrasill.yaml`.
- Command: `ygg pack [project-dir] [--face <manifest-file>] [--prepare-only] [--compatible <64-hex-fingerprint>]...` (or `node <yggdrasill-repo>/cli/ygg.mjs pack ...`). Paths resolve relative to `cwd`.

## 5. Four-Point Verification

1. **Opening commands**: Log confirms top-level and all `plan_openings` opening commands dry-ran with zero errors.
2. **Build manifest**: Logged `card_id`, `card_version`, Worldbook hash, and program fingerprint (plus `--compatible` fingerprints) match the embedded script inside the JSON.
3. **Author-data isolation**: Output JSON contains no `/author/` or `/作者资料/` or private host paths.
4. **Multi-plan export**: `first_mes` equals top-level `greeting`; `alternate_greetings` is deduplicated; every plan in `bundle.planOpenings` has all 4 fields populated via inheritance.

## 6. Old-Save Compatibility Upgrades

Keep `card_id` constant across releases. When engine/template fingerprints change compatibly, pass `--compatible <64-hex-old-fingerprint>` (repeatable). When Worldbook hash changes on load, the adapter dry-replays the full chat read-only:

| Tier | Trigger | Example Changes | Runtime Behavior |
|---|---|---|---|
| **A (auto-compatible)** | Replay 0 errors; written state & session snapshots identical | Pure text edits, future events past opening time, or `<project>/appearance/` edits | Seamless continue; no history rewritten |
| **B (additive upgrade prompt)** | Replay 0 errors; diff strictly limited to new default keys in `opening.character_groups` or `world.plot_flags` | Added character group or story flag | Prompts player to confirm and upgrade while keeping history |
| **C (breaking, read-only)** | Replay errors, command failures, written-state changes, or non-whitelisted diffs | Renamed IDs, deleted groups/flags, altered past events | Locks old chat read-only with per-turn diff; requires new chat |

Spec: [`docs/06-酒馆适配.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/06-酒馆适配.md).
