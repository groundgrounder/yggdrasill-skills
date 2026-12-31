# Profile Fields & Redlines

Self-contained reference for **Character Profiles** (`ygg-profile`), covering every field in `basic-info.txt` and `persona.txt`, two-layer inheritance, shared vs. mirrored profile rules, crowded-scene degradation, and validator term lists.

## 1. Basic Info (`basic-info.txt`, 500-Char Budget)

Never write `profile_id` or numeric/Chinese ages (**`档案.年龄` flags both `18岁` and `二十岁`**). Layer 5 may only append optional fields via `settings/text-rules.yaml` `extra_profile_fields.basic_info`. Omit empty optional fields.

- **Prefer two-layer layout for multi-stage characters**: Put shared baseline in `characters/{group}/basic-info.txt` and keep stage files `characters/{group}/profiles/{profileID}/basic-info.txt` delta-only (omit the file if unchanged). Without a group-root file, legacy single-layer mode requires a complete `basic-info.txt` per stage. Every stage always keeps its own `persona.txt`.
- **Delta merge**: Scalars overwrite; nested maps merge recursively; normal lists replace. Optional lists set to `[]` delete the key from the merged view. Required `abilities.traits: []` keeps an empty list. `abilities.skill_notes: []` clears baseline and keeps the key; otherwise items merge by `skill_id` in place and append new ones.
- **Validation target**: Required fields and the 500-char `文本.长度` budget apply to the **merged view** per stage. Multi-stage single-layer groups emit `档案.可上提基本信息`; redundant fields in a two-layer delta emit `档案.重复基线字段`.

| Field | Legacy Alias | Req | Rules & Precision Guidelines |
|---|---|---|---|
| `name` | `姓名` | Yes | Single-line text; write only the name or alias used in this stage. True names and alternate titles belong in `group.yaml` `aliases` or stage switches — no parenthetical notes |
| `titles` | `称号` | No | Phrase list (no trailing punctuation); stage-current titles only. **Omit if none; use `[]` to clear baseline (never write "none")** |
| `gender` | `性别` | Yes | Single-line text |
| `birth_year` | `出生年` | No | Calendar format; omit if uncertain — never guess |
| `species` | `种族` | Yes | Single-line text; write only the in-world species/race name with no parenthetical notes stacking mimicry, disguise states, or rule explanations (steady appearance goes in `appearance`) |
| `origin` | `出身` | Yes | Single-line text; one plain sentence giving in-world origin or starting background (if unknown, write "Origin unknown." / `来历未明。`). Identity shifts and life events belong in events. Never stuff current relationships, current location, or out-of-character prohibitions in parentheses (guardrails belong in `persona.txt` `taboos`) |
| `appearance` | `稳定体貌` | Yes | Subfields (at least 1): `hair` (`发色发型`), `eyes` (`瞳色`), `build` (`体型`), `features` (`特征`, phrase list). Write distinctive markers only, no generic praise words |
| `attire` | `穿着习惯` | No | Text list: occasion-based dress preferences and why — **habits, not current worn attire or held items**; note "when carrying X…" if mentioning signature gear |
| `abilities` | `能力特征` | Yes | Subfields (both required): `traits` (`特征`, text list, may be `[]`), `skill_notes` (`技能补充`, list, may be `[]`; each has `skill_id` plus individual manifestation and/or limits). Personal traits & limits only — **omit current ranks, learned skill lists, overall power, and public skill prose** (`skill_notes` displays only when the skill is actually usable) |

## 2. Character Voice & Persona (`persona.txt`, 600-Char Budget)

**Hard redline: keep full quoted lines inside event character perspectives.** Profiles inject every turn, so full lines inside profiles cause robotic repetition. Put verbatim quotes in `trigger_dialogue.lines`.

