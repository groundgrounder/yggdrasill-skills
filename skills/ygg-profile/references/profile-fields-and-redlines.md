# Profile Fields & Redlines

Self-contained reference for **Character Profiles** (`ygg-profile`), covering every field in `基本信息.txt` and `角色印象.txt`, two-layer inheritance, shared vs. mirrored profile rules, crowded-scene degradation, and validator term lists.

## 1. Basic Info (`基本信息.txt`, 500-Char Budget)

Never write `档案ID` or numeric/Chinese ages (**`档案.年龄` flags both `18岁` and `二十岁`**). Layer 5 may only append optional fields via `设定/文本规范.yaml` `档案追加字段`. Omit empty optional fields.

- **Prefer two-layer layout for multi-stage characters**: Put shared baseline in `角色/{group}/基本信息.txt` and keep stage files `角色/{group}/档案/{profileID}/基本信息.txt` delta-only (omit the file if unchanged). Without a group-root file, legacy single-layer mode requires a complete `基本信息.txt` per stage. Every stage always keeps its own `角色印象.txt`.
- **Delta merge**: Scalars overwrite; nested maps merge recursively; normal lists replace. Optional lists set to `[]` delete the key from the merged view. Required `能力特征.特征: []` keeps an empty list. `能力特征.技能补充: []` clears baseline and keeps the key; otherwise items merge by `技能ID` in place and append new ones.
- **Validation target**: Required fields and the 500-char `文本.长度` budget apply to the **merged view** per stage. Multi-stage single-layer groups emit `档案.可上提基本信息`; redundant fields in a two-layer delta emit `档案.重复基线字段`.

| Field | Req | Rules & Precision Guidelines |
|---|---|---|
| `姓名` | Yes | Single-line text; write only the name or alias used in this stage. True names and alternate titles belong in `角色组.yaml` `别名` or stage switches — no parenthetical notes |
| `称号` | No | Phrase list (no trailing punctuation); stage-current titles only. **Omit if none; use `[]` to clear baseline (never write "none")** |
| `性别` | Yes | Single-line text |
| `出生年` | No | Calendar format; omit if uncertain — never guess |
| `种族` | Yes | Single-line text; write only the in-world species/race name with no parenthetical notes stacking mimicry, disguise states, or rule explanations (steady appearance goes in `稳定体貌`) |
| `出身` | Yes | Single-line text; one plain sentence giving in-world origin or starting background (if unknown, write `来历未明。` / "Origin unknown."). Identity shifts and life events belong in events. Never stuff current relationships, current location, or out-of-character prohibitions in parentheses (guardrails belong in `角色印象.txt` `表现禁区`) |
| `稳定体貌` | Yes | Subfields (at least 1): `发色发型`(text), `瞳色`(text), `体型`(text), `特征`(phrase list). Write distinctive markers only, no generic praise words |
| `穿着习惯` | No | Text list: occasion-based dress preferences and why — **habits, not current worn attire or held items**; note "when carrying X…" if mentioning signature gear |
| `能力特征` | Yes | Subfields (both required): `特征`(text list, may be `[]`), `技能补充`(list, may be `[]`; each has `技能ID` plus `个体表现` and/or `个体限制`). Personal traits & limits only — **omit current ranks, learned skill lists, overall power, and public skill prose** (`技能补充` displays only when the skill is actually usable) |

## 2. Character Voice & Persona (`角色印象.txt`, 600-Char Budget)

**Hard redline: keep full quoted lines inside event character perspectives.** Profiles inject every turn, so full lines inside profiles cause robotic repetition. Put verbatim quotes in `事件触发语料.候选台词`.

