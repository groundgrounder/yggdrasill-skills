# Reading & Event Breakdown Spec

Self-contained reference for **Source Reading** (`ygg-read`), covering the six Map structural tables, the 4 mechanical split tests for event atomization, all five global ledger schemas, and the three Reduce exit audits.

## 1. Six Structural Tables (`作者资料/通读/分卷/第XX卷.yaml`)

Read 1 volume or 3–5 chapters per batch. Tag every record with `vol/ch:start-end` line coordinates (for Path B original outlines, use outline item IDs):

1. **Timeline & Location Trace**: Including parent/child location hierarchy.
2. **System & Rule Fragments**: Ranks, abilities, factions, notable skills, and equipment with their domain boundaries.
3. **Character Trajectories & State Shifts**: Birth year (if given), initial location, aliases/titles (≥ 2 chars, no single-char aliases), character-pack/category hints, and suspected stage-profile switch nodes.
4. **Atomic Events**: Apply the 4 mechanical split tests below to every row, explicitly recording:
   - What happened, **event location**, and minimized **`核心参与者`** (disabling any core participant excludes the whole event; **world events normally stay `[]`**, personal consequences split out, bystanders/extras omitted);
   - Whether it is a world event or personal consequence, whether it triggers a stage-profile switch, and whether it is a key multi-branch fork;
   - True causal prerequisites (express chronological order strictly via `触发时间`, never fake causality from chapter order), impact-tier `主类型`, suggested `确认策略` (`自动确认` / `条件确认` / `仅作候选`), and outcomes;
   - Calendar precision: write year-only when month/day are absent (never fabricate `01月01日`). If a same-year prerequisite is day-precise, flag the year-start comparison trap for Layer 3.
5. **Key Scenes & Quote Index**: Speaker + situation + source line range + anchor first phrase (do not copy full dialogue pools yet).
6. **Cross-Volume Foreshadowing & What-If Seeds**.

Maintain `作者资料/通读/活词表.yaml` (living glossary) across sequential batches to keep names and terms consistent. Very long works may Map volumes in parallel and deduplicate during Reduce.

## 2. Event Atomization & 4 Mechanical Split Tests

Each event represents one causal node that can independently occur or not occur. If an entry contains conjunctions (`与/及/暨/并/兼/、` or "and"), either justify an "indivisible single interaction" exemption or split using the **4 mechanical veto tests** (failing any one requires splitting):

1. **Counterfactual independent outcome test** (反事实独立成败): Could A happen while B does not, or while B takes another branch? If yes, split.
2. **Core-participant orthogonality test**: Would splitting reduce `核心参与者` on either event? If yes, split.
3. **Cross-day / cross-location rule**: Separate occurrences on different days or at different locations; link multi-step processes with an event arc (`事件串`).
4. **Single-focus branch test**: If the summary or outcome reads "first X, then Y" or "also completes another task" with independently branchable parts, split.

**Admission Gate (pass at least 1 of 3)**: Fixed pre-appearance backstory belongs in the default character profile, not the event table. Every event must satisfy at least one:
1. Triggers `变化` (state changes) or a stage-profile switch;
2. Serves as a true causal prerequisite for downstream events or branches;
3. Is a memorable moment the player may witness or alter.

**`确认策略` Triad**: Reserve `自动确认` for off-screen inevitable world events, political shifts, and historical anchors. Use `条件确认` for skippable or interruptible personal encounters, duels, romance, mentorship, and social beats. Use `仅作候选` for optional side quests and hidden flavor events.

## 3. Five Global Ledgers (`作者资料/通读/`)

| File | Core Content & Checkpoints |
|---|---|
| `世界体系汇总.yaml` | Separate "general world rules" from "atomic objects that can be independently owned, learned, or addressed". List locations, factions, skills, and equipment one by one with no artificial cap |
| `人物总名单与分期方案.yaml` | Per character group: birth year (if known), initial location, aliases (≥ 2 chars, no single-char aliases), pack/category suggestion, single vs. multi-variant, stage plan & switch-trigger events, and suggested `初始化方式` (`显式确认` or `出场自动`) |
| `全书年表与因果事件表.yaml` | Enforce 5 event-tree redlines + 4 mechanical split tests + minimized `核心参与者`. Drop backstory and zero-change filler. Mark location, world-event vs. personal consequence, profile switch, multi-branch fork, `确认策略`, `主类型`, and calendar precision |
| `if分岔与开局提案.yaml` | Key What-If divergence points and candidate opening plans |
| `待作者拍板清单.md` | Collect all unresolved naming, staging, bundle-exemption, and schema-value rulings |

## 4. Three Reduce Exit Audits

1. **Anachronism scan**: Check across volumes/chapters for leaked names, places, or plot points from unread sections (outside explicit scope-boundary allowlists).
2. **Coordinate verification**: Verify every coordinate in Tables 1–4, Table 6, and the 5 global ledgers resolves inside bounds with no wrong-chapter or wrong-line references.
3. **Glossary integrity check**: Confirm every batch's entries are merged into `活词表.yaml`, counts match the sum of batch deltas, and zero placeholder sentences remain.
