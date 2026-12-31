---
name: ygg-profile
description: Write stage-specific character basic info and voice impressions from source coordinates while keeping temporal boundaries strict.
---

# Character Profiles

Worldbuilding Layer 4a: vertical character depth (Pass 2 of two-pass reading). After Layer 3 passes its gate, read `author/reading/characters-and-stages.yaml` and `volumes/`, then re-verify coordinates in `reference/`.
See [Profile Fields & Redlines](references/profile-fields-and-redlines.md) for field rules, shared/mirrored profile discipline, crowded-scene degradation, and validator term lists.

Prefer `ygg <cmd>` (or `node <yggdrasill-repo>/cli/ygg.mjs <cmd>` when off `PATH`). When editing a legacy Chinese project, keep its original language or migrate first via `ygg migrate --to-english` — never mix English and Chinese directories or keys.

## Steps

1. **Draft in batches**: Re-verify source coordinates per character or stage; run `ygg check` and `ygg format --check` after each batch to enable resume. Report `completed / total` and next batch start. Follow shared vs. mirrored profile rules in the reference doc.
2. **Craft `basic-info.txt`**: Write only facts established in this stage. Omit `titles` if none (clear baseline with `[]`); make `appearance` recognizable; describe occasion-based `attire`; omit current level and learned skills from `abilities.traits`; omit uncertain `birth_year` and never write "N years old".
   - Prefer two-layer layout for multi-stage characters: shared baseline in `characters/{group}/basic-info.txt`, delta-only stage file `characters/{group}/profiles/{profileID}/basic-info.txt` (omit if unchanged).
     The 500-char budget checks the merged view. Use `ygg migrate` when prompted by `档案.可上提基本信息` on legacy single-layer projects.
   - Verify `initial_abilities` inherits/overrides along `parent_profile`, and `initial_equipment` is explicit per stage.
3. **Craft `persona.txt`**: **Reserve full quoted lines for event character perspectives.** Polish `core_identity` and `taboos` first (only these two survive compact degradation in crowded scenes).
   Make `speech` concrete; keep each `verbal_tics` item ≤ 8 chars for non-Latin text (≤ 24 chars when containing Latin letters); `general_reactions` states *what they do*, `tone_shifts` states *how they speak*;
   `relationship_behavior` uses conditions without numeric scores or frequency words. Start `taboos` items with Chinese `不` or an English negative prefix (`never`, `do not`, `avoid`, etc.).
4. **Audit each profile**: Strict stage POV, zero full quotes, zero boundary leaks, observable behavior over clichés. Record missing runtime-state ideas in `author/candidates/`.

**Done when**: Every profile in the batch passes all four self-checks and is saved.

## Exit Gate

- `ygg check <worldbook-dir>` shows 0 new errors over baseline.
- `ygg format <worldbook-dir> --check` passes (re-run `check` after `--write`).
- Manual boundary-leak and stage-bleed review is recorded in the report.
- Guided mode pauses for creator sign-off; auto mode records conservative defaults for review.

Report: summary (`completed / total`) + check results + manual audit record + open decisions.