| Field | Legacy Alias | Req | Rules & Precision Guidelines | Suggested Count |
|---|---|---|---|---|
| `core_identity` | `核心身份` | Yes | Phrase list (no trailing punctuation); stable "modifier + role" identity, no temporary situations | 1–3 |
| `principles` | `行为准则` | Yes | Text list; actionable decision order rather than vague labels ("kind", "calm") | 2–4 |
| `values` | `价值优先` | Yes | Phrase list ordered highest to lowest (earlier wins conflicts) | 2–4 |
| `speech` | `表达规律` | Yes | Subfields (≥ 1): `self_and_address`, `sentence_style`, `tone_shifts` (situation list, **how they speak**), `situational_variance` (situation list), `inner_vs_outer` (text list), `verbal_tics` (phrase list, **max 8 chars non-Latin, max 24 chars if containing Latin letters**). Use observable phrasing; log missing source clues in `author/` | — |
| `general_reactions` | `通用反应` | Yes | Situation list (`situation: action`), **what they do** (distinct from `tone_shifts`). One-off event reactions belong in event perspectives | 2–5 |
| `relationship_behavior` | `关系表现` | No | Situation list keyed by Layer-2 relationship stage & context (no numeric scores). **Keys describe conditions only, not current facts**. Group rules per target; **avoid frequency hedges** ("occasionally"/"sometimes"). For intimacy, specify initiative, tone, and pacing with adult consensual framing | 1–5 |
| `taboos` | `表现禁区` | Yes | `ban_list` (every item starts with Chinese `不` or an English negative prefix: `never`, `do not`, `don't`, `must not`, `cannot`, `can't`, `will not`, `won't`, `should not`, `no`, `not`, `avoid`, `refrain`); target concrete OOC failure modes. Global rules belong in `roleplay-rules/` | 1–4 |

## 3. Stage Switching & Maintenance Discipline

- **When to split stages**: Only on major shifts in **core identity, conduct rules, value priorities, or stable appearance** (exile, marriage, revealed identity). Routine rank/gear growth lives in event changes. Typically **1–4 stages** per variant.
- **Initial values**: Declared in `group.yaml`. `initial_abilities` inherits/overrides along `parent_profile` (rank maps merge, single ranks overwrite, sets replace allowing `[]`). `initial_equipment` is explicit per stage.
- **Shared vs. mirrored profiles**:
  - **Shared profile** (`variants` lists multiple variants): edits affect every listed variant; split into a mirrored profile before diverging one variant.
  - **Mirrored profiles** (separate folders for same stage across variants): diff field-by-field when editing — sync shared parts, preserve intentional variant differences.
- **Crowded-scene degradation**: Beyond `present_characters.full_count` (default 6) or char budget (default 12000), routing degrades in order "player > recently mentioned > code point":
  - **Compact**: Keeps only `name`/`titles`/`gender`/`species` and `core_identity`/`taboos`.
  - **Minimal**: Identity, age, and session state only (no profile prose).
  - Keep `core_identity` and `taboos` razor-sharp as your anti-OOC anchor.

## 4. Writing Redlines

- **Boundary leaks** (manual review required; never in static text): relationships, marriage, lineage, official position (`position`), assets, held items, injuries, current attire, gained/lost abilities, current location.
- **Four-question filter**: Would the model err without it? Info or decoration? Better as a list? Self-contained without the source?
- **All 25 `文本.禁用词` errors**: `stat_data`, `变量`, `schema`, `索引`, `路由`, `ID`, `状态0`, `状态1`, `状态2`, `状态0/1/2`, `候选事件`, `额外模型`, `冲突队列`, `条目`, `注册`, `挂载`, `加载`, `目录`, `记录规则`, `目录规则`, `统一格式`, `登记规则`, `引用边界`, `记录边界`, `维护`.
- **All 9 `文本.写法` cliché warnings**: `似乎`, `几乎`, `仿佛`, `如同`, `宛如`, `嘴角微微上扬`, `眼中闪过一丝`, `心湖泛起涟漪`, `万念俱灰`.
- **Formatting**: No U+2014/U+2015 em-dashes (`文本.破折号`); no standalone wrapper tags (`目录.包裹标签`); single-line fields stay single-line; `phrase_list` omits trailing punctuation; `ban_list` starts with `不` or an English negative prefix; `verbal_tics` ≤ 8 chars non-Latin / ≤ 24 chars Latin.
- **Checks**: `ygg check <worldbook-dir> [--json]`, `ygg format <worldbook-dir> --check` (re-run `check` after `--write`).
- References: [`docs/参考/角色.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/参考/角色.md), [`docs/写作规范.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/写作规范.md).
