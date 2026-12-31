---
name: ygg-canonize
description: Extract new events and character changes from external SillyTavern .jsonl chat logs and merge them into the Worldbook after approval.
---

# Import Chat History

> Requires terminal access to run the bundled offline Node script.

Offline creator workflow for external SillyTavern `.jsonl` chat logs (distinct from in-card player "continuation export"): denoise, resolve conflicts, assess old-save compatibility, and merge into `世界书/` and `卡面.yaml` only after explicit creator sign-off.
See [Import Rules & Compatibility Matrix](references/import-rules-and-matrix.md) for the 4 import modes, two-layer group template, downgrade rules, conflict checklist, A/B/C criteria, and sign-off template.

## Steps

### 1. Denoise & Extract

Run the zero-dependency bundled script (pass actual path from external `cwd`):

```sh
node <ygg-canonize-skill-dir>/scripts/extract-chat.mjs <chat.jsonl> --worldbook <worldbook-dir> --json
```

Slice turns with `--from <N>` / `--to <N>`; write large outputs with `--out <staging-file>`.
- **Non-Yggdrasill chat hard stop**: Without valid Yggdrasill turns, the script exits `2` with `canonize.plain_blocked`. Stop and ask whether to downgrade to plain-text extraction; only after approval re-run with `--allow-plain` and confirm calendar dates, locations, and characters manually.
- Done when: Denoised `turns`, latest state summary (if Yggdrasill chat), Worldbook index, and preliminary conflict/compatibility preview are ready.

### 2. Plan Import Mode

After the **denoise funnel** (strip thinking blocks, command tags, and filler), classify into 4 modes:
1. **Continuation snapshot**: `历史/开局方案/{id}.yaml` and `卡面.yaml` `按方案.{id}`.
2. **Event / branch import**: New preset events, perspectives, or `按分支` additions; enforce **4 mechanical split tests** and **minimized `核心参与者`** (world events usually `[]`).
3. **Character / stage profile import**: Admit new characters as two-layer groups (`角色组.yaml` + group-level `基本信息.txt` + default `角色印象.txt`); add new stages for existing groups as deltas.
4. **World lore additions**: New locations, equipment, skills, or factions; treat `设定/` edits as Schema tier.

Done when: Proposed entries have zero banned terms, em-dashes, or boundary leaks, and pass the 4 mechanical split tests and `核心参与者` minimization.

### 3. Conflict Detection

Combine script output with `ygg trace`/`ygg check` baseline to catch ID collisions, cross-group alias duplicates, timeline/causality contradictions (never `none` for ordering), and missing references. Prepare the **A/B/C old-save compatibility preview**.

### 4. Creator Sign-Off Hard Stop (Redline)

Before writing any file in `世界书/` or `卡面.yaml`, stop and present the full proposal (import list, conflict resolutions, old-save compatibility preview). **Write only after explicit creator confirmation.**

### 5. Write & Verify

Save following `ygg-edit` tier rules against the baseline, then verify:

```sh
ygg check <worldbook-dir>
ygg format <worldbook-dir> --check
# Structural edits also run: ygg trace / ygg if / ygg preview
```

Re-run `ygg check` after `ygg format --write`. If `卡面.yaml` or opening plans changed, remind the creator to run `ygg-pack` and its four-point check (passing `--compatible <64-hex-old-fingerprint>` on compatible engine upgrades).

**Exit gate**: 0 new `ygg check` errors over baseline, `format --check` passes, relevant `if`/`preview` match expectations; report final changes and packaging reminder.
