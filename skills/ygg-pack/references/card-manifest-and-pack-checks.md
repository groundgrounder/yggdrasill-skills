# Card Manifest & Pack Checks

Self-contained reference for **Card Packaging** (`ygg-pack`), covering the strict 10-key `卡面.yaml` contract, 8 dual-mode `开局.玩家` customization fields, `开场命令` dry-run rules, four-point verification, and A/B/C save compatibility upgrades.

## 1. Card Manifest Contract (`卡面.yaml`, Exactly 10 Top-Level Keys)

| Field | Req | Constraints |
|---|---|---|
| `卡ID` | Yes | Non-empty string; **must remain stable across versions**, decoupled from `名称` (primary save-compatibility anchor) |
| `卡版本` | Yes | Human-readable version string (does not replace fingerprint hashes) |
| `名称` | Yes | Non-empty string; also sets output filename `<名称>.json` |
| `描述` | Yes | Narrator role description; omit command syntax or runtime-mode-specific instructions |
| `开场白` | Yes | Pure prose, no `<命令>` tags (static preset scene or cover placeholder for free-start cards) |
| `开局` | Yes | Default opening map (`世界线`, `开局时间`, `方案`, `角色组`, `玩家`, `历史选择`) |
| `开场命令` | No | List of single-key command maps (e.g., `确认初始化`, `写场景`); executed only in preset-opening mode and dry-run during packaging |
| `可选在场` | No | Unique group IDs (exclude `玩家`); disjoint from `必需角色组`; default `[]` |
| `必需角色组` | No | Unique group IDs (exclude `玩家`); disabling any rejects preset-opening preview/commit; default `[]` |
| `按方案` | No | Map keyed by existing `历史/开局方案/` IDs; values allow `开场白`, `开场命令`, `可选在场`, `必需角色组` (omitted keys inherit top-level) |

Strict 10-key whitelist (extra keys like `头像` fail validation).

## 2. `开局.玩家` Customization Fields (8 Dual-Mode Fields)

Supports `模式: 自建` (`档案`, `初始能力`, `初始装备`) and `模式: 扮演` (`扮演角色组`), plus **8 customization fields** (sealing cleans duplicate `唯一: true` gear globally):

| Field | Mode | Constraints |
|---|---|---|
| `自定义装备` | Both | Non-empty list of `{名称, 说明, 状态, 位置}`; legal unique names, no `.`, no collision with gear library; `状态` in `词表.装备状态` |
| `自定义技能` | Both | Non-empty list of `{名称, 说明, [限制]}`; unique names |
| `额外技能` | Both | Unique skill IDs (requires `技能` library); mutually exclusive with `移除技能` |
| `移除技能` | Both | Unique skill IDs (requires `技能` library); mutually exclusive with `额外技能` |
| `能力覆写` | Roleplay delta | Non-empty map `dim → override` (rank maps merge by key, single ranks/sets overwrite; sets allow `[]`) |
| `移除能力` | Roleplay delta | Unique relative field paths (e.g., `武艺.剑术`, `勇力`), disjoint from `能力覆写` |
| `额外装备` | Roleplay delta | Non-empty `[{装备ID, 状态, 位置}]`; mutually exclusive with `移除装备` |
| `移除装备` | Roleplay delta | Unique gear IDs; mutually exclusive with `额外装备` |

## 3. `开场命令` Dry-Run Boundaries

- **`显式确认` characters must initialize first**: Run `{确认初始化: {角色组ID: ...}}` before `{写场景: {在场: {...}}}` or packaging fails with `协议.场景`.
- **Auto-pruning played protagonist**: The adapter automatically prunes the played character group from `写场景` `在场`/`所在` while keeping its `确认初始化` so initial abilities and gear survive.
- **`可选在场` vs. mandatory groups**: Disabling an `可选在场` group silently prunes its init and scene commands; disabling a non-optional command group or `必需角色组` rejects opening preview and commit.
- **Per-plan dry-run**: Packaging seals and dry-runs the top-level opening and every `按方案` plan independently. `first_mes` is always top-level `开场白`; `data.alternate_greetings` exports plan greetings in Worldbook order, deduplicated against `first_mes`.

## 4. Packaging Prerequisites & Command

- Run full `ygg check <worldbook-dir>` (0 errors) and `ygg context <worldbook-dir> --plan <planID> --location <landmarkID> --present <groupID>...` to calibrate `yggdrasill.yaml`.
- Command: `ygg pack [project-dir] [--face <manifest-file>] [--prepare-only] [--compatible <64-hex-fingerprint>]...` (or `node <yggdrasill-repo>/cli/ygg.mjs pack ...`). Paths resolve relative to `cwd`.

## 5. Four-Point Verification

1. **Opening commands**: Log confirms top-level and all `按方案` opening commands dry-ran with zero errors.
2. **Build manifest**: Logged `卡ID`, `卡版本`, `世界书哈希`, and `程序指纹` (plus `--compatible` fingerprints) match the embedded script inside the JSON.
3. **Author-data isolation**: Output JSON contains no `/作者资料/` or private host paths.
4. **Multi-plan export**: `first_mes` equals top-level `开场白`; `alternate_greetings` is deduplicated; every plan in `bundle.planOpenings` has all 4 fields populated via inheritance.

## 6. Old-Save Compatibility Upgrades

Keep `卡ID` constant across releases. When engine/template fingerprints change compatibly, pass `--compatible <64-hex-old-fingerprint>` (repeatable). When Worldbook hash changes on load, the adapter dry-replays the full chat read-only:

| Tier | Trigger | Example Changes | Runtime Behavior |
|---|---|---|---|
| **A (auto-compatible)** | Replay 0 errors; `已写入` & session snapshots identical | Pure text edits, future events past opening time, or `<project>/外观/` edits | Seamless continue; no history rewritten |
| **B (additive upgrade prompt)** | Replay 0 errors; diff strictly limited to new default keys in `开局.角色组` or `世界.剧情标记` | Added character group or story flag | Prompts player to confirm and upgrade while keeping history |
| **C (breaking, read-only)** | Replay errors, command failures, `已写入` changes, or non-whitelisted diffs | Renamed IDs, deleted groups/flags, altered past events | Locks old chat read-only with per-turn diff; requires new chat |

Spec: [`docs/06-酒馆适配.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/06-酒馆适配.md).
