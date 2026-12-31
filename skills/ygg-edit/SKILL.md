---
name: ygg-edit
description: Revise an existing Worldbook locally by impact tier (theme, schema, structural, or text) and run only the required checks.
---

# Targeted Revision

Handle targeted changes to a built Worldbook: classify by highest affected tier, apply one coherent edit, and run the minimal required checks.
See [Edit Tiers & Checks](references/edit-tiers-and-checks.md) for the check matrix, `trace` keys, `核心参与者` ripple checks, A/B/C save compatibility, `作者资料/` conventions, and redlines.

## Edit Tiers (Mixed Edits Take Highest Tier)

| Tier | Scope & Exit |
|---|---|
| Theme (route out) | `<project>/外观/` (does not change Worldbook hash) → hand off to `ygg-theme` |
| Schema (Layer 2) | `设定/` declarations (`纪年`/`等级`/`能力`/`事件分类`/`条目库`/`本局变量`/`剧情标记`/`角色分类`) |
| Structural (Layer 3) | Events, branches, gates, changes, `核心参与者`, arcs, worldlines, openings, character groups, profile conditions, entry IDs & refs |
| Text (Layer 4/5) | Profiles, event prose & conditions, perspectives, entries, overview, guidelines, and `设定/文本规范.yaml` (confirm Layer 4 is not loosened) |

External `.jsonl` chat imports route to `ygg-canonize`. Layer-1 engine mechanics are outside single-project edits.

## Revision Workflow

1. **Capture baseline first**: Run `ygg check <worldbook-dir> --static-only --json` (or full `check`) to record existing issues, and assess old-save **A/B/C compatibility** (renaming IDs, removing groups/flags, or altering past events triggers C-tier read-only).
2. **Schema tier**: Run `ygg trace` for `剧情标记:<ID>` and `条目:<lib>:<ID>`.
   For ranks/abilities/libraries/vocabularies, delete/edit on a disposable copy with `check --static-only --json` to get the reverse-reference list, grep old values, confirm migration values with the creator, then edit the real files. Re-run full `check` and relevant `ygg if`.
3. **Structural tier**: Run `ygg trace` before editing to collect all callers. Changing `核心参与者` requires checking 4 ripple effects (exclusion surface, change-table guarantee, opening lock, routing recall). Update all refs, then run full `check`, relevant `if`/`preview`, and `format --check`.
4. **Text tier**: Apply the five-slot check before and after editing condition text (revert or escalate to Structural if scope shifted). Keep text boundaries pure (strip leaks and report structural gaps). Run `check` and `format --check` (no `if` diff needed).
5. **General discipline**: Never weaken validators, tests, or Layer-2 schemas to silence errors. Re-run `check` after `ygg format --write`. Store staged/candidate/archived/generated files in `作者资料/`. Preview legacy single-layer profile upgrades with `ygg migrate --dry-run`.

## Stop for Creator Sign-Off

Get explicit approval for value migration lists, ID renames (C-tier read-only on old saves), and condition-scope changes. Report: edit list + tier + save-compatibility assessment + check results (separating baseline issues from new ones).
