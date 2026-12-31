---
name: ygg-migrate
description: Unpack existing SillyTavern character cards or standalone lorebooks and map them into five global project ledgers.
---

# Card Migration

> Requires terminal access to run the bundled offline Node script.

Parallel to Layer-0 `ygg-read`: keep `世界书/` untouched and produce only the unpacked folder, `作者资料/迁移/` reconciliation files, and isomorphic five global ledgers under `作者资料/通读/`.
See [Card Mapping & Extraction](references/card-mapping-and-extraction.md) for field mappings, 3 card-type strategies, 5 event-tree redlines, 4 mechanical split tests, `核心参与者` minimization, and the 25 banned-term cleanup list.

If the input is already a Yggdrasill project needing a single-layer → two-layer profile upgrade, run `ygg migrate <worldbook-dir> --dry-run`, confirm, drop `--dry-run`, then re-run `ygg check` and `ygg format --check`.

## Steps

### 1. Unpack & Inspect

Run the zero-dependency bundled script (pass its actual path from external project `cwd`):

```sh
node <ygg-migrate-skill-dir>/scripts/unpack-card.mjs <card-or-lorebook...> -o <project>/来源资料/原卡拆包
```

Read `manifest.json`, `greetings.md`, and `lorebook/index.json` to classify card type (lightweight single-character, long multi-stage EJS, or MVU stat-heavy) and verify counts, enabled flags, and six feature flags (`hasEjs`/`hasMvu`/`hasTavernHelper`/`hasRegexScripts`/`hasHtmlUi`/`isMultiCharacter`).

**Done when**: Core fields, greetings, lorebook, and scripts are unpacked with `manifest.json` counts and flags verified.

### 2. Full Inventory

Read `card-core.md`, `lorebook/index.json`, key entries, and `scripts/`, then write `作者资料/迁移/原卡盘点与方案.md`:

- **Complete disposition**: Mark every item as keep/migrate, restructure, or deprecate (with reason) — zero silent drops. If legacy HTML/CSS status panels carry distinctive visual styling worth keeping, add a "Theme Recreation Notes" section for `ygg-theme` (`<project>/外观/`).
- **Minimal compliant defaults**: Propose minimal legal defaults for missing required structures (calendar, event tree, location tree).
- **Creator decision points**: List multi-greeting mapping, optional lore expansion, and disabled-entry inclusion/exclusion.

**Done when**: Guided mode pauses for sign-off before Step 3; auto mode takes faithful minimal defaults and logs review items.

### 3. Extract & Merge

Read `lorebook/entries/` in batches per [card-mapping-and-extraction.md](references/card-mapping-and-extraction.md), strip EJS/HTML/MVU syntax, macro remnants, 25 banned terms, em-dashes, and wrapper tags, and produce:

1. **Five global ledgers under `作者资料/通读/`** (coordinates as `原卡拆包/<rel-path>:Lstart-Lend`): `世界体系汇总.yaml`, `人物总名单与分期方案.yaml`, `全书年表与因果事件表.yaml`, `if分岔与开局提案.yaml`, and `待作者拍板清单.md`.
   For long/multi-stage/EJS cards, enforce the 5 event-tree redlines + **4 mechanical split tests** (counterfactual independent outcome, orthogonality, cross-day/cross-location, single-focus branch) and keep **world events default `核心参与者: []`**.
2. **`作者资料/迁移/迁移映射表.yaml`**: 100% coverage of core card fields, every enabled/disabled lorebook entry, and extension scripts.
3. **`作者资料/迁移/原卡开场白.yaml`**: Cleaned pure prose greetings mapped to original indices for `ygg-pack`.

**Done when**: All five ledgers and both migration files exist, coverage is 100%, extracted prose is clean of scripts/macros/25 banned terms/em-dashes/wrapper tags, and reserved word `玩家` does not appear in IDs, `核心参与者`, preset changes, or gates.

### 4. Exit Gate

Verify mapping count matches `lorebook/index.json`, long-card event tables pass the 4 mechanical split tests and `核心参与者` minimization, fidelity is preserved (`mes_example` labeled explicitly, never disguised as canonical quotes), and coordinates resolve accurately.

Report: migration summary + theme recreation notes (if any) + deprecated/open-decision list + next step (`ygg-foundation` or `ygg-guide`).
