# Scene Fields & Redlines

Self-contained reference for **Event Scenes** (`ygg-scenes`), covering event and character-perspective fields, candidate vs. confirmed visibility isolation, branch override vs. perspective merge, state-field division, canonical quote rules, and writing redlines.

## 1. Field Definitions

### Event Prose Fields (`history/events/{eventID}/event.txt`, 800-Char Budget)

- Top-level prose: `title` (defaults to ID), `summary` (req), `scope`, `narrative_conditions` (condition text), `public_info` (non-empty unique single-line list), `secret_info` (non-empty unique single-line list).
- Branch prose: `branch_conditions` (req, condition text), `branch_outcomes` (req), and optional branch-specific four fields (`summary`, `scope`, `public_info`, `secret_info`).
- **Neutral naming**: Use neutral in-world phrases for IDs and titles. Put status shifts (e.g., becoming a guard) inside `changes`. Never write confirmation states or citations inside static prose. Keep `history/arcs/` `summary` spoiler-free.
- **No scope creep**: New unrelated plot beats become separate events.

### Character Perspective Fields (`history/events/{eventID}/characters/{groupID}.txt`, No Extra Keys)

| Field | Legacy Alias | Req | Format |
|---|---|---|---|
| `event_id` | `事件ID` | Yes | Matches event folder name |
| `character_group_id` | `角色组ID` | Yes | Matches filename (existing group) |
| `character_summary` | `角色概要` | Yes | Single-line text |
| `character_role` | `角色定位` | Yes | Non-empty unique phrase list (no trailing punctuation) |
| `applies_to_branches` | `适用分支` | No | Non-empty unique branch ID list (omit = all branches) |
| `entry_conditions` | `介入条件` | No | Single-line condition text |
| `knowledge` | `角色知情` | No | Non-empty unique single-line list |
| `subjective_memory` | `主观记忆` | No | Non-empty unique single-line list |
| `by_branch` | `按分支` | No | Branch ID → map allowing 4 optional keys: `character_summary`, `character_role`, `knowledge`, `subjective_memory` (must be within `applies_to_branches` if declared) |
| `trigger_dialogue` | `事件触发语料` | No | List of `{situation (req), lines (req, unique list), purpose (opt), emotion (opt), restrictions (opt list)}` |

## 2. Candidate vs. Confirmed Visibility Isolation (Anti-Spoiler)

| Object / Field | **Candidate Stage** (Not Yet Happened) | **Confirmed / Pending** (Happened) | Common Pitfall |
|---|---|---|---|
| Top-level `summary`/`scope`/`public_info` | Shown | Shown (unless overridden by branch) | Keep outcomes in `branch_outcomes` or branch overrides |
| Top-level `narrative_conditions`, eligible `branch_id`/`branch_conditions`/`branch_outcomes` | Shown (passing-gate branches only) | `branch_outcomes` only; conditions omitted | — |
| Event `secret_info` | **Hidden** | Shown (unless overridden) | Put trigger cues in `narrative_conditions`/`public_info` |
| **Branch four override fields** (`summary`/`scope`/`public_info`/`secret_info`) | **Hidden** | **Overrides top-level (no concat)** | Falls back to top-level when omitted |
| Perspective top-level `character_role`/`entry_conditions`/`trigger_dialogue` | Shown (if present and `applies_to_branches` overlaps) | `character_role` only (overridden or top-level) | Keep outcomes in `by_branch` or confirmed fields |
| Perspective top-level `character_summary`/`knowledge`/`subjective_memory` | **Hidden** | Shown for taken branch if present | Put trigger cues in `entry_conditions`/`situation` |
| Perspective `by_branch` `character_summary`/`character_role` | **Hidden** | **Overrides** top-level | Write branch-actual situation only |
| Perspective `by_branch` `knowledge`/`subjective_memory` | **Hidden** | **Appends** to top-level | Keep shared facts at top level |

