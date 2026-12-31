# Writing Redlines

Shared quick reference for all 16 official Yggdrasill skills (9 Worldbuilding including optional Spatial Map, 1 Roleplay, 1 Writing, and 5 optional SillyTavern Integration skills). This page keeps only the highest-risk Worldbook writing redlines and exact validator term lists.

- Authoritative specification: [`docs/写作规范.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/写作规范.md) in the main repo.
- Interactive narration and independent state sync: [Roleplay](../ygg-play/SKILL.md). Long-form prose drafting and lore sync: [Writing](../ygg-novel/SKILL.md) (literary novel prose is exempt from Worldbook Layer-4 em-dash and cliché rules; those rules apply only when writing back into `世界书/`).

## Cross-Language Execution Rule

Always respond to and prompt the user in the user's conversation language (for example, `已保存 · 第 <floor> 轮` in Chinese sessions or `Saved · Turn <floor>` in English sessions). Write Worldbook prose, roleplay turns, and novel chapters in the target project's own creative language, while preserving exact on-disk engine paths, YAML/JSON keys, reserved words, and built-in preset identifiers verbatim in backticks.

## Boundary Leaks

Writing session state into static text is a boundary leak. The following concepts may only be written by event changes or scene updates, never in static text regardless of field name:

Relationships, marriage, lineage/family ties, official position (`职位`), assets, held items, injuries, current attire, gained or lost abilities, and current location.

`ygg check` does not detect semantic boundary leaks; review each file manually.

**`扮演准则/` container boundary**: `扮演准则/` (Roleplay Guidelines) is injected in full on every turn. Never put a named protagonist's or single character's profile there (every named protagonist belongs in `世界书/角色/{ProtagonistID}/`; the reserved word `玩家` denotes only the runtime anonymous custom-character slot), and never put the first-act opening scene there (opening scenes belong in the project-root `卡面.yaml` under `开场白` and in `历史/开局方案/`).

## Five-Slot Condition Check

Before editing any narrative condition (`叙事条件`), branch condition (`分支条件`), intervention condition (`介入条件`), trigger context (`触发情境`), or trigger limit (`触发限制`), write down all five scope slots. After editing, compare slot by slot; if scope changed, revert or split the change into a structural edit:

| Slot | Question |
|---|---|
| Target (`对象`) | Which characters does this apply to? |
| Location (`地点`) | At which locations does it hold? |
| Time (`时间`) | During which period does it hold? |
| Branch (`分支`) | Under which branches does it hold? |
| Trigger (`触发情形`) | What circumstance triggers it? |

Neither `check` nor `if` judges scope drift; verify this manually.

## Four-Question Prose Filter

Test every sentence with four questions: Would the model make a mistake if this sentence were deleted? Is it information or decoration? Can it be a list? Can it be understood without the source text? Keep only differentiating information that prevents errors.

## Canonical Dialogue Attribution

Copy canonical lines verbatim into the **actual speaker's** character-perspective `候选台词` (candidate lines), placed before author-written lines. Record citations in `作者资料/出处/`, never inline in Worldbook prose. Lines spoken *to* a character belong in that character's `角色知情` (knowledge) or `主观记忆` (subjective memory). Omit dialogue from unlisted speakers. Never put full quoted lines inside character profiles.

Default rules when unaddressed by the creator's decision log:

- **Unison speech**: Add the line to each speaking character's `候选台词` and log a separate citation per speaker.
- **Written letters**: Attribute to the letter's author unless a character reads it aloud, in which case attribute to the reader.

## Event-Tree Redlines

Layer-0 source reading, card-migration event extraction, and Layer-3 event-tree design must all enforce five event-tree redlines, the **4 mechanical split tests**, and **Core Participants (`核心参与者`) minimization**:

1. **Event Atomization**: Each event represents a single causal node that can independently happen or not happen. Do not bundle unrelated A and B events with conjunctions (`与/及/暨/并/兼/、/+///&`, or "and" / "as well as"), and do not stuff unrelated new plot beats into an existing event's branches. If both matter, split them into two events; if one is minor trivia, demote it into a profile or drop it. Run the **4 mechanical split tests** on every borderline node (failing any test requires splitting):
   - ① **Counterfactual independent outcome test** (反事实独立成败): Could A occur while B does not, or while B takes a different branch? If yes, split.
   - ② **Core-participant orthogonality test**: Would splitting reduce `核心参与者` on either event? If yes, split.
   - ③ **Cross-day / cross-location rule**: Two occurrences on different days or at different locations must be separate events; group multi-step arcs with an event arc (`事件串`).
   - ④ **Single-focus branch test**: If the summary or outcome reads "first X, then Y" or "also completes another task" and either can branch independently, split.
   Only an indivisible named interaction (such as a two-party sworn oath) is exempt.
2. **Admission Gate**: Fixed backstory prior to first appearance belongs in the default profile, not historical events. Every event must pass at least one of three checks: ① triggers state changes (`变化`) or a stage-profile switch; ② is a true causal prerequisite for downstream events/branches; ③ is a high-value moment the player may witness or alter. Drop pure daily filler.
3. **True Causality**: Express chronological order strictly through `触发时间` (trigger window), never fake `事件确认` links. Never use `none` to mean "before this event" (`none` is a permanent lifetime exclusion). World- or faction-level events must not treat a protagonist's personal errand as a hard prerequisite. `核心参与者` lists only character groups without whom the event cannot happen (disabling any one excludes the entire event). **World events (`世界事件`) normally keep `核心参与者: []`**; split personal consequences into separate events, and omit bystanders. Because active event-arc summaries stay in context every turn, **never spoil the ending in `事件串` `概述`**.
4. **Confirmation Policy (`确认策略`) Triad**: Never blindly mark every event `自动确认` (auto-confirm). Reserve `自动确认` for off-screen world events, political shifts, hidden plots, and historical anchors that occur even without the player. Use `条件确认` (conditional confirm) extensively for long works (filled during timeline sealing, but during roleplay confirmed only if actually played out, expiring naturally otherwise) covering personal duels, romance, mentorship, and skippable encounters. Use `仅作候选` (candidate-only) for optional side quests and hidden flavor events excluded from sealing.
5. **Primary Type (`主类型`) & Calendar Precision**: Classify `主类型` by actual impact tier (do not label personal growth or family matters as faction-level). When source text omits month/day, write year-only precision — never fabricate `01月01日`. If an earlier prerequisite in the same year is day-precise, set the later window's end to year-end or matching precision to avoid the year-start comparison trap.

## Exact Validator Term Lists

These exact lists stay synchronized with the Yggdrasill engine contract (checked against Chinese Worldbook text and YAML display fields):

- **`FORBIDDEN_TERMS` (25 banned terms → `文本.禁用词` error)**: `stat_data`, `变量`, `schema`, `索引`, `路由`, `ID`, `状态0`, `状态1`, `状态2`, `状态0/1/2`, `候选事件`, `额外模型`, `冲突队列`, `条目`, `注册`, `挂载`, `加载`, `目录`, `记录规则`, `目录规则`, `统一格式`, `登记规则`, `引用边界`, `记录边界`, `维护`.
- **`SYSTEM_TERMS` (11 system-perspective terms → `文本.系统视角` error on guide files and `按上下级` same-named instance `.txt` files)**: `模块`, `读取`, `登记`, `记录`, `资料`, `写入`, `本文件`, `运行状态`, `定义`, `依据`, `入口`.
- **`WRITING_TERMS` (9 cliché terms → `文本.写法` warning; verbatim canonical quotes with citations are exempt)**: `似乎`, `几乎`, `仿佛`, `如同`, `宛如`, `嘴角微微上扬`, `眼中闪过一丝`, `心湖泛起涟漪`, `万念俱灰`.
- **Em-dash ban**: Non-quote Worldbook prose must not contain U+2014 (`—`) or U+2015 (`―`) (triggers `文本.破折号` error; verbatim cited quotes warn only).
- **No standalone wrapper tags**: Source files must not contain standalone `<...>` wrapper tags on their own line (triggers `目录.包裹标签`); context routing adds wrapper tags automatically during rendering.
