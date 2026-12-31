---
name: ygg-scenes
description: Flesh out event narratives, character perspectives, and verbatim canonical dialogue, then calibrate context budgets.
---

# Event Scenes

Worldbuilding Layer 4b: horizontal scene detail and dialogue extraction (Pass 2 of two-pass reading). Re-verify coordinates in `author/reading/volumes/` and `reference/`.
See [Scene Fields & Redlines](references/scene-fields-and-redlines.md) for visibility isolation, branch override vs. perspective merge, state-field division, canonical quote rules, and redlines.

Prefer `ygg <cmd>` (or `node <yggdrasill-repo>/cli/ygg.mjs <cmd>` when off `PATH`). When editing a legacy Chinese project, keep its original language or migrate first via `ygg migrate --to-english` — never mix English and Chinese directories or keys.

## Steps

1. **Enrich event scenes in batches**: Fill `summary`, `public_info`, `secret_info`, condition texts, `branch_outcomes`, and optional branch-specific four-field overrides.
   Enforce candidate visibility to prevent spoilers (keep outcomes out of top-level `public_info`), prevent scope creep (create new events for unrelated beats), verify `history/arcs/` `summary` has no spoilers, and keep event names neutral.
   Save after `ygg check` and `ygg format --check` pass per batch.
2. **Enrich character perspectives** (`history/events/{eventID}/characters/{groupID}.txt`): Fill `character_summary`, `character_role`, `entry_conditions`, `knowledge`, `subjective_memory`, `by_branch`, and `trigger_dialogue`.
   Put trigger cues in `entry_conditions` or `situation` (not `knowledge`); do not repeat long-term facts already stored in `knowledge`.
3. **Quote canonical lines verbatim**: Place quotes into the actual speaker's `lines` before author-written lines, and log citations in `author/sources/` (`event_id`, `character_group_id`, `line`, `source`).
   Never put confirmation status or citations in static text. Do not write redundant paraphrases when a canonical quote fits; compose new lines from the stage profile only when none exists.
4. Polish any terse Layer-2 entry prose as needed.

**Done when**: All target-batch events, character perspectives, and quote citations are verified and saved.

## Exit Gate

- Full `ygg check <worldbook-dir>` returns 0 new errors; `ygg format --check` passes (re-run `check` after `--write`).
- **Quote & budget calibration**: Run `ygg tree <worldbook-dir> --stats-only` to check canonical quote share, and `ygg context <worldbook-dir> --plan <planID> --location <landmarkID> --present <groupID>...` on opening and crowded scenes; tune `yggdrasill.yaml` as needed.
- Record manual reviews: five-slot check, candidate vs. confirmed visibility, boundary leaks, and speaker attribution.
- Guided mode pauses for creator sign-off; auto mode records conservative defaults for review.

Report: summary (events fleshed out, quotes extracted) + check & calibration results + manual review notes + open decisions + next step (start Writing or Roleplay; chain `ygg-theme`/`ygg-pack` only for ST export).
