---
name: ygg-guide
description: Diagnose project progress and gaps, route between worldbuilding, roleplay, and writing, or run layered stages automatically.
---

# Creative Guide

Read-only diagnostic and workflow router for the **Worldbuilding ⇄ Roleplay ⇄ Writing** loop. Stage skills produce each layer's artifacts. One Worldbook powers both Writing and Roleplay; SillyTavern Integration is an optional extension group.

Respond in the user's conversation language; write creative content in the target project's language. Prefer `ygg <cmd>` (or `node <yggdrasill-repo>/cli/ygg.mjs <cmd>` when off `PATH`).
Inside the desktop client's **AI Assistant**, use matching `ygg_*` tools (interactive roleplay runs in the Workbench **Roleplay** module).

New projects use the authoritative English schema (`worldbook/`, `card.yaml`, `novel/`, `guidelines/`, `maps/`, `appearance/`, `author/`, `reference/`).
When inspecting or editing a legacy Chinese project (`世界书/`, `卡面.yaml`, etc.), keep its original language or migrate cleanly with `ygg migrate --to-english` — never mix English and Chinese directories or keys in the same project.

## Path Routing

1. **Lightweight Original Start**: When a user wants to explore a brief premise by playing first, external CLI or standalone MCP hosts hand off to `ygg-play` (zero-preset start).
   Inside the **Yggdrasill desktop AI Assistant**, direct the user to the Workbench **Roleplay** module. Export stable lore with `ygg play export`, or adapt turns into chapters with `ygg novel adapt`.
   If lore is already clear and compact, build minimal `ygg-foundation`, key entries, and a few characters/events, then start `ygg-novel` or roleplay.
2. **Layered Adaptation Path (`0→4b`)**: Advance `ygg-read → ygg-foundation → ygg-entries → ygg-skeleton → ygg-profile / ygg-scenes` (plus context calibration), then maintain via `ygg-edit`.
3. **Dual-Engine Collaboration**: In external CLI/MCP hosts, `ygg-play` handles roleplay and `ygg novel play` test scenes, while `ygg-novel` handles `<project>/novel/` chapters, branches, isolated continuity checks, lore sync, `ygg novel adapt`, and book export.
   Inside the **desktop AI Assistant**, `ygg-play` is not loaded; direct users to the Workbench **Roleplay** and **Writing** modules for those handoffs.
4. **Optional SillyTavern Integration**: Enable on demand — `ygg-migrate` (Card Migration), `ygg-theme` (Theme Customization), `ygg-pack` (Card Packaging), `ygg-playtest` (Card Playtest), and `ygg-canonize` (Import Chat History).

## Read-Only Diagnosis

Run `ygg status <project-dir> --json` first (includes static checks and line stats), then inspect in order:

1. `reference/`, `author/migration/`, `author/reading/`: Any cards awaiting migration; whether volume ledgers and the 5 global ledgers exist.
2. `worldbook/settings/`, `overview/`, `roleplay-rules/`, `yggdrasill.yaml`: Schema declarations, budgets, and global style (`roleplay-rules/` holds global style and narrative rules only — flag any misplaced character/protagonist profile or opening scene).
3. Entry libraries (matching `settings/libraries.yaml`): Readiness of public entries and referenced IDs.
4. `worldbook/characters/` (including named protagonist standard groups), `history/`, and optional project-root `card.yaml` (default `player` and Act-1 `greeting`, shared by desktop **Roleplay** and ST export).
   Legacy projects can preview upgrades with `ygg migrate --dry-run` (or `--to-english --dry-run` for Chinese-to-English migration).
5. Event scenes, character perspectives, and `author/sources/`: Prose completion, citations, and `ygg context` calibration.
6. Spatial map (on demand): If `settings/space.yaml`, `coords`/`basemap`, or `<project>/maps/` exist, delegate checks to `ygg-map`.
7. `<project>/novel/` (if present): Run `ygg novel list <project-dir> --json` to inspect chapters, branches, and unsynced chapters.
8. Optional SillyTavern assets (only when exporting a card): `<project>/appearance/`, `card.yaml` packaging fields, and build outputs.

**Done when**: You tell the creator the recommended path, current layer, exact gaps, and next step.

## Run Modes (Choose One)

- **Guided mode (default)**: Stop after each layer passes its exit gate; present artifact summary, check results, open decisions, and next step. Wait for sign-off.
- **Auto mode**: Advance continuously through `0→1→2→3→4a/4b→context calibration`.
  Chain `ygg-theme → ygg-pack` (and `ygg-playtest` when large-card thresholds match) only if the creator asked to export a SillyTavern card. Stop only for hard blockers: undefined adaptation scope, core lore conflict, or missing source text. Take conservative defaults elsewhere and log them for review.

## Stage Matrix

| Stage | Skill | Exit Gate |
|---|---|---|
| Original start / Roleplay | `ygg-play` | Zero-preset or mounted start; `ygg play export` / `ygg novel adapt` |
| Writing | `ygg-novel` | Spoiler-free `context` draft + `check --deep-prompt` + `sync-apply --dry-run` |
| Layer 0 Source Reading | `ygg-read` | Complete coverage, coordinate/glossary audits, event redlines & sign-off |
| Layer 1 World Foundation | `ygg-foundation` | `ygg check <worldbook> --static-only` 0 errors |
| Layer 2 Public Entries | `ygg-entries` | `ygg check <worldbook> --static-only` 0 errors |
| Optional Spatial Map | `ygg-map` | `ygg map validate-svg` (or built-in save) + `check --static-only` 0 errors |
| Layer 3 Story Skeleton | `ygg-skeleton` | Full `check` + `if` + `preview` + tree review |
| Layer 4a Character Profiles | `ygg-profile` | Full `check` + `format --check` |
| Layer 4b Event Scenes | `ygg-scenes` | Full `check` + `format --check` + `tree --stats-only` + `context` calibration |
| Post-build Revision | `ygg-edit` | Minimal check set for theme/schema/structural/text tier |
| Optional Card Migration | `ygg-migrate` | Full unpack, 100% mapping coverage, traceable ledger coordinates |
| Optional Theme Customization | `ygg-theme` | `theme-tool.mjs validate` 0 errors + dark/light/mobile previews |
| Optional Card Packaging | `ygg-pack` | `ygg pack` + four-point verification (commands, manifest, isolation, plans) |
| Optional Card Playtest | `ygg-playtest` | Offline mount + 5-axis scripts + read-only hashes + 3-way triage |
| Optional Import Chat History | `ygg-canonize` | `extract-chat.mjs` + creator sign-off stop + `check`/`format` |

## Subagent Handoff Protocol

- **External CLI / standalone MCP hosts**: Dispatch the host's **built-in general subagent** per layer (or batch for long works); do not create `.agents/agents/` files or call `define_subagent`. Route roleplay starts and test scenes to `ygg-play`.
- **Desktop client AI Assistant**: Advance worldbuilding and writing in-session via `ygg_*` tools and run isolated reviews via `run_isolated_subcall`; `ygg-play` is not loaded — direct interactive roleplay and adaptation to Workbench **Roleplay** and **Writing** modules.
- Handoff packet (4 fixed items): project root path, target skill ID/path, upstream ledgers & approved decisions, run mode & hard-blocker escalation rule.
- Post-build routing: local edits → `ygg-edit` (theme-only → `ygg-theme`); serial fiction → `ygg-novel`; external `.jsonl` logs → `ygg-canonize`.
