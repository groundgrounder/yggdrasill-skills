# Edit Tiers & Checks

Self-contained reference for **Targeted Revision** (`ygg-edit`), covering the tier matrix, `trace` object keys, `核心参与者` ripple checks, A/B/C save compatibility, `作者资料/` conventions, five-slot condition checks, and writing redlines.

## 1. Tiered Check Matrix

Prefer `ygg <cmd>`; use `node <yggdrasill-repo>/cli/ygg.mjs <cmd>` when off `PATH`. Layer-1 engine rules are fixed by the Yggdrasill spec and cannot be overridden per project.

| Tier | Scope | Before Editing | After Editing | Rules |
|---|---|---|---|---|
| **Theme (route out)** | `<project>/外观/` (outside Worldbook layers; does not change Worldbook hash) | Hand off to `ygg-theme` | `theme-tool.mjs validate` + dark/light/mobile `preview` + `ygg pack` | Keep isolated from `世界书/` |
| **Schema** | `设定/` Layer-2 declarations (excluding `文本规范.yaml`) | `ygg trace` for `剧情标记:<ID>` / `条目:<lib>:<ID>`; for ranks/abilities/libraries/vocabularies, delete/edit on a disposable copy + `check --static-only --json` + grep old values | Full `ygg check` + relevant `ygg if` | Migrate old values explicitly; keep schemas and validators honest |
| **Structural** | Events, branches, gates, changes, `核心参与者`, arcs, worldlines, openings, character groups, profile conditions, entry IDs & refs | `ygg trace <worldbook> <key>` for all callers; ripple-check `核心参与者` changes | Full `ygg check` + relevant `ygg if` / `ygg preview` + `ygg format --check` (re-run `check` after `--write`) | Sync all cross-file references |
| **Text** | Profiles, event prose & conditions, perspectives, entries, overview, guidelines, **`设定/文本规范.yaml`** (must not loosen Layer 4) | Five-slot scope check on condition text; baseline `check` | `ygg check` + `ygg format --check` (re-run `check` after `--write`; no `if` diff needed) | **Keep text boundaries pure** (strip leaks, flag missing structure); leave schemas/tests/validators intact |

### Nine `trace` Object Keys

| Kind | Key Syntax |
|---|---|
| Event | `事件:<ID>` |
| Event arc | `事件串:<ID>` |
| Character group | `角色组:<ID>` |
| Profile | `档案:<groupID>:<profileID>` |
| Entry | `条目:<libName>:<entryID>` |
| Story flag | `剧情标记:<ID>` |
| Worldline | `世界线:<ID>` |
| Opening option | `开局选项:<index>` |
| Opening plan | `开局方案:<ID>` |

## 2. Ripple-Check List for Editing `核心参与者`

Editing any event's `核心参与者` is a high-risk structural change — check all 4 ripple effects:

1. **Exclusion surface**: Disabling any newly added core participant immediately marks the whole event `已排除` (world events normally stay `[]`).
2. **Change-table enablement guarantee**: Removing a group from `核心参与者` when branch `变化` still targets it (without positive gate guarantee) triggers `变化.角色未保证启用`.
3. **Opening UI mandatory lock**: If the event is selected (≠ `未发生`) in `开局选项.yaml` / opening plans, its `核心参与者` become mandatory-enabled in the opening UI.
4. **Routing recall & participants**: Alters candidate eligibility/ranking and who receives `实际参与者` on seal/auto-confirm (affecting `角色已出场`, `出场自动` init, and experience recall).

## 3. Old-Save A/B/C Compatibility Assessment

For published cards with existing player saves (keeping `卡ID` constant), assess compatibility before editing:

- **A-tier (auto-compatible)**: Pure prose edits in profiles/events/entries/overview/guidelines, adding future events past opening time, or changing `<project>/外观/` (does not even alter the Worldbook hash).
- **B-tier (additive upgrade prompt)**: Adding new default keys only under `开局.角色组` or `世界.剧情标记` while prior history and snapshots stay 100% identical.
- **C-tier (breaking, old saves read-only)**: **Renaming any ID, deleting character groups or story flags, or modifying past events/changes before opening time.** Warn and get explicit creator sign-off first.

## 4. `作者资料/` Layout Conventions

`作者资料/` never enters context and is excluded from `ygg pack`:

- **`作者资料/暂存/`**: Ready content awaiting merge (mirroring Worldbook layout) plus `暂存/暂存清单.yaml` (`类型`/`ID`/`接回位置`/`接回结构`/`接回条件`; remove items after merge).
- **`作者资料/候选/`**: Unapproved drafts, structural gaps surfaced during text edits, or pending lore; remove once merged.
- **`作者资料/归档/`**: Deprecated/removed content preserving original relative layout.
- **`作者资料/生成/`**: Tool-generated outputs (e.g., exported trees); never hand-edit.

## 5. Writing Redlines

- **Five-slot condition check** (`叙事条件`, `分支条件`, `介入条件`, `触发情境`, `触发限制`): `对象`, `地点`, `时间`, `分支`, `触发情形`. Neither `check` nor `if` catches scope drift.
- **Boundary leaks**: Never write `关系、婚姻、家系、职位、资产、持有物、伤势、当前穿着、能力的取得与丧失、当前所在` into static text.
- **Four-question filter**: Would the model err without it? Info or decoration? Better as a list? Self-contained without the source?
- Specs: [`docs/写作规范.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/写作规范.md), [`docs/06-酒馆适配.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/06-酒馆适配.md), [`docs/参考/命令.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/参考/命令.md).
