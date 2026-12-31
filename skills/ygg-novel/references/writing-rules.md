# Writing & Adaptation Rules

Drafting, continuation, polishing, and roleplay-adaptation rules for `ygg-novel`, plus the exact boundary between literary prose and Worldbook Layer-4 redlines.

## 1. POV & Spoiler Discipline

1. **Fetch the anchor first**: Run `ygg novel context [project] <chapter-rel-path> --json` and treat `anchor` and `visibleFacts` as the hard factual boundary.
2. **Cap time at the anchor**: Write only facts and dates up to `anchor`. Tag flashbacks explicitly with `叙事顺序: 倒叙` or `插叙` and calibrate chapter `时间`.
3. **Limited-POV isolation**: When `视角` is set, narrate only what that character perceives, knows, and reasonably infers — omit other characters' private thoughts and unrevealed secrets. Omniscient chapters still respect the time anchor.
4. **Branch fidelity**: Chapters in `小说/番外/<branchID>/` strictly follow `支线.yaml` (`简介`, `历史选择`) and `context` `whatIfDiff`, excluding events marked `未发生` or belonging to rival worldlines.

## 2. Chapter Continuity

1. **Four continuity anchors**: Read `continuity` (`previousSummary`, `outline`, `authorNotes`, `chapterTail`) before drafting so mood, blocking, time, and hooks connect smoothly.
2. **Keep author beat comments**: Preserve `<!-- ... -->` comments and follow their intent (automatically stripped on word count and export).
3. **Pure prose**: Keep chapters free of `<命令>`, `<世界状态>`, `<think>`, JSON blocks, and out-of-character notes.
4. **Guidelines & style inheritance**: `ygg novel context` and `ygg novel adapt` automatically read `<project>/规范/` via **`支线.yaml` → `书目.yaml` → `规范/配置.yaml`**, injecting active `文本规范`, `文风预设` (6 read-only built-ins: `冷峻简练`, `轻对话感`, `电影感慢节奏`, `古风古典`, `克制悬疑`, `轻松群像`, or custom `规范/文风/*.md`), and free-form `默认文风` notes.

## 3. Adapting Roleplay Into Chapters (`ygg novel adapt`)

1. **Preserve established facts**: Keep every player choice, line of action, turning point, and spatial/time transition from the selected turn range.
2. **Strip interactive artifacts**: Remove turn counters, numbered choice menus, system hints, save receipts, and second-person prompt phrasing.
3. **Unify POV & style**: Apply chapter `视角` (or close third-person) and the inherited `文本规范`, `文风预设`, and `默认文风`; smooth transitions with gestures, blocking, and setting detail.
4. **Keep provenance**: Preserve Frontmatter `来源存档: {存档ID: <saveId>, 楼层: [start, end]}`. Run Sync to Worldbook afterward if new lore should enter `世界书/`.

## 4. Co-Creating `规范/*.md` Presets

1. Run `ygg norms list [project] [--category <文本规范|文风>]` and `ygg norms show [project] <category> <name> --raw` (built-in `内置默认` and 6 style presets are read-only).
2. Refine wording with the author, then run `ygg norms save [project] <category> <name> --file <file> [--force]` into `<project>/规范/{文本规范,文风}/<name>.md` (`旁白` is for Roleplay).
3. Confirm binding scope: project-wide default (`ygg norms use`) or book/branch override (`ygg novel config [--branch]`). Desktop built-in agents edit `规范/` directly alongside book/branch settings.

## 5. Boundary vs. Worldbook Layer-4 Redlines

| Target | Active Rule Set | Em-Dash & Cliché Rules |
|---|---|---|
| **Manuscript prose (default, no `文本规范` preset)** | Literary craft per POV, continuity, and style rules above | **Exempt by default** from Worldbook Layer-4 em-dash (`——`), cliché-list, and short-phrase/list rules |
| **Manuscript prose (explicit `文本规范` preset active)** | Active preset (`内置默认` or custom `规范/文本规范/*.md`) | Follow the active preset clauses (can be toggled back to `关闭` or replaced anytime) |
| **Worldbook sync write-back** (`<project>/世界书/`) | Worldbook Layer 4 (checked by `sync-apply` & `checkWorldbookCore`) | Always obey Layer-4 redlines: avoid `FORBIDDEN_TERMS`, `WRITING_TERMS`, and doubled em-dashes (`——`); keep objective in-world voice |
