# Scene Fields & Redlines

Self-contained reference for **Event Scenes** (`ygg-scenes`), covering event and character-perspective fields, candidate vs. confirmed visibility isolation, branch override vs. perspective merge, state-field division, canonical quote rules, and writing redlines.

## 1. Field Definitions

### Event Prose Fields (`历史/事件/{eventID}/事件.txt`, 800-Char Budget)

- Top-level prose: `事件标题` (defaults to ID), `事件概要` (req), `影响范围`, `叙事条件` (condition text), `公开信息` (non-empty unique single-line list), `隐秘信息` (non-empty unique single-line list).
- Branch prose: `分支条件` (req, condition text), `分支结果` (req), and optional branch-specific four fields (`事件概要`, `影响范围`, `公开信息`, `隐秘信息`).
- **Neutral naming**: Use neutral in-world phrases for IDs and titles. Put status shifts (e.g., becoming a guard) inside `变化`. Never write confirmation states or citations inside static prose. Keep `事件串` `概述` spoiler-free.
- **No scope creep**: New unrelated plot beats become separate events.

### Character Perspective Fields (`历史/事件/{eventID}/角色/{groupID}.txt`, No Extra Keys)

| Field | Req | Format |
|---|---|---|
| `事件ID` | Yes | Matches event folder name |
| `角色组ID` | Yes | Matches filename (existing group) |
| `角色概要` | Yes | Single-line text |
| `角色定位` | Yes | Non-empty unique phrase list (no trailing punctuation) |
| `适用分支` | No | Non-empty unique branch ID list (omit = all branches) |
| `介入条件` | No | Single-line condition text |
| `角色知情` | No | Non-empty unique single-line list |
| `主观记忆` | No | Non-empty unique single-line list |
| `按分支` | No | Branch ID → map allowing 4 optional keys: `角色概要`, `角色定位`, `角色知情`, `主观记忆` (must be within `适用分支` if declared) |
| `事件触发语料` | No | List of `{触发情境 (req), 候选台词 (req, unique list), 表达目的 (opt), 情绪或语气 (opt), 触发限制 (opt list)}` |

## 2. Candidate vs. Confirmed Visibility Isolation (Anti-Spoiler)

| Object / Field | **Candidate Stage** (Not Yet Happened) | **Confirmed / Pending** (Happened) | Common Pitfall |
|---|---|---|---|
| Top-level `事件概要`/`影响范围`/`公开信息` | Shown | Shown (unless overridden by branch) | Keep outcomes in `分支结果` or branch overrides |
| Top-level `叙事条件`, eligible `分支ID`/`分支条件`/`分支结果` | Shown (passing-gate branches only) | `分支结果` only; conditions omitted | — |
| Event `隐秘信息` | **Hidden** | Shown (unless overridden) | Put trigger cues in `叙事条件`/`公开信息` |
| **Branch four override fields** (`事件概要`/`影响范围`/`公开信息`/`隐秘信息`) | **Hidden** | **Overrides top-level (no concat)** | Falls back to top-level when omitted |
| Perspective top-level `角色定位`/`介入条件`/`事件触发语料` | Shown (if present and `适用分支` overlaps) | `角色定位` only (overridden or top-level) | Keep outcomes in `按分支` or confirmed fields |
| Perspective top-level `角色概要`/`角色知情`/`主观记忆` | **Hidden** | Shown for taken branch if present | Put trigger cues in `介入条件`/`触发情境` |
| Perspective `按分支` `角色概要`/`角色定位` | **Hidden** | **Overrides** top-level | Write branch-actual situation only |
| Perspective `按分支` `角色知情`/`主观记忆` | **Hidden** | **Appends** to top-level | Keep shared facts at top level |

- **Key distinction**: **Event branch 4-field overrides** *replace* top-level fields (no concat). **Perspective `按分支`** is hidden during candidate stage; once confirmed, it *overrides* `角色概要`/`角色定位` and *appends* `角色知情`/`主观记忆`.

## 3. State-Field Division (Avoid Duplication & Budget Bloat)

| Fact Type | Target Field | Context & Dedupe Rule |
|---|---|---|
| Faction-linked office | Change `职位` | Injected every turn with present character state |
| Non-faction social role (e.g., "outsider") | Change `身份` | Injected every turn with present character state |
| Long-term fact altering future choices | Change `知识` | **Always in context (bypasses experience budget)** — long-term facts only; **never duplicate in `角色知情`** |
| Global story switch / branch flag | Change `剧情标记` | Injected every turn with world state |
| Participant's memory & feelings | Perspective `主观记忆` | Shown only when confirmed/pending and present |
| Event-local knowledge or misconception | Perspective `角色知情` | Same; knowing/believing ≠ world fact |

## 4. Canonical Dialogue Rules

- **Attribution & order**: Place canonical lines verbatim into the **actual speaker's** `候选台词` before author-written lines, and record `{事件ID, 角色组ID, 台词, 来源}` in `作者资料/出处/*.yaml` (never inline). Lines spoken *to* a character go into `角色知情`/`主观记忆`. Drop unlisted speakers.
- **Source first**: Do not write redundant paraphrases when a canonical quote fits. Quotes **cannot establish facts alone** — facts must exist in event prose or confirmed outcomes. Write new lines from the stage profile only when no source line exists.
- **Exemptions**: Verbatim quotes registered in `作者资料/出处/` keep source em-dashes (warn only, no error) and are exempt from `文本.写法` cliché warnings.
- **Default rules**: Unison lines go to every speaker with separate citations; unread letters go to the author (aloud letters go to the reader).
- Verify quotes against frozen source text using a disposable read-only script (`ygg` does not inspect source files automatically).

## 5. Writing Redlines

- **Five-slot condition check** (for `叙事条件`, `分支条件`, `介入条件`, `触发情境`, `触发限制`): record `对象`, `地点`, `时间`, `分支`, `触发情形` before and after editing (revert or escalate if scope drifted).
- **Boundary leaks** (never in static text): `关系、婚姻、家系、职位、资产、持有物、伤势、当前穿着、能力的取得与丧失、当前所在`.
- **Four-question filter**: Would the model err without it? Info or decoration? Better as a list? Self-contained without the source?
- **All 25 `文本.禁用词` errors**: `stat_data`, `变量`, `schema`, `索引`, `路由`, `ID`, `状态0`, `状态1`, `状态2`, `状态0/1/2`, `候选事件`, `额外模型`, `冲突队列`, `条目`, `注册`, `挂载`, `加载`, `目录`, `记录规则`, `目录规则`, `统一格式`, `登记规则`, `引用边界`, `记录边界`, `维护`.
- **All 9 `文本.写法` cliché warnings** (exempt on cited quotes): `似乎`, `几乎`, `仿佛`, `如同`, `宛如`, `嘴角微微上扬`, `眼中闪过一丝`, `心湖泛起涟漪`, `万念俱灰`.
- **Formatting**: No non-quote em-dashes (`文本.破折号`); no standalone wrapper tags (`目录.包裹标签`); single-line fields stay single-line; `短语列表` omits trailing punctuation.
- **Common commands**: `ygg check <worldbook-dir>`, `ygg format <worldbook-dir> --check`, `ygg tree <worldbook-dir> --stats-only`, and `ygg context <worldbook-dir> --plan <planID> --location <landmarkID> --present <groupID>...` (tune `yggdrasill.yaml`).
- References: [`docs/参考/事件.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/参考/事件.md), [`docs/写作规范.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/写作规范.md).
