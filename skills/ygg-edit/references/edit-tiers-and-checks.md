# Edit Tiers & Checks

Self-contained reference for **Targeted Revision** (`ygg-edit`), covering the tier matrix, `trace` object keys, `core_participants` ripple checks, A/B/C save compatibility, `author/` conventions, five-slot condition checks, and writing redlines.

## 1. Tiered Check Matrix

Prefer `ygg <cmd>`; use `node <yggdrasill-repo>/cli/ygg.mjs <cmd>` when off `PATH`. Layer-1 engine rules are fixed by the Yggdrasill spec and cannot be overridden per project. Legacy Chinese projects (`世界书/`, `设定/`, `外观/`) remain compatible; never mix English and Chinese directories or keys in one project — keep the original language or run `ygg migrate --to-english` first.

| Tier | Scope | Before Editing | After Editing | Rules |
|---|---|---|---|---|
| **Theme (route out)** | `<project>/appearance/` (legacy `外观/`; outside Worldbook layers; does not change Worldbook hash) | Hand off to `ygg-theme` | `theme-tool.mjs validate` + dark/light/mobile `preview` + `ygg pack` | Keep isolated from `worldbook/` |
| **Schema** | `settings/` Layer-2 declarations (excluding `text-rules.yaml`) | `ygg trace` for `plot_flag:<ID>` / `entry:<lib>:<ID>`; for ranks/abilities/libraries/vocabularies, delete/edit on a disposable copy + `check --static-only --json` + grep old values | Full `ygg check` + relevant `ygg if` | Migrate old values explicitly; keep schemas and validators honest |
| **Structural** | Events, branches, gates, changes, `core_participants`, arcs, worldlines, openings, character groups, profile conditions, entry IDs & refs | `ygg trace <worldbook> <key>` for all callers; ripple-check `core_participants` changes | Full `ygg check` + relevant `ygg if` / `ygg preview` + `ygg format --check` (re-run `check` after `--write`) | Sync all cross-file references |
| **Text** | Profiles, event prose & conditions, perspectives, entries, overview, guidelines, **`settings/text-rules.yaml`** (must not loosen Layer 4) | Five-slot scope check on condition text; baseline `check` | `ygg check` + `ygg format --check` (re-run `check` after `--write`; no `if` diff needed) | **Keep text boundaries pure** (strip leaks, flag missing structure); leave schemas/tests/validators intact |

### Nine `trace` Object Keys

| Kind | English Key Syntax | Legacy Alias |
|---|---|---|
| Event | `event:<ID>` | `事件:<ID>` |
| Event arc | `arc:<ID>` | `事件串:<ID>` |
| Character group | `character:<ID>` | `角色组:<ID>` |
| Profile | `profile:<groupID>:<profileID>` | `档案:<groupID>:<profileID>` |
| Entry | `entry:<libName>:<entryID>` | `条目:<libName>:<entryID>` |
| Story flag | `plot_flag:<ID>` | `剧情标记:<ID>` |
| Worldline | `worldline:<ID>` | `世界线:<ID>` |
| Opening option | `opening_option:<index>` | `开局选项:<index>` |
| Opening plan | `opening_plan:<ID>` | `开局方案:<ID>` |

## 2. Ripple-Check List for Editing `core_participants`

Editing any event's `core_participants` is a high-risk structural change — check all 4 ripple effects:

1. **Exclusion surface**: Disabling any newly added core participant immediately marks the whole event `excluded` (world events normally stay `[]`).
2. **Change-table enablement guarantee**: Removing a group from `core_participants` when branch `changes` still targets it (without positive gate guarantee) triggers `变化.角色未保证启用`.
3. **Opening UI mandatory lock**: If the event is selected (≠ `not_occurred`) in `opening-options.yaml` / opening plans, its `core_participants` become mandatory-enabled in the opening UI.
4. **Routing recall & participants**: Alters candidate eligibility/ranking and who receives actual participants on seal/auto-confirm (affecting `character_appeared`, `on_appearance` init, and experience recall).

## 3. Old-Save A/B/C Compatibility Assessment

For published cards with existing player saves (keeping `card_id` constant), assess compatibility before editing:

- **A-tier (auto-compatible)**: Pure prose edits in profiles/events/entries/overview/guidelines, adding future events past opening time, or changing `<project>/appearance/` (does not even alter the Worldbook hash).
- **B-tier (additive upgrade prompt)**: Adding new default keys only under `opening.character_groups` or `world.plot_flags` while prior history and snapshots stay 100% identical.
- **C-tier (breaking, old saves read-only)**: **Renaming any ID, deleting character groups or story flags, or modifying past events/changes before opening time.** Warn and get explicit creator sign-off first.

## 4. `author/` Layout Conventions

`author/` (legacy `作者资料/`) never enters context and is excluded from `ygg pack`:

- **`author/staging/`**: Ready content awaiting merge (mirroring Worldbook layout) plus `staging/manifest.yaml` (remove items after merge).
- **`author/candidates/`**: Unapproved drafts, structural gaps surfaced during text edits, or pending lore; remove once merged.
- **`author/archive/`**: Deprecated/removed content preserving original relative layout.
- **`author/generated/`**: Tool-generated outputs (e.g., exported trees); never hand-edit.

## 5. Writing Redlines

- **Five-slot condition check** (`narrative_conditions`, `branch_conditions`, `entry_conditions`, `situation`, `restrictions`): Target, Location, Time, Branch, Trigger. Neither `check` nor `if` catches scope drift.
- **Boundary leaks**: Never write relationships, marriage, lineage, official position (`position`), assets, held items, injuries, current attire, gained/lost abilities, or current location into static text.
- **Four-question filter**: Would the model err without it? Info or decoration? Better as a list? Self-contained without the source?
- Specs: [`docs/写作规范.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/写作规范.md), [`docs/06-酒馆适配.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/06-酒馆适配.md), [`docs/参考/命令.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/参考/命令.md).
