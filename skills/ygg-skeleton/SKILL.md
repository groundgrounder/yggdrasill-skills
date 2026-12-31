---
name: ygg-skeleton
description: Build character groups, causal event trees, event arcs, worldlines, and opening plans before writing full prose.
---

# Story Skeleton

Worldbuilding Layer 3: build runnable character and event structure first. Keep prose fields brief; full description waits for Layer 4. Read the character list, timeline event table, and `if分岔与开局提案.yaml` in `作者资料/通读/`.
See [Skeleton Fields & Checks](references/skeleton-fields-and-checks.md) for the 5 `核心参与者` mechanics, change matrix, `none` exclusion, year-start trap, 5 event-tree redlines, and 4 mechanical split tests.

Prefer `ygg <cmd>` (or `node <yggdrasill-repo>/cli/ygg.mjs <cmd>` when off `PATH`).

## Steps

1. **Full-cast character groups** (`角色/{groupID}/角色组.yaml`): **Include every named protagonist** — original or adapted named protagonists belong in `角色/{ProtagonistID}/` (e.g., `分类: 主角`, `初始化方式: 出场自动`, `初始所在`) so Roleplay and Writing share them.
   Never place them in `扮演准则/` (reserved word `玩家` is strictly the anonymous custom-player slot).
   Fill variants, stage profiles with activation conditions, initial abilities (inherited via `前置档案`, write diffs only), initial gear (explicit per stage), initial location, and aliases (≥ 2 chars, no single-char aliases, unique within group).
   - Single-variant groups omit `默认版本` and `适用版本`; declaring `版本` makes both required.
   - `初始化方式` defaults to `显式确认`; large casts may declare `出场自动` as needed.
   - Multi-stage groups put shared baseline in `角色/{group}/基本信息.txt` and keep stage files delta-only (omit if unchanged); every stage keeps a minimal valid `角色印象.txt`. Parallel stages must be mutually exclusive.
2. **Causal event tree** (`历史/事件/{eventID}/事件.txt`): Fill trigger window, location, minimized `核心参与者`, true causal prerequisites, branches, change tables, and confirmation policy; update `设定/剧情标记.yaml`.
   - **Minimize `核心参与者`**: Tied to 5 hard runtime mechanics; list only groups without whom the event cannot happen. **World events usually use `[]`**; split personal consequences separately.
   - **Enforce 5 event-tree redlines**: ① Atomization + **4 mechanical split tests** (counterfactual independent outcome, orthogonality, cross-day/cross-location, single-focus branch); ② Backstory in default profile, 3-question admission gate;
     ③ Separate true causality from `触发时间` (never `none` for ordering); ④ **`确认策略` triad** (prefer `条件确认` for personal encounters; avoid blanket `自动确认`); ⑤ Proper `主类型` and year-only precision when month/day are absent (never fabricate `01月01日`).
   - **State-driven guidance**: Key gates should read `所在`/`同处`/`角色状态`/`剧情标记`/`事件串状态` where helpful.
3. **Opening orchestration**: Create `历史/事件串/{arcID}.yaml` (each event belongs to at most 1 arc; never spoil the ending in `概述`). For multi-worldline works, add `历史/世界线/{id}.yaml`, then `历史/开局选项.yaml` and `历史/开局方案/{id}.yaml` (single-worldline works omit `世界线` on plans).
   If there is a default protagonist or fixed Act-1 opening, also set `开局.玩家: {模式: 扮演, 扮演角色组: <ProtagonistID>}` and `开场白` (plus `按方案.<planID>` as needed) in project-root `卡面.yaml`, shared by desktop **Roleplay** and ST export.
4. **Event citations**: `作者资料/出处/` records use only `事件ID` and `来源`. YAML display strings must also pass banned-term and em-dash checks.

**Done when**: Every approved character group and retained event is on disk with short placeholder prose.

## Exit Gate

- Full `ygg check <worldbook-dir>` returns 0 errors; review every `事件.疑似拼盘` and `事件.世界事件含核心参与者` warning (true cross-tier causal warnings may remain if documented).
- Verify the 5 redlines, 4 mechanical split tests, `确认策略` triad, and calendar precision.
- Run `ygg if <worldbook-dir>` for default, branch, and opening-plan paths, and `ygg preview <worldbook-dir> <key-group>` for first-appearance init.
- Guided mode directs the creator to review the tree in the client Workbench or `ygg tree` before Layer 4; auto mode records conservative defaults for review.

Report: artifact summary + `check`/`if`/`preview` results + open decisions + next step (parallel `ygg-profile` and `ygg-scenes`).
