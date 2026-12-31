# Yggdrasill Official Skills Directory

This directory contains all official AI Agent skills for Yggdrasill (current version `v0.4.0`), including standalone skill folders and shared quick-reference guides registered in [`../catalog.json`](../catalog.json). For project overview, selective installation, and licensing, see [`../README.md`](../README.md).

## Directory Index

### 1. Worldbuilding

Build or organize project lore from scratch, establishing characters, locations, and event arcs (`ygg-map` is optional).

| Skill | Name | Purpose | File |
|---|---|---|---|
| `ygg-guide` | Creative Guide | Diagnose project progress and gaps, then recommend the next step or workflow path | [`ygg-guide/SKILL.md`](ygg-guide/SKILL.md) |
| `ygg-read` | Source Reading | Read long-form source texts or outlines to extract character, location, faction, and timeline ledgers | [`ygg-read/SKILL.md`](ygg-read/SKILL.md) |
| `ygg-foundation` | World Foundation | Establish calendar, rule schemas, session variables, world overview, and roleplay guidelines | [`ygg-foundation/SKILL.md`](ygg-foundation/SKILL.md) |
| `ygg-entries` | Public Entries | Organize locations, factions, items, and abilities as atomic entries, one object per file | [`ygg-entries/SKILL.md`](ygg-entries/SKILL.md) |
| `ygg-skeleton` | Story Skeleton | Build character groups, causal event trees, event arcs, worldlines, and opening plans | [`ygg-skeleton/SKILL.md`](ygg-skeleton/SKILL.md) |
| `ygg-profile` | Character Profiles | Write stage-specific character basic info and voice impressions with strict temporal consistency | [`ygg-profile/SKILL.md`](ygg-profile/SKILL.md) |
| `ygg-scenes` | Event Scenes | Flesh out event narratives, character perspectives, and canonical dialogue, then calibrate context budgets | [`ygg-scenes/SKILL.md`](ygg-scenes/SKILL.md) |
| `ygg-edit` | Targeted Revision | Revise existing lore or prose locally by impact tier and run only the required checks | [`ygg-edit/SKILL.md`](ygg-edit/SKILL.md) |
| `ygg-map` (optional) | Spatial Map | Plan physical scales, location coordinates, and routes; measure distances and draw static-safe SVG basemaps | [`ygg-map/SKILL.md`](ygg-map/SKILL.md) |

### 2. Roleplay

For external CLI and standalone MCP environments to advance interactive fiction under world rules while syncing character locations and event states. The Yggdrasill desktop client includes a dedicated **Roleplay** workbench module, so its built-in AI assistant hides `ygg-play` and focuses on worldbuilding, spatial mapping, creative guidelines, and writing.

| Skill | Name | Purpose | File |
|---|---|---|---|
| `ygg-play` | Roleplay | Run free-form interactive roleplay with undo, state sync, and chapter/worldbook export | [`ygg-play/SKILL.md`](ygg-play/SKILL.md) |

### 3. Writing

Draft chapters and branching storylines, check continuity conflicts, and export finished books.

| Skill | Name | Purpose | File |
|---|---|---|---|
| `ygg-novel` | Writing | Organize chapters and branches, draft by POV, run isolated continuity review, sync lore, and export | [`ygg-novel/SKILL.md`](ygg-novel/SKILL.md) |

### 4. SillyTavern Integration

Optional extension for importing existing SillyTavern character cards, customizing themes, packaging, playtesting, and importing chat logs.

| Skill | Name | Purpose | File |
|---|---|---|---|
| `ygg-migrate` | Card Migration | Unpack existing character cards or lorebooks into structured project ledgers | [`ygg-migrate/SKILL.md`](ygg-migrate/SKILL.md) |
| `ygg-theme` | Theme Customization | Configure declarative themes and styles with offline multi-viewport previews | [`ygg-theme/SKILL.md`](ygg-theme/SKILL.md) |
| `ygg-pack` | Card Packaging | Finalize the card manifest, package cards offline, and verify output integrity | [`ygg-pack/SKILL.md`](ygg-pack/SKILL.md) |
| `ygg-playtest` | Card Playtest | Mount packaged cards offline to verify triggers, continuity, and runtime health | [`ygg-playtest/SKILL.md`](ygg-playtest/SKILL.md) |
| `ygg-canonize` | Import Chat History | Extract new events and character changes from external chat logs after confirmation | [`ygg-canonize/SKILL.md`](ygg-canonize/SKILL.md) |

