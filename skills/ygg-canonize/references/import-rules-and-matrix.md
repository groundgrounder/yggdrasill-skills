# Import Rules & Compatibility Matrix

Self-contained reference for **Import Chat History** (`ygg-canonize`), covering the 4 import modes, two-layer custom-player group template, non-Yggdrasill `.jsonl` downgrade rules, denoise/conflict checklist, A/B/C old-save compatibility, creator sign-off template, and comparison with in-card continuation export.

- Specs: [`docs/写作规范.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/写作规范.md), [`docs/02-角色.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/02-角色.md), [`docs/03-事件.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/03-事件.md), [`docs/06-酒馆适配.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/06-酒馆适配.md).

## 1. Four Import Modes

| Mode | Use Case | Target Paths | Rules & Guardrails |
|---|---|---|---|
| **Mode 1 · Continuation snapshot** | Freeze a play session as a replayable starting point | `历史/开局方案/{planID}.yaml`<br>`卡面.yaml` (`按方案.{planID}`) | `历史选择` cites declared `开局选项.yaml` items ending ≤ opening start. `按方案.{planID}` overrides `开场白`, `开场命令`, `可选在场`, `必需角色组`, and default `玩家`; keep `开场白` pure prose (no `<命令>`) |
| **Mode 2 · Events & branches** | Promote highlight scenes or divergent turns into event nodes | `历史/事件/{eventID}/事件.txt`<br>`历史/事件/{eventID}/角色/{group}.txt`<br>`作者资料/出处/` (opt) | Enforce **4 mechanical split tests** and **minimized `核心参与者`** (world events usually `[]`). Prefer `条件确认` for personal encounters. On existing events, `按分支` overrides `角色概要`/`角色定位` and appends `角色知情`/`主观记忆` |
| **Mode 3 · Characters & stage profiles** | Admit custom player / original NPC or add new stage for existing character | New: `角色/{group}/角色组.yaml` + `角色/{group}/基本信息.txt` + `档案/{default}/角色印象.txt`<br>Stage: `档案/{newID}/{角色印象.txt, 基本信息.txt?}` | Use two-layer `基本信息.txt` by default; stage deltas omit unchanged fields. `初始能力` inherits along `前置档案`; `初始装备` explicit per stage. Non-default `生效条件` requires positive `事件确认` or `世界线` |
| **Mode 4 · World lore additions** | Admit new locations, gear, skills, factions, or declarations | `<lib>/**/{entryID}.txt`<br>(opt) `设定/*.yaml` | Follow library layout; omit runtime ownership/location state. Any `设定/` edit is Schema tier (run reverse-dependency probe per `ygg-edit`) |

## 2. Two-Layer Custom-Player Character Group Template

Single-variant groups omit `默认版本` and `适用版本`; verify alias uniqueness (≥ 2 chars, no single-char aliases):

```yaml
# 角色/{groupID}/角色组.yaml
显示名: <display name>
角色包: <declared pack>
分类: <declared category>
默认启用: false
初始化方式: 显式确认
初始所在: <declared locationID> # optional
档案:
  - 档案ID: 初始
    默认: true
    # declare 初始能力 / 初始装备 explicitly per play & schema
```

```yaml
# 角色/{groupID}/基本信息.txt (group-level baseline)
姓名: <name>
性别: <gender>
出生年: <valid date> # omit if uncertain; never write "N岁"
种族: <species>
出身: <plain origin sentence, no current office/relationships>
稳定体貌:
  特征:
    - <distinctive trait>
能力特征:
  特征: []
  技能补充: []
```

```yaml
# 角色/{groupID}/档案/初始/角色印象.txt
核心身份:
  - <core identity phrase>
行为准则:
  - <actionable rule>
价值优先:
  - <top priority>
表达规律:
  自称与称呼: <observable phrasing>
  口头特征: [] # each item <= 8 chars
通用反应:
  - 初次见面: <concrete action>
表现禁区:
  - 不<explicit guardrail>
```

> Adding a new stage to an existing group: append an item to `档案` (`默认: false`, `前置档案: <prevID>`, `生效条件: {事件确认: {事件ID: ..., 分支ID: ...}}`). Write only changed delta fields in stage `基本信息.txt` (use `[]` to clear optional lists; omit file if unchanged).

## 3. Non-Yggdrasill `.jsonl` Downgrade Rules

