---
name: ygg-skeleton
description: Build character groups, causal event trees, event arcs, worldlines, and opening plans before writing full prose.
---

# Story Skeleton

Worldbuilding Layer 3: build runnable character and event structure first. Keep prose fields brief; full description waits for Layer 4. Read the character list, timeline event table, and `if-forks-and-openings.yaml` in `author/reading/`.
See [Skeleton Fields & Checks](references/skeleton-fields-and-checks.md) for the 5 `core_participants` mechanics, change matrix, `none` exclusion, year-start trap, 5 event-tree redlines, and 4 mechanical split tests.

Prefer `ygg <cmd>` (or `node <yggdrasill-repo>/cli/ygg.mjs <cmd>` when off `PATH`). When editing a legacy Chinese project, keep its original language or migrate first via `ygg migrate --to-english` — never mix English and Chinese directories or keys.

## Steps

1. **Full-cast character groups** (`characters/{groupID}/group.yaml`): **Include every named protagonist** — original or adapted named protagonists belong in `characters/{ProtagonistID}/` (e.g., `category: protagonist`, `init_mode: on_appearance`, `initial_location`) so Roleplay and Writing share them.
   Never place them in `roleplay-rules/` (reserved word `player` / `玩家` is strictly the anonymous custom-player slot).
   Fill variants, stage profiles with activation conditions, initial abilities (inherited via `parent_profile`, write diffs only), initial gear (explicit per stage), initial location, and aliases (≥ 2 chars, no single-char aliases, unique within group).
   - Single-variant groups omit `default_variant` and `variants` on profiles; declaring `variants` makes both required.
   - `init_mode` defaults to `explicit`; large casts may declare `on_appearance` as needed.
   - Multi-stage groups put shared baseline in `characters/{group}/basic-info.txt` and keep stage files delta-only (omit if unchanged); every stage keeps a minimal valid `persona.txt`. Parallel stages must be mutually exclusive.
2. **Causal event tree** (`history/events/{eventID}/event.txt`): Fill trigger window, location, minimized `core_participants`, true causal prerequisites, branches, change tables, and confirmation policy; update `settings/plot-flags.yaml`.
   - **Minimize `core_participants`**: Tied to 5 hard runtime mechanics; list only groups without whom the event cannot happen. **World events usually use `[]`**; split personal consequences separately.
   - **Enforce 5 event-tree redlines**: ① Atomization + **4 mechanical split tests** (counterfactual independent outcome, orthogonality, cross-day/cross-location, single-focus branch);
     ② Backstory in default profile, 3-question admission gate;
     ③ Separate true causality from `trigger_time` (never `none` for ordering); ④ **`confirmation_policy` triad** (prefer `conditional` for personal encounters; avoid blanket `auto`); ⑤ Proper `main_type` and year-only precision when month/day are absent (never fabricate `-01-01` / `01月01日`).
   - **State-driven guidance**: Key gates should read `location`/`co_located`/`character_state`/`plot_flag`/`arc_state` where helpful.
3. **Opening orchestration**: Create `history/arcs/{arcID}.yaml` (each event belongs to at most 1 arc; never spoil the ending in `summary`).
   For multi-worldline works, add `history/worldlines/{id}.yaml`, then `history/opening-options.yaml` and `history/opening-plans/{id}.yaml` (single-worldline works omit `worldline` on plans).
   If there is a default protagonist or fixed Act-1 opening, also set `player` and `greeting` (plus `plan_openings.<planID>` as needed) in project-root `card.yaml`, shared by desktop **Roleplay** and ST export.
4. **Event citations**: `author/sources/` records use only `event_id` and `source`. YAML display strings must also pass banned-term and em-dash checks.

**Done when**: Every approved character group and retained event is on disk with short placeholder prose.

## Exit Gate

- Full `ygg check <worldbook-dir>` returns 0 errors; review every `事件.疑似拼盘` and `事件.世界事件含核心参与者` warning (true cross-tier causal warnings may remain if documented).
- Verify the 5 redlines, 4 mechanical split tests, `confirmation_policy` triad, and calendar precision.
- Run `ygg if <worldbook-dir>` for default, branch, and opening-plan paths, and `ygg preview <worldbook-dir> <key-group>` for first-appearance init.
- Guided mode directs the creator to review the tree in the client Workbench or `ygg tree` before Layer 4; auto mode records conservative defaults for review.

Report: artifact summary + `check`/`if`/`preview` results + open decisions + next step (parallel `ygg-profile` and `ygg-scenes`).