- **Key distinction**: **Event branch 4-field overrides** *replace* top-level fields (no concat). **Perspective `by_branch`** is hidden during candidate stage; once confirmed, it *overrides* `character_summary`/`character_role` and *appends* `knowledge`/`subjective_memory`.

## 3. State-Field Division (Avoid Duplication & Budget Bloat)

| Fact Type | Target Field | Context & Dedupe Rule |
|---|---|---|
| Faction-linked office | Change `position` (`职位`) | Injected every turn with present character state |
| Non-faction social role (e.g., "outsider") | Change `identity` (`身份`) | Injected every turn with present character state |
| Long-term fact altering future choices | Change `knowledge` (`知识`) | **Always in context (bypasses experience budget)** — long-term facts only; **never duplicate in perspective `knowledge`** |
| Global story switch / branch flag | Change `plot_flags` (`剧情标记`) | Injected every turn with world state |
| Participant's memory & feelings | Perspective `subjective_memory` | Shown only when confirmed/pending and present |
| Event-local knowledge or misconception | Perspective `knowledge` | Same; knowing/believing ≠ world fact |

## 4. Canonical Dialogue Rules

- **Attribution & order**: Place canonical lines verbatim into the **actual speaker's** `lines` before author-written lines, and record `{event_id, character_group_id, line, source}` in `author/sources/*.yaml` (never inline). Lines spoken *to* a character go into `knowledge`/`subjective_memory`. Drop unlisted speakers.
- **Source first**: Do not write redundant paraphrases when a canonical quote fits. Quotes **cannot establish facts alone** — facts must exist in event prose or confirmed outcomes. Write new lines from the stage profile only when no source line exists.
- **Exemptions**: Verbatim quotes registered in `author/sources/` keep source em-dashes (warn only, no error) and are exempt from `文本.写法` cliché warnings.
- **Default rules**: Unison lines go to every speaker with separate citations; unread letters go to the author (aloud letters go to the reader).
- Verify quotes against frozen source text using a disposable read-only script (`ygg` does not inspect source files automatically).

## 5. Writing Redlines

- **Five-slot condition check** (for `narrative_conditions`, `branch_conditions`, `entry_conditions`, `situation`, `restrictions`): record Target, Location, Time, Branch, and Trigger before and after editing (revert or escalate if scope drifted).
- **Boundary leaks** (never in static text): relationships, marriage, lineage, official position (`position`), assets, held items, injuries, current attire, gained/lost abilities, current location.
- **Four-question filter**: Would the model err without it? Info or decoration? Better as a list? Self-contained without the source?
- **All 25 `文本.禁用词` errors**: `stat_data`, `变量`, `schema`, `索引`, `路由`, `ID`, `状态0`, `状态1`, `状态2`, `状态0/1/2`, `候选事件`, `额外模型`, `冲突队列`, `条目`, `注册`, `挂载`, `加载`, `目录`, `记录规则`, `目录规则`, `统一格式`, `登记规则`, `引用边界`, `记录边界`, `维护`.
- **All 9 `文本.写法` cliché warnings** (exempt on cited quotes): `似乎`, `几乎`, `仿佛`, `如同`, `宛如`, `嘴角微微上扬`, `眼中闪过一丝`, `心湖泛起涟漪`, `万念俱灰`.
- **Formatting**: No non-quote em-dashes (`文本.破折号`); no standalone wrapper tags (`目录.包裹标签`); single-line fields stay single-line; `phrase_list` omits trailing punctuation.
- **Common commands**: `ygg check <worldbook-dir>`, `ygg format <worldbook-dir> --check`, `ygg tree <worldbook-dir> --stats-only`, and `ygg context <worldbook-dir> --plan <planID> --location <landmarkID> --present <groupID>...` (tune `yggdrasill.yaml`).
- References: [`docs/参考/事件.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/参考/事件.md), [`docs/写作规范.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/写作规范.md).
