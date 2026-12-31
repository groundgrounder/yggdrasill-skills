# Reading & Event Breakdown Spec

Self-contained reference for **Source Reading** (`ygg-read`), covering the six Map structural tables, the 4 mechanical split tests for event atomization, all five global ledger schemas, and the three Reduce exit audits.

## 1. Six Structural Tables (`author/reading/volumes/vol-XX.yaml`)

Read 1 volume or 3–5 chapters per batch. Tag every record with `vol/ch:start-end` line coordinates (for Path B original outlines, use outline item IDs):

1. **Timeline & Location Trace**: Including parent/child location hierarchy.
2. **System & Rule Fragments**: Ranks, abilities, factions, notable skills, and equipment with their domain boundaries.
3. **Character Trajectories & State Shifts**: Birth year (if given), initial location, aliases/titles (≥ 2 chars, no single-char aliases), character-pack/category hints, and suspected stage-profile switch nodes.
4. **Atomic Events**: Apply the 4 mechanical split tests below to every row, explicitly recording:
   - What happened, **event location**, and minimized **`core_participants`** (disabling any core participant excludes the whole event; **world events normally stay `[]`**, personal consequences split out, bystanders/extras omitted);
   - Whether it is a world event or personal consequence, whether it triggers a stage-profile switch, and whether it is a key multi-branch fork;
   - True causal prerequisites (express chronological order strictly via `trigger_time`, never fake causality from chapter order), impact-tier `main_type`, suggested `confirmation_policy` (`auto` / `conditional` / `candidate_only`), and outcomes;
   - Calendar precision: write year-only when month/day are absent (ISO e.g. `AR001` or `0512`, never fabricate `-01-01` / `01月01日`). If a same-year prerequisite is day-precise, flag the year-start comparison trap for Layer 3.
5. **Key Scenes & Quote Index**: Speaker + situation + source line range + anchor first phrase (do not copy full dialogue pools yet).
6. **Cross-Volume Foreshadowing & What-If Seeds**.

Maintain `author/reading/glossary.yaml` (living glossary) across sequential batches to keep names and terms consistent. Very long works may Map volumes in parallel and deduplicate during Reduce.

## 2. Event Atomization & 4 Mechanical Split Tests

Each event represents one causal node that can independently occur or not occur. If an entry contains conjunctions (`与/及/暨/并/兼/、` or "and"), either justify an "indivisible single interaction" exemption or split using the **4 mechanical veto tests** (failing any one requires splitting):

1. **Counterfactual independent outcome test** (反事实独立成败): Could A happen while B does not, or while B takes another branch? If yes, split.
2. **Core-participant orthogonality test**: Would splitting reduce `core_participants` on either event? If yes, split.
3. **Cross-day / cross-location rule**: Separate occurrences on different days or at different locations; link multi-step processes with an event arc (`history/arcs/`).
4. **Single-focus branch test**: If the summary or outcome reads "first X, then Y" or "also completes another task" with independently branchable parts, split.

**Admission Gate (pass at least 1 of 3)**: Fixed pre-appearance backstory belongs in the default character profile, not the event table. Every event must satisfy at least one:
1. Triggers `changes` (state changes) or a stage-profile switch (`profile_transition`);
2. Serves as a true causal prerequisite for downstream events or branches;
3. Is a memorable moment the player may witness or alter.

**`confirmation_policy` Triad**: Reserve `auto` (`自动确认`) for off-screen inevitable world events, political shifts, and historical anchors. Use `conditional` (`条件确认`) for skippable or interruptible personal encounters, duels, romance, mentorship, and social beats. Use `candidate_only` (`仅作候选`) for optional side quests and hidden flavor events.

## 3. Five Global Ledgers (`author/reading/`)

| File | Legacy Chinese Name | Core Content & Checkpoints |
|---|---|---|
| `world-system.yaml` | `世界体系汇总.yaml` | Separate "general world rules" from "atomic objects that can be independently owned, learned, or addressed". List locations, factions, skills, and equipment one by one with no artificial cap |
| `characters-and-stages.yaml` | `人物总名单与分期方案.yaml` | Per character group: birth year (if known), initial location, aliases (≥ 2 chars, no single-char aliases), pack/category suggestion, single vs. multi-variant, stage plan & switch-trigger events, and suggested `init_mode` (`explicit` or `on_appearance`) |
| `timeline-and-events.yaml` | `全书年表与因果事件表.yaml` | Enforce 5 event-tree redlines + 4 mechanical split tests + minimized `core_participants`. Drop backstory and zero-change filler. Mark location, world-event vs. personal consequence, profile switch, multi-branch fork, `confirmation_policy`, `main_type`, and calendar precision |
| `if-forks-and-openings.yaml` | `if分岔与开局提案.yaml` | Key What-If divergence points and candidate opening plans |
| `open-decisions.md` | `待作者拍板清单.md` | Collect all unresolved naming, staging, bundle-exemption, and schema-value rulings |

## 4. Three Reduce Exit Audits

1. **Anachronism scan**: Check across volumes/chapters for leaked names, places, or plot points from unread sections (outside explicit scope-boundary allowlists).
2. **Coordinate verification**: Verify every coordinate in Tables 1–4, Table 6, and the 5 global ledgers resolves inside bounds with no wrong-chapter or wrong-line references.
3. **Glossary integrity check**: Confirm every batch's entries are merged into `glossary.yaml`, counts match the sum of batch deltas, and zero placeholder sentences remain.
