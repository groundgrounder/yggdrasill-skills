---
name: ygg-scenes
description: Flesh out event narratives, character perspectives, and verbatim canonical dialogue, then calibrate context budgets.
---

# Event Scenes

Worldbuilding Layer 4b: horizontal scene detail and dialogue extraction (Pass 2 of two-pass reading). Re-verify coordinates in `作者资料/通读/分卷/` and `来源资料/`.
See [Scene Fields & Redlines](references/scene-fields-and-redlines.md) for visibility isolation, branch override vs. perspective merge, state-field division, canonical quote rules, and redlines.

Prefer `ygg <cmd>` (or `node <yggdrasill-repo>/cli/ygg.mjs <cmd>` when off `PATH`).

## Steps

1. **Enrich event scenes in batches**: Fill `事件概要`, `公开信息`, `隐秘信息`, condition texts, `分支结果`, and optional branch-specific four-field overrides.
   Enforce candidate visibility to prevent spoilers (keep outcomes out of top-level `公开信息`), prevent scope creep (create new events for unrelated beats), verify `事件串.概述` has no spoilers, and keep event names neutral. Save after `ygg check` and `ygg format --check` pass per batch.
2. **Enrich character perspectives** (`历史/事件/{eventID}/角色/{groupID}.txt`): Fill `角色概要`, `角色定位`, `介入条件`, `角色知情`, `主观记忆`, `按分支`, and `事件触发语料`. Put trigger cues in `介入条件` or `触发情境` (not `角色知情`); do not repeat long-term facts already stored in `知识`.
3. **Quote canonical lines verbatim**: Place quotes into the actual speaker's `候选台词` before author-written lines, and log citations in `作者资料/出处/` (`事件ID`, `角色组ID`, `台词`, `来源`).
   Never put confirmation status or citations in static text. Do not write redundant paraphrases when a canonical quote fits; compose new lines from the stage profile only when none exists.
4. Polish any terse Layer-2 entry prose as needed.

**Done when**: All target-batch events, character perspectives, and quote citations are verified and saved.

## Exit Gate

- Full `ygg check <worldbook-dir>` returns 0 new errors; `ygg format --check` passes (re-run `check` after `--write`).
- **Quote & budget calibration**: Run `ygg tree <worldbook-dir> --stats-only` to check canonical quote share, and `ygg context <worldbook-dir> --plan <planID> --location <landmarkID> --present <groupID>...` on opening and crowded scenes; tune `yggdrasill.yaml` as needed.
- Record manual reviews: five-slot check, candidate vs. confirmed visibility, boundary leaks, and speaker attribution.
- Guided mode pauses for creator sign-off; auto mode records conservative defaults for review.

Report: summary (events fleshed out, quotes extracted) + check & calibration results + manual review notes + open decisions + next step (start Writing or Roleplay; chain `ygg-theme`/`ygg-pack` only for ST export).
