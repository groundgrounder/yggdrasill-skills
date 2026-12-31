<p align="right"><sub><a href="README.zh-CN.md">简体中文</a></sub></p>

# yggdrasill-skills

Official AI Agent skills for Yggdrasill, providing modular, standalone skills and offline helper scripts for worldbuilding, roleplay, writing, and optional SillyTavern integration.

Send the prompt below to an external AI Agent such as Antigravity, Claude Code, Codex, or Cursor to install the official skills and the `ygg` CLI:

```text
Read INSTALL.md in https://github.com/groundgrounder/yggdrasill-skills and install the official Yggdrasill skills and ygg CLI for me.
```

To install only what you need, append your scope at the end (for example: "install only Writing and Roleplay skills", "install only Writing", "install only Worldbuilding", or "also install SillyTavern Integration"). Full agent instructions and manual fallback steps live in [`INSTALL.md`](INSTALL.md).

All skills are registered by category in the machine-readable manifest [`catalog.json`](catalog.json) (current version `0.4.1`, compatible engine `>=1.0.3`; optional `ygg-map` requires `Yggdrasill >= 1.1.0` for `ygg map`, `ygg norms` and `ygg novel config` require `Yggdrasill >= 1.2.0`, `ygg mcp` requires `Yggdrasill >= 1.3.0`, and the canonical English disk schema with `ygg migrate --to-english` requires `Yggdrasill >= 1.4.1`). External AI Agents can install individual skills or the full suite. The main [`groundgrounder/Yggdrasill`](https://github.com/groundgrounder/Yggdrasill) desktop client bundles a pinned copy of these skills at build time for offline use without extra CLI setup.

- **Shared Worldbook**: Writing (`ygg-novel`) and Roleplay (`ygg-play`) share the same local Worldbook. Start playing from a single spark and export a standard Worldbook, or build a long-form universe in layers and simulate branching paths.
- **Optional SillyTavern Integration**: Importing existing character cards, theme customization, offline packaging, packaged-card playtesting, and importing external `.jsonl` chat logs live in an optional extension category that stays out of daily writing and roleplay.

---

## Skills Overview

Repository-wide quick references live in [`skills/shared/tools-and-checks.md`](skills/shared/tools-and-checks.md) and [`skills/shared/writing-redlines.md`](skills/shared/writing-redlines.md). See [`skills/README.md`](skills/README.md) for the full directory index and workflow overview. Each `skills/ygg-*` folder bundles its own references and scripts and runs standalone outside this repository.

### 1. Worldbuilding (`worldbuilding`)

Build or organize project lore from scratch, establishing characters, locations, and event arcs. Supports both lightweight original starts and layered `0→4b` construction for large adaptations (`ygg-map` is optional).

| Skill | Name | Purpose | Entry |
|---|---|---|---|
| `ygg-guide` | Creative Guide | Diagnose project progress and gaps, then recommend the next step or workflow path | [`skills/ygg-guide/SKILL.md`](skills/ygg-guide/SKILL.md) |
| `ygg-read` | Source Reading | Read long-form source texts or outlines to extract character, location, faction, and timeline ledgers | [`skills/ygg-read/SKILL.md`](skills/ygg-read/SKILL.md) |
| `ygg-foundation` | World Foundation | Establish calendar, rule schemas, session variables, world overview, and roleplay guidelines | [`skills/ygg-foundation/SKILL.md`](skills/ygg-foundation/SKILL.md) |
| `ygg-entries` | Public Entries | Organize locations, factions, items, and abilities as atomic entries, one object per file | [`skills/ygg-entries/SKILL.md`](skills/ygg-entries/SKILL.md) |
| `ygg-skeleton` | Story Skeleton | Build character groups, causal event trees, event arcs, worldlines, and opening plans | [`skills/ygg-skeleton/SKILL.md`](skills/ygg-skeleton/SKILL.md) |
| `ygg-profile` | Character Profiles | Write stage-specific character basic info and voice impressions with strict temporal consistency | [`skills/ygg-profile/SKILL.md`](skills/ygg-profile/SKILL.md) |
| `ygg-scenes` | Event Scenes | Flesh out event narratives, character perspectives, and canonical dialogue, then calibrate context budgets | [`skills/ygg-scenes/SKILL.md`](skills/ygg-scenes/SKILL.md) |
| `ygg-edit` | Targeted Revision | Revise existing lore or prose locally by impact tier and run only the required checks | [`skills/ygg-edit/SKILL.md`](skills/ygg-edit/SKILL.md) |
| `ygg-map` (optional) | Spatial Map | Plan physical scales, location coordinates, and routes; measure distances and draw static-safe SVG basemaps | [`skills/ygg-map/SKILL.md`](skills/ygg-map/SKILL.md) |

### 2. Roleplay (`play`)

For external CLI and standalone MCP environments to advance interactive fiction under world rules while syncing character locations and event states. The Yggdrasill desktop client includes a dedicated **Roleplay** workbench module, so its built-in AI assistant hides `ygg-play`.

| Skill | Name | Purpose | Entry |
|---|---|---|---|
| `ygg-play` | Roleplay | Run free-form interactive roleplay with undo, state sync, and chapter/worldbook export | [`skills/ygg-play/SKILL.md`](skills/ygg-play/SKILL.md) |

### 3. Writing (`novel`)

Draft chapters and branching storylines, check continuity conflicts, and export finished books.

| Skill | Name | Purpose | Entry |
|---|---|---|---|
| `ygg-novel` | Writing | Organize chapters and branches, draft by POV, run isolated continuity review, sync lore, and export | [`skills/ygg-novel/SKILL.md`](skills/ygg-novel/SKILL.md) |

### 4. SillyTavern Integration (`sillytavern`, optional extension)

Optional extension for importing existing SillyTavern character cards, customizing themes, packaging, playtesting, and importing chat logs.

| Skill | Name | Purpose | Script | Entry |
|---|---|---|---|---|
| `ygg-migrate` | Card Migration | Unpack existing character cards or lorebooks into structured project ledgers | `scripts/unpack-card.mjs` | [`skills/ygg-migrate/SKILL.md`](skills/ygg-migrate/SKILL.md) |
| `ygg-theme` | Theme Customization | Configure declarative themes and styles with offline multi-viewport previews | `scripts/theme-tool.mjs` | [`skills/ygg-theme/SKILL.md`](skills/ygg-theme/SKILL.md) |
| `ygg-pack` | Card Packaging | Finalize the card manifest, package cards offline, and verify output integrity | — | [`skills/ygg-pack/SKILL.md`](skills/ygg-pack/SKILL.md) |
| `ygg-playtest` | Card Playtest | Mount packaged cards offline to verify triggers, continuity, and runtime health | `scripts/mount-card.mjs` | [`skills/ygg-playtest/SKILL.md`](skills/ygg-playtest/SKILL.md) |
| `ygg-canonize` | Import Chat History | Extract new events and character changes from external chat logs after confirmation | `scripts/extract-chat.mjs` | [`skills/ygg-canonize/SKILL.md`](skills/ygg-canonize/SKILL.md) |

---

## Installation

This repository follows the standard Agent Skills (`SKILL.md`) format. External AI Agents can follow the one-line prompt above to read [`INSTALL.md`](INSTALL.md) and install both the `ygg` CLI and the skills (defaults to the full suite when no scope is specified).

### Install by Workflow

| Workflow | Scope | Primary Use |
|---|---|---|
| Full suite | All skills | Covers worldbuilding (including optional spatial map), roleplay, writing, and SillyTavern integration |
| Writing only | `ygg-novel` | Manage chapters and branching storylines under `<project>/novel/` (legacy `<project>/小说/`), draft by POV, run isolated continuity checks, sync lore, and export Markdown, TXT, or EPUB 3 |
| Dual-engine workflow | `ygg-novel`, `ygg-play` | Switch both ways between writing and roleplay: launch `ygg novel play` when stuck, then turn great turns into formal chapters with `ygg novel adapt` and sync back to the Worldbook |
| Roleplay only | `ygg-play` | Start from zero presets, mount existing Worldbooks or packaged cards, quick-convert standard SillyTavern cards, and export continuation Worldbooks with `ygg play export` |
| Worldbuilding only | Worldbuilding | Build or organize lore from scratch (includes optional `ygg-map`); install `ygg-edit` alone for targeted edits or `ygg-map` alone for spatial mapping |
| SillyTavern integration | SillyTavern optional extension | Import existing cards, customize themes, package offline, playtest packaged cards, and import chat logs |

<details>
<summary>Manual CLI installation</summary>

Manual terminal installation requires **Node.js >= 20**.

1. Install the `ygg` CLI:

   ```sh
   # Global npm install
   npm install -g github:groundgrounder/Yggdrasill

   # NixOS or Nix environment
   nix profile add github:groundgrounder/Yggdrasill#ygg
   ```

   If an older version of `ygg` (below `1.0.3`) is already installed, re-run the npm command above (or `nix profile upgrade` on NixOS/Nix) to upgrade to the current release with `ygg novel` and all other commands.

   Once installed, you can run `ygg init`, `ygg check`, `ygg context`, `ygg if`, `ygg preview`, `ygg format`, `ygg tree`, `ygg play`, `ygg novel`, `ygg norms`, `ygg map`, and `ygg mcp` from any project directory (`ygg map` requires `Yggdrasill >= 1.1.0`, `ygg norms` and `ygg novel config` require `Yggdrasill >= 1.2.0`, and `ygg mcp` requires `Yggdrasill >= 1.3.0`). To package SillyTavern cards with `ygg pack` (requires `esbuild`) or contribute to the main repo, clone [`groundgrounder/Yggdrasill`](https://github.com/groundgrounder/Yggdrasill) and run `npm ci && npm link`.

2. Install the official skills:

   ```sh
   # Install the full suite
   npx skills add groundgrounder/yggdrasill-skills

   # Install only selected skills (Writing, Roleplay, dual-engine, or Spatial Map)
   npx skills add groundgrounder/yggdrasill-skills --skill ygg-novel
   npx skills add groundgrounder/yggdrasill-skills --skill ygg-play
   npx skills add groundgrounder/yggdrasill-skills --skill ygg-novel --skill ygg-play
   npx skills add groundgrounder/yggdrasill-skills --skill ygg-map
   ```

3. Manual directory copy: if `npx skills` is unavailable or your host uses a custom skills folder, follow the manual fallback in [`INSTALL.md`](INSTALL.md) to shallow-clone this repo and copy each selected `skills/ygg-*` directory in full (including `SKILL.md`, `references/`, and `scripts/`).

</details>

---

## Integration with the Main Repo

- **Built-in Client Agent**: The desktop client pins a release of `yggdrasill-skills` at build time and bundles `catalog.json` and `skills/` offline with no extra CLI setup. Because the client provides a dedicated **Roleplay** workbench module, its built-in AI assistant hides `ygg-play` and focuses on worldbuilding, spatial mapping, creative guidelines, and writing.
- **Local CLI Agents**: Alongside its built-in agent, the desktop client can attach local CLI Agents and automatically mount the bundled Yggdrasill MCP server. External AI Agents can also connect to the same tools and resources via `ygg mcp` (`Yggdrasill >= 1.3.0`) and use `ygg-play` in external CLI or standalone MCP environments.
- **Worldbook Specification**: Full Worldbook format specifications and field reference tables live in the main repository at [`docs/README.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/README.md).

---

## Local Verification

This repository has zero third-party npm dependencies and runs checks and tests offline on Node.js >= 20:

```sh
npm run check:skills
npm test
```

- **Catalog check**: `npm run check:skills` validates 1:1 parity between `catalog.json` and `skills/ygg-*`, YAML frontmatter, English default metadata and `i18n.zh` localization, relative links and `#anchor` targets (including `INSTALL.md` and `.zh-CN.md` docs), banned terms, and privacy-path leaks.
- **Unit tests**: `npm test` covers positive and negative contracts for `catalog.json` and `check-skills.mjs`, plus self-contained tests for the bundled helper scripts (`unpack-card.mjs`, `theme-tool.mjs`, `mount-card.mjs`, `extract-chat.mjs`).

---

## License

- **Commercial Dual-Licensing**: All skill documents, references, manifests, scripts, and tests in this repository are licensed under **GNU Affero General Public License v3.0 (`AGPL-3.0-only`)**. See [`LICENSE`](LICENSE) and [`NOTICE`](NOTICE) for full terms. For closed-source software, commercial redistribution, or closed-source online services, contact `groundgrounder` for a separate written commercial license.
- **Creator Content Copyright Disclaimer**: Novels, worldbooks, character profiles, event settings, scripts, outlines, and any other works created using Yggdrasill tools or any skill in this repository belong solely to their respective creators and are not subject to `AGPL-3.0-only`.