| Field | Req | Rules & Precision Guidelines | Suggested Count |
|---|---|---|---|
| `核心身份` | Yes | Phrase list (no trailing punctuation); stable "modifier + role" identity, no temporary situations | 1–3 |
| `行为准则` | Yes | Text list; actionable decision order rather than vague labels ("kind", "calm") | 2–4 |
| `价值优先` | Yes | Phrase list ordered highest to lowest (earlier wins conflicts) | 2–4 |
| `表达规律` | Yes | Subfields (≥ 1): `自称与称呼`(text), `句式`(text list), `语气变化`(situation list, **how they speak**), `场合差异`(situation list), `内外差`(text list), `口头特征`(phrase list, **> 8 chars triggers `档案.形态` error**). Use observable phrasing; log missing source clues in `作者资料/` | — |
| `通用反应` | Yes | Situation list (`situation: action`), **what they do** (distinct from `语气变化`). One-off event reactions belong in event perspectives | 2–5 |
| `关系表现` | No | Situation list keyed by Layer-2 relationship stage & context (no numeric scores). **Keys describe conditions only, not current facts**. Group rules per target; **avoid frequency hedges** ("occasionally"/"sometimes"). For intimacy, specify initiative, tone, and pacing with adult consensual framing | 1–5 |
| `表现禁区` | Yes | Ban list (every item **starts with `不`**); target concrete OOC failure modes. Global rules belong in `扮演准则/` | 1–4 |

## 3. Stage Switching & Maintenance Discipline

- **When to split stages**: Only on major shifts in **core identity, conduct rules, value priorities, or stable appearance** (exile, marriage, revealed identity). Routine rank/gear growth lives in event changes. Typically **1–4 stages** per variant.
- **Initial values**: Declared in `角色组.yaml`. `初始能力` inherits/overrides along `前置档案` (rank maps merge, single ranks overwrite, sets replace allowing `[]`). `初始装备` is explicit per stage.
- **Shared vs. mirrored profiles**:
  - **Shared profile** (`适用版本` lists multiple variants): edits affect every listed variant; split into a mirrored profile before diverging one variant.
  - **Mirrored profiles** (separate folders for same stage across variants): diff field-by-field when editing — sync shared parts, preserve intentional variant differences.
- **Crowded-scene degradation**: Beyond `在场角色.完整人数` (default 6) or char budget (default 12000), routing degrades in order "player > recently mentioned > code point":
  - **`精简` (compact)**: Keeps only `姓名`/`称号`/`性别`/`种族` and `核心身份`/`表现禁区`.
  - **`最小` (minimal)**: Identity, age, and session state only (no profile prose).
  - Keep `核心身份` and `表现禁区` razor-sharp as your anti-OOC anchor.

## 4. Writing Redlines

- **Boundary leaks** (manual review required; never in static text): `关系、婚姻、家系、职位、资产、持有物、伤势、当前穿着、能力的取得与丧失、当前所在`.
- **Four-question filter**: Would the model err without it? Info or decoration? Better as a list? Self-contained without the source?
- **All 25 `文本.禁用词` errors**: `stat_data`, `变量`, `schema`, `索引`, `路由`, `ID`, `状态0`, `状态1`, `状态2`, `状态0/1/2`, `候选事件`, `额外模型`, `冲突队列`, `条目`, `注册`, `挂载`, `加载`, `目录`, `记录规则`, `目录规则`, `统一格式`, `登记规则`, `引用边界`, `记录边界`, `维护`.
- **All 9 `文本.写法` cliché warnings**: `似乎`, `几乎`, `仿佛`, `如同`, `宛如`, `嘴角微微上扬`, `眼中闪过一丝`, `心湖泛起涟漪`, `万念俱灰`.
- **Formatting**: No U+2014/U+2015 em-dashes (`文本.破折号`); no standalone wrapper tags (`目录.包裹标签`); single-line fields stay single-line; `短语列表` omits trailing punctuation; `禁区列表` starts with `不`; `口头特征` ≤ 8 chars.
- **Checks**: `ygg check <worldbook-dir> [--json]`, `ygg format <worldbook-dir> --check` (re-run `check` after `--write`).
- References: [`docs/参考/角色.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/参考/角色.md), [`docs/写作规范.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/写作规范.md).
