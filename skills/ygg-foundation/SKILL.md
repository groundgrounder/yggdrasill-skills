---
name: ygg-foundation
description: Establish calendar, rule schemas, session variables, world overview, and roleplay guidelines for a Yggdrasill project.
---

# World Foundation

Worldbuilding Layer 1: build Layer-2 schema declarations and global narrative rules from the approved Layer-0 ledgers (`author/reading/world-system.yaml` and `author/reading/open-decisions.md`).
See [Schema & Writing Notes](references/schema-and-writing-notes.md) for field syntax, `yggdrasill.yaml` keys, single-source rules, and banned term lists.

Prefer `ygg <cmd>` (or `node <yggdrasill-repo>/cli/ygg.mjs <cmd>` when off `PATH`). When editing a legacy Chinese project (`世界书/设定/`), keep its original language or migrate first via `ygg migrate --to-english` — never mix English and Chinese directories or keys.

## Steps

For a new project, run `ygg init <project-dir>` (generates authoritative English schema by default; calendar flags in `--help`). For an existing project, edit directly (default templates live in the main repo's `defaults/settings/`):

1. **Write `worldbook/settings/`**:
   - Unconditionally required: `calendar.yaml`, `event-types.yaml`, `session-vars.yaml` (always include `vocab.equipment_state` even with no equipment library; adjust or remove default `position` if there is no faction library).
   - Required when used: `ranks.yaml`, `abilities.yaml`, `libraries.yaml`, `plot-flags.yaml`, `character-types.yaml` (required once any character group exists), `text-rules.yaml` (may only tighten Layer-4 rules, never loosen them).
   - Optional: `time-loop.yaml`, `space.yaml` (delegate scale, distance, and SVG basemap planning to `ygg-map`).
2. **Create `worldbook/overview/`**: Timeless public background split into one `.txt` per independent topic (worldline-specific background goes under `worldbook/overview/worldlines/{worldlineID}/*.txt`).
3. **Create `worldbook/roleplay-rules/`**: Cross-scene POV, turn length, dialogue ratio, and prose discipline — one `.txt` per topic, compatible with custom players and multi-POV play by default.
   - Enforce **single-source** (leave enumerations in `settings/` for automatic template generation) and the **container redline**: because `roleplay-rules/` injects in full every turn,
     **never put named protagonist or single-character profiles (such as `protagonist.txt` / `主角人设.txt`), single-character interaction notes, or Act-1 opening scenes here**.
   - Build every named protagonist as a standard group under `worldbook/characters/{ProtagonistID}/` (reserved word `player` / `玩家` denotes only the anonymous runtime custom-player slot). Put default playable protagonist and Act-1 `greeting` in project-root `card.yaml` and `history/opening-plans/`.
4. **Add `yggdrasill.yaml` as needed**: Top-level key `settings` only (valid keys and defaults in the reference page).

**Done when**: Calendar and event categories cover all ledger atoms; abilities and libraries cover downstream references; overview and guidelines pass boundary-leak, banned-term, and em-dash rules.

## Exit Gate

- `ygg check <worldbook-dir> --static-only` returns 0 errors.
- Guided mode pauses for creator sign-off on rules and tone; auto mode records conservative defaults for review.

Report: declaration list + overview/guideline files + check result + open decisions + next step (`ygg-entries`).