- **Default block**: `scripts/extract-chat.mjs` inspects `variables[swipe].世界树`, `variables.世界树`, `extra.世界树`, and `data.世界树`. When `isYggdrasillChat === false` and `--allow-plain` is omitted, it exits **`2`** with **`canonize.plain_blocked`**.
- **Confirm before downgrade**: Pause, explain the file lacks structured session state, and ask whether to proceed as plain-text extraction (`--allow-plain`).
- **Manual fill obligation**: Plain mode outputs `mode: "plain"` with denoised `turns[]`. Confirm calendar dates, worldline, character/location mappings, and event gates explicitly with the creator in the proposal.

## 4. Denoise & Conflict Checklist

### Denoise Funnel
1. **Automatic script stripping**: Removes `<think>`, `<thinking>`, `<thought>`, `<reasoning>`, `<comment>`, `<命令>`, `<style>`, and `<script>` blocks and collapses whitespace.
2. **Semantic filtering**: Drop small talk, redundant confirmations, pure ornament, and zero-consequence wandering; every promoted event must pass ≥ 1 of 3 admission checks (changes/profile switch, causal prerequisite, highlight).
3. **Text compliance**: Remove all 25 `FORBIDDEN_TERMS`, non-quote em-dashes (`—`/`―`), cliché warnings, and boundary leaks (`关系、婚姻、家系、职位、资产、持有物、伤势、当前穿着、能力的取得与丧失、当前所在`).

### Conflict Checks

| Category | Detection | Resolution |
|---|---|---|
| **ID collision** | `custom_player_conflict` / `dynamic_event_id_conflict` | Pick a more distinct ID or fold into a branch of the existing event |
| **Cross-group alias** | Scan `显示名` and `别名` in `角色/*/角色组.yaml` | Keep unique primary label; rename duplicate alias (≥ 2 chars) |
| **Timeline/causality** | `ygg check` sampling, `ygg if`, manual review | Adjust precision or split branch; never use `none` for ordering |
| **Missing references** | Referenced location/gear/skill/flag/var undeclared | Create via Mode 4 first, or keep ephemeral places in prose with `地点: []` |

## 5. Old-Save A/B/C Compatibility Matrix

| Tier | Trigger | Player Experience | Guidance |
|---|---|---|---|
| **A (auto-compatible)** | New plan, future events past opening, new entries, or pure prose edits; 0 replay diff | Seamless continue | Preferred for routine imports |
| **B (additive upgrade)** | New default keys only in `开局.角色组` or `世界.剧情标记`; snapshots identical | Prompts player to confirm & upgrade | Standard expectation when admitting new character groups |
| **C (breaking, read-only)** | Renamed IDs, deleted groups/flags, past events altering sealed history, edited branch changes | Locked read-only; requires new chat | **High-risk warning**: highlight in sign-off; consider a spin-off card or major release |

## 6. Creator Sign-Off Hard-Stop Template

Present this summary and wait for explicit approval before writing to `世界书/` or `卡面.yaml`:

```markdown
## Import Proposal (Awaiting Approval — Nothing Written Yet)

### 1. Planned Changes
- **Mode 1 · Continuation**: `历史/开局方案/<planID>.yaml`, `卡面.yaml` (`按方案.<planID>`) — <summary>
- **Mode 2 · Events/Branches**: `历史/事件/<eventID>/...` — <summary, policy, 核心参与者, 4-test result>
- **Mode 3 · Characters/Stages**: `角色/<groupID>/...` — <baseline or delta summary>
- **Mode 4 · Schema/Entries**: <paths> — <summary>

### 2. Conflict Resolutions
- [Conflict or "None"] → Planned fix: <rename / merge branch / add entry>

### 3. Old-Save Compatibility Preview
- Expected tier: **A / B / C**
- Impact: <exact trigger & guidance for existing saves>

Confirm to write, or specify items to revise or drop.
```

## 7. Comparison With In-Card Continuation Export

| Aspect | In-Card Continuation Export (Player) | Import Chat History (`ygg-canonize`, Creator) |
|---|---|---|
| Audience | Players generating a playable sequel card right in SillyTavern | Creators merging external `.jsonl` logs into source `世界书/` |
| Input | Current live Yggdrasill session | Any `.jsonl` (long logs, turn slices, approved plain logs) |
| Target | Exports a new card in memory; leaves original untouched | Edits local source `世界书/` and `卡面.yaml` after approval |
