---
name: ygg-foundation
description: Establish calendar, rule schemas, session variables, world overview, and roleplay guidelines for a Yggdrasill project.
---

# World Foundation

Worldbuilding Layer 1: build Layer-2 schema declarations and global narrative rules from the approved Layer-0 ledgers (`作者资料/通读/世界体系汇总.yaml` and `作者资料/通读/待作者拍板清单.md`).
See [Schema & Writing Notes](references/schema-and-writing-notes.md) for field syntax, `yggdrasill.yaml` keys, single-source rules, and banned term lists.

Prefer `ygg <cmd>` (or `node <yggdrasill-repo>/cli/ygg.mjs <cmd>` when off `PATH`).

## Steps

For a new project, run `ygg init <project-dir>` (calendar flags in `--help`). For an existing project, edit directly (default templates live in the main repo's `defaults/设定/`):

1. **Write `世界书/设定/`**:
   - Unconditionally required: `纪年.yaml`, `事件分类.yaml`, `本局变量.yaml` (always include `词表.装备状态` even with no equipment library; adjust or remove default `职位` if there is no faction library).
   - Required when used: `等级.yaml`, `能力.yaml`, `条目库.yaml`, `剧情标记.yaml`, `角色分类.yaml` (required once any character group exists), `文本规范.yaml` (may only tighten Layer-4 rules, never loosen them).
   - Optional: `空间.yaml` (delegate scale, distance, and SVG basemap planning to `ygg-map`).
2. **Create `世界书/世界概况/`**: Timeless public background split into one `.txt` per independent topic (worldline-specific background goes under `世界书/世界概况/世界线/{worldlineID}/*.txt`).
3. **Create `世界书/扮演准则/`**: Cross-scene POV, turn length, dialogue ratio, and prose discipline — one `.txt` per topic, compatible with custom players and multi-POV play by default.
   - Enforce **single-source** (leave enumerations in `设定/` for automatic template generation) and the **container redline**: because `扮演准则/` injects in full every turn, **never put named protagonist or single-character profiles (such as `主角人设.txt`), single-character interaction notes, or Act-1 opening scenes here**.
   - Build every named protagonist as a standard group under `世界书/角色/{ProtagonistID}/` (reserved word `玩家` denotes only the anonymous runtime custom-player slot). Put default playable protagonist and Act-1 `开场白` in project-root `卡面.yaml` and `历史/开局方案/`.
4. **Add `yggdrasill.yaml` as needed**: Top-level key `运行参数` only (9 valid keys and defaults in the reference page).

**Done when**: Calendar and event categories cover all ledger atoms; abilities and libraries cover downstream references; overview and guidelines pass boundary-leak, banned-term, and em-dash rules.

## Exit Gate

- `ygg check <worldbook-dir> --static-only` returns 0 errors.
- Guided mode pauses for creator sign-off on rules and tone; auto mode records conservative defaults for review.

Report: declaration list + overview/guideline files + check result + open decisions + next step (`ygg-entries`).