## Workflow Overview

```text
Lightweight original start: Use Roleplay (ygg-play) from zero presets, then export a standard Worldbook with ygg play export
Layered construction for large or adapted works:
  Layer 0 Source Reading      Pass 1 of two-pass reading: batch-extract coordinates and reduce into five global ledgers (leave worldbook/ untouched)
  [Optional Card Migration]   Import an existing SillyTavern card or lorebook into the same five ledger files
     ↓
  Layer 1 World Foundation    Schema declarations + world overview + roleplay guidelines
     ↓
  Layer 2 Public Entries      Public entry libraries (locations, factions, skills, equipment, custom)
  [Optional Spatial Map]      Physical scale, coordinates, routes, distance checks, and static-safe SVG basemaps (ygg-map)
     ↓
  Layer 3 Story Skeleton      Character groups + causal event tree + event arcs + opening plans (validate logic before writing prose)
     ↓
  Layer 4a Character Profiles Pass 2 of two-pass reading: verify source coordinates and craft stage-specific profiles
  Layer 4b Event Scenes       Pass 2 of two-pass reading: verify source coordinates, write event scenes, and quote canonical dialogue verbatim
     ──────────────
  Post-build Targeted Revision  Revise lore or prose locally by impact tier with minimal necessary checks
  Writing ⇄ Roleplay          ygg-novel ⇄ ygg-play: launch roleplay from a chapter, adapt turns into chapters, sync lore, export books
  [Optional SillyTavern Integration] Theme Customization → Card Packaging (ygg pack) → Card Playtest / Import Chat History (.jsonl)
```

For path selection, guided vs. auto run modes, and subagent handoff rules, see [`ygg-guide/SKILL.md`](ygg-guide/SKILL.md).

## Disk Protocol & Legacy Compatibility

New projects use the authoritative English on-disk schema (`worldbook/`, `novel/`, `guidelines/`, `maps/`, `appearance/`, `card.yaml`, `saves/`, `yggdrasill.yaml`, `author/`, `reference/`). Inside `worldbook/`, standard folders are `characters/`, `history/`, `settings/`, `overview/`, `roleplay-rules/`, and protocol libraries `locations/`, `equipment/`, `skills/` with English YAML keys, built-in enums, ISO dates (`AR001-04-02`, `AD 0512-05-01`), and `day`/`hour`/`min` spatial units.

Existing legacy Chinese-schema projects (`世界书/`, `卡面.yaml`, `设定/纪年.yaml`, etc.) remain 100% compatible. Never mix English and Chinese directories or keys inside the same project or mapping; when editing a legacy Chinese project, either keep its original language or migrate cleanly first with `ygg migrate --to-english` (`--dry-run` / `--iso-dates` / `--clean-en-ban-prefix`).

## Shared Quick References

- **Tools & Checks**: Full CLI invocation conventions, minimal check matrix, and `author/` subdirectory layout live in [`shared/tools-and-checks.md`](shared/tools-and-checks.md).
- **Writing Redlines**: Boundary-leak checklist, five-slot condition-text check, four-question prose filter, event-tree redlines, and exact validator term lists live in [`shared/writing-redlines.md`](shared/writing-redlines.md).
- **Self-contained Layout**: Every `ygg-*` directory bundles its own references and scripts (`SKILL.md` plus `./references/` and `./scripts/`) and works standalone outside this repository.
- **Install & Invoke**: External AI Agents can follow the one-line prompt in [`../README.md`](../README.md) to read [`../INSTALL.md`](../INSTALL.md). Manual installation supports `npx skills add groundgrounder/yggdrasill-skills` with optional `--skill` flags. Models trigger skills by `description` or by explicit skill ID (`ygg-guide`, `ygg-novel`, `ygg-play`, etc.).
- **Main Repo Spec**: Worldbook format specification lives at [`docs/README.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/README.md).
- **Field References**: Authoritative layer schemas and field references live at [`docs/参考/`](https://github.com/groundgrounder/Yggdrasill/tree/main/docs/参考).
