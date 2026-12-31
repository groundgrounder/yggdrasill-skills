---
name: ygg-canonize
description: Extract new events and character changes from external SillyTavern .jsonl chat logs and merge them into the Worldbook after approval.
---

# Import Chat History

> Requires terminal access to run the bundled offline Node script.

Offline creator workflow for external SillyTavern `.jsonl` chat logs (distinct from in-card player "continuation export"): denoise, resolve conflicts, assess old-save compatibility, and merge into `worldbook/` and `card.yaml` only after explicit creator sign-off.
See [Import Rules & Compatibility Matrix](references/import-rules-and-matrix.md) for the 4 import modes, two-layer group template, downgrade rules, conflict checklist, A/B/C criteria, and sign-off template.

Legacy Chinese projects (`世界书/`, `角色/`, `历史/`, `设定/`, `卡面.yaml`) remain 100% compatible. Never mix English and Chinese directories or keys in one project — keep the original language or migrate first via `ygg migrate --to-english`.

## Steps

### 1. Denoise & Extract

Run the zero-dependency bundled script (pass actual path from external `cwd`):

```sh
node <ygg-canonize-skill-dir>/scripts/extract-chat.mjs <chat.jsonl> --worldbook <worldbook-dir> --json
```

`extract-chat.mjs` supports both authoritative English (`worldbook/`, `characters/<id>/group.yaml`, `profiles/`, `history/events/`, `history/opening-plans/`, `history/worldlines/`, `settings/`) and legacy Chinese (`世界书/`, `角色/`, `历史/`, `设定/`) layouts, rejecting bilingual slot conflicts.
Slice turns with `--from <N>` / `--to <N>`; write large outputs with `--out <staging-file>`.
- **Non-Yggdrasill chat hard stop**: Without valid Yggdrasill turns, the script exits `2` with `canonize.plain_blocked`. Stop and ask whether to downgrade to plain-text extraction; only after approval re-run with `--allow-plain` and confirm calendar dates, locations, and characters manually.
- Done when: Denoised `turns`, latest state summary (if Yggdrasill chat), Worldbook index, and preliminary conflict/compatibility preview are ready.

### 2. Plan Import Mode

After the **denoise funnel** (strip thinking blocks, command tags, and filler), classify into 4 modes:
1. **Continuation snapshot**: `history/opening-plans/{id}.yaml` and `card.yaml` `plan_openings.{id}`.
2. **Event / branch import**: New preset events, perspectives, or `by_branch` additions; enforce **4 mechanical split tests** and **minimized `core_participants`** (world events usually `[]`).
3. **Character / stage profile import**: Admit new characters as two-layer groups (`group.yaml` + group-level `basic-info.txt` + default `persona.txt`); add new stages for existing groups as deltas.
4. **World lore additions**: New locations, equipment, skills, or factions; treat `settings/` edits as Schema tier.

Done when: Proposed entries have zero banned terms, em-dashes, or boundary leaks, and pass the 4 mechanical split tests and `core_participants` minimization.

### 3. Conflict Detection

Combine script output with `ygg trace`/`ygg check` baseline to catch ID collisions, cross-group alias duplicates, timeline/causality contradictions (never `none` for ordering), and missing references. Prepare the **A/B/C old-save compatibility preview**.

### 4. Creator Sign-Off Hard Stop (Redline)

Before writing any file in `worldbook/` or `card.yaml`, stop and present the full proposal (import list, conflict resolutions, old-save compatibility preview). **Write only after explicit creator confirmation.**

### 5. Write & Verify

Save following `ygg-edit` tier rules against the baseline, then verify:

```sh
ygg check <worldbook-dir>
ygg format <worldbook-dir> --check
# Structural edits also run: ygg trace / ygg if / ygg preview
```

Re-run `ygg check` after `ygg format --write`. If `card.yaml` or opening plans changed, remind the creator to run `ygg-pack` and its four-point check (passing `--compatible <64-hex-old-fingerprint>` on compatible engine upgrades).

**Exit gate**: 0 new `ygg check` errors over baseline, `format --check` passes, relevant `if`/`preview` match expectations; report final changes and packaging reminder.
