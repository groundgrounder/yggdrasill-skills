# Writing & Adaptation Rules

Drafting, continuation, polishing, and roleplay-adaptation rules for `ygg-novel`, plus the exact boundary between literary prose and Worldbook Layer-4 redlines.

## 1. POV & Spoiler Discipline

1. **Fetch the anchor first**: Run `ygg novel context [project] <chapter-rel-path> --json` and treat `anchor` and `visibleFacts` as the hard factual boundary.
2. **Cap time at the anchor**: Write only facts and dates up to `anchor`. Tag flashbacks explicitly with `narrative_order: flashback` or `intercut` and calibrate chapter `time`.
3. **Limited-POV isolation**: When `pov` is set, narrate only what that character perceives, knows, and reasonably infers — omit other characters' private thoughts and unrevealed secrets. Omniscient chapters still respect the time anchor.
4. **Branch fidelity**: Chapters in `novel/branches/<branchID>/` strictly follow `branch.yaml` (`synopsis`, `history_choices`) and `context` `whatIfDiff`, excluding events marked `not_occurred` or belonging to rival worldlines.

## 2. Chapter Continuity

1. **Four continuity anchors**: Read `continuity` (`previousSummary`, `outline`, `authorNotes`, `chapterTail`) before drafting so mood, blocking, time, and hooks connect smoothly.
2. **Keep author beat comments**: Preserve `<!-- ... -->` comments and follow their intent (automatically stripped on word count and export).
3. **Pure prose**: Keep chapters free of `<命令>`, `<世界状态>`, `<think>`, JSON blocks, and out-of-character notes.
4. **Guidelines & style inheritance**: `ygg novel context` and `ygg novel adapt` automatically read `<project>/guidelines/` via **`branch.yaml` → `book.yaml` → `guidelines/config.yaml`** (legacy `支线.yaml` → `书目.yaml` → `规范/配置.yaml`), injecting active `writing_rules`, `style` (6 read-only built-ins: `冷峻简练`, `轻对话感`, `电影感慢节奏`, `古风古典`, `克制悬疑`, `轻松群像`, or custom `guidelines/styles/*.md`), and free-form `default_style` notes.

## 3. Adapting Roleplay Into Chapters (`ygg novel adapt`)

1. **Preserve established facts**: Keep every player choice, line of action, turning point, and spatial/time transition from the selected turn range.
2. **Strip interactive artifacts**: Remove turn counters, numbered choice menus, system hints, save receipts, and second-person prompt phrasing.
3. **Unify POV & style**: Apply chapter `pov` (or close third-person) and the inherited `writing_rules`, `style`, and `default_style`; smooth transitions with gestures, blocking, and setting detail.
4. **Keep provenance**: Preserve Frontmatter `source_save: {save_id: <saveId>, turns: [start, end]}`. Run Sync to Worldbook afterward if new lore should enter `worldbook/`.

## 4. Co-Creating `guidelines/*.md` Presets

1. Run `ygg norms list [project] [--category <rules|styles>]` and `ygg norms show [project] <category> <name> --raw` (built-in `builtin` and 6 style presets are read-only).
2. Refine wording with the author, then run `ygg norms save [project] <category> <name> --file <file> [--force]` into `<project>/guidelines/{rules,styles}/<name>.md` (`narrators` is for Roleplay).
3. Confirm binding scope: project-wide default (`ygg norms use`) or book/branch override (`ygg novel config [--branch]`). Desktop built-in agents edit `guidelines/` directly alongside book/branch settings.

## 5. Boundary vs. Worldbook Layer-4 Redlines

| Target | Active Rule Set | Em-Dash & Cliché Rules |
|---|---|---|
| **Manuscript prose (default, no `writing_rules` preset)** | Literary craft per POV, continuity, and style rules above | **Exempt by default** from Worldbook Layer-4 em-dash (`——`), cliché-list, and short-phrase/list rules |
| **Manuscript prose (explicit `writing_rules` preset active)** | Active preset (`builtin` or custom `guidelines/rules/*.md`) | Follow the active preset clauses (can be toggled back to `off` or replaced anytime) |
| **Worldbook sync write-back** (`<project>/worldbook/`) | Worldbook Layer 4 (checked by `sync-apply` & `checkWorldbookCore`) | Always obey Layer-4 redlines: avoid `FORBIDDEN_TERMS`, `WRITING_TERMS`, and doubled em-dashes (`——`); keep objective in-world voice |
