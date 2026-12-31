---
name: ygg-read
description: Read long-form source texts or original outlines to build volume coordinate ledgers and five global summaries without modifying the Worldbook.
---

# Source Reading

Worldbuilding Layer 0 — Pass 1 of the two-pass reading workflow (batched Map extraction + Reduce deduplication). Pass 2 re-reads source coordinates in Layers 4a/4b to craft prose.
Write only to `author/reading/` (legacy `作者资料/通读/`) and leave `worldbook/` untouched.
When working on an existing legacy Chinese project, keep its original language or run `ygg migrate --to-english` first — never mix languages in one project.

See [Reading & Event Breakdown Spec](references/reading-and-event-breakdown.md) for the six structural tables, the 4 mechanical split tests, all five global ledger schemas, and the three exit audits.

## Path A: Long-Form Source Material

1. **Prepare sources**: Confirm plain-text volumes/chapters under `reference/` (legacy `来源资料/`), freeze the version, and confirm coverage scope and batch granularity.
   - Done when: Source files are in place and scope is confirmed.
2. **Batched Map extraction**: Read 1 volume or 3–5 chapters per batch and write `author/reading/volumes/vol-XX.yaml` (6 structural tables, each row tagged with `vol/ch:start-end` line coordinates). Update `author/reading/glossary.yaml` (living glossary) after every batch.
   - Test every atomic event against the **4 mechanical split tests** (counterfactual independent outcome, core-participant orthogonality, cross-day/cross-location split, single-focus branch) and the 3 admission checks.
     **Keep `core_participants: []` by default for world events**, split personal consequences separately, and use year-only precision when month/day are absent.
   - Done when: Every chapter in the batch is scanned and coordinates plus `glossary.yaml` are saved (enables resume on interrupt).
3. **Reduce & deduplicate**: Once all volumes are read, merge aliases and output the 5 global ledgers under `author/reading/`: `world-system.yaml`, `characters-and-stages.yaml`, `timeline-and-events.yaml`, `if-forks-and-openings.yaml`, and `open-decisions.md`.
   Run the three exit audits before completing Layer 0.
   - Done when: Cross-volume aliases are resolved, all open rulings sit in `open-decisions.md`, and anachronism, coordinate, and glossary checks pass.

## Path B: Original Outline

Interview the creator to fill gaps, then emit the same 5 global ledgers directly. Replace line numbers with outline item IDs as coordinates.

## Exit Gate

- Coverage is complete; all three Reduce audits report 0 anomalies.
- Event tables pass the 4 mechanical split tests; entries containing conjunctions either split or cite an explicit "indivisible single interaction" exemption. No backstory/filler promoted to events; `core_participants` minimized; policy triad and calendar precision compliant.
- Guided mode pauses for creator sign-off; auto mode records conservative defaults for review.

Report: artifact summary (volumes, characters, atomic events, ledgers) + any bundle exemptions + open decisions + next step (`ygg-foundation`).
