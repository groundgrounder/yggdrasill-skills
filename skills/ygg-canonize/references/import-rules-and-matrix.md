# Import Rules & Compatibility Matrix

Self-contained reference for **Import Chat History** (`ygg-canonize`), covering the 4 import modes, two-layer custom-player group template, non-Yggdrasill `.jsonl` downgrade rules, denoise/conflict checklist, A/B/C old-save compatibility, creator sign-off template, and comparison with in-card continuation export. Legacy Chinese projects (`世界书/`, `角色/`, `历史/`, `设定/`, `卡面.yaml`) stay 100% compatible; never mix English and Chinese directories or keys in one project.

- Specs: [`docs/写作规范.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/写作规范.md), [`docs/02-角色.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/02-角色.md), [`docs/03-事件.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/03-事件.md), [`docs/06-酒馆适配.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/06-酒馆适配.md).

## 1. Four Import Modes

| Mode | Use Case | Target Paths | Rules & Guardrails |
|---|---|---|---|
| **Mode 1 · Continuation snapshot** | Freeze a play session as a replayable starting point | `history/opening-plans/{planID}.yaml`<br>`card.yaml` (`plan_openings.{planID}`) | `history_choices` cites declared `opening-options.yaml` items ending ≤ opening start. `plan_openings.{planID}` overrides `greeting`, `opening_commands`, `optional_present`, `required_groups`, and default `player`; keep `greeting` pure prose (no `<命令>`) |
| **Mode 2 · Events & branches** | Promote highlight scenes or divergent turns into event nodes | `history/events/{eventID}/event.txt`<br>`history/events/{eventID}/characters/{group}.txt`<br>`author/sources/` (opt) | Enforce **4 mechanical split tests** and **minimized `core_participants`** (world events usually `[]`). Prefer `conditional` for personal encounters. On existing events, `by_branch` overrides `character_summary`/`character_role` and appends `knowledge`/`subjective_memory` |
| **Mode 3 · Characters & stage profiles** | Admit custom player / original NPC or add new stage for existing character | New: `characters/{group}/group.yaml` + `characters/{group}/basic-info.txt` + `profiles/{default}/persona.txt`<br>Stage: `profiles/{newID}/{persona.txt, basic-info.txt?}` | Use two-layer `basic-info.txt` by default; stage deltas omit unchanged fields. `initial_abilities` inherits along `parent_profile`; `initial_equipment` explicit per stage. Non-default `condition` requires positive `event_confirmed` or `worldline` |
| **Mode 4 · World lore additions** | Admit new locations, gear, skills, factions, or declarations | `<lib>/**/{entryID}.txt`<br>(opt) `settings/*.yaml` | Follow library layout; omit runtime ownership/location state. Any `settings/` edit is Schema tier (run reverse-dependency probe per `ygg-edit`) |

## 2. Two-Layer Custom-Player Character Group Template

Single-variant groups omit `default_variant` and `variants` on profiles; verify alias uniqueness (≥ 2 chars, no single-char aliases):

```yaml
# characters/{groupID}/group.yaml
display_name: <display name>
pack: <declared pack>
category: <declared category>
enabled_by_default: false
init_mode: explicit
initial_location: <declared locationID> # optional
profiles:
  - profile_id: initial
    default: true
    # declare initial_abilities / initial_equipment explicitly per play & schema
```

```yaml
# characters/{groupID}/basic-info.txt (group-level baseline)
name: <name>
gender: <gender>
birth_year: <valid date> # omit if uncertain; never write "N years old"
species: <species>
origin: <plain origin sentence, no current office/relationships>
appearance:
  features:
    - <distinctive trait>
abilities:
  traits: []
  skill_notes: []
```

```yaml
# characters/{groupID}/profiles/initial/persona.txt
core_identity:
  - <core identity phrase>
principles:
  - <actionable rule>
values:
  - <top priority>
speech:
  self_and_address: <observable phrasing>
  verbal_tics: [] # <= 8 chars non-Latin / <= 24 chars Latin
general_reactions:
  - First meeting: <concrete action>
taboos:
  - Never <explicit guardrail>
```

> Adding a new stage to an existing group: append an item to `profiles` (`default: false`, `parent_profile: <prevID>`, `condition: {event_confirmed: {event_id: ..., branch_id: ...}}`). Write only changed delta fields in stage `basic-info.txt` (use `[]` to clear optional lists; omit file if unchanged).

## 3. Non-Yggdrasill `.jsonl` Downgrade Rules

- **Default block**: `scripts/extract-chat.mjs` inspects `variables[swipe].世界树`, `variables.世界树`, `extra.世界树`, and `data.世界树`. When `isYggdrasillChat === false` and `--allow-plain` is omitted, it exits **`2`** with **`canonize.plain_blocked`**.
- **Confirm before downgrade**: Pause, explain the file lacks structured session state, and ask whether to proceed as plain-text extraction (`--allow-plain`).
- **Manual fill obligation**: Plain mode outputs `mode: "plain"` with denoised `turns[]`. Confirm calendar dates, worldline, character/location mappings, and event gates explicitly with the creator in the proposal.

## 4. Denoise & Conflict Checklist

### Denoise Funnel
1. **Automatic script stripping**: Removes `<think>`, `<thinking>`, `<thought>`, `<reasoning>`, `<comment>`, `<命令>`, `<style>`, and `<script>` blocks and collapses whitespace.
2. **Semantic filtering**: Drop small talk, redundant confirmations, pure ornament, and zero-consequence wandering; every promoted event must pass ≥ 1 of 3 admission checks (changes/profile switch, causal prerequisite, highlight).
3. **Text compliance**: Remove all 25 `FORBIDDEN_TERMS`, non-quote em-dashes (`—`/`―`), cliché warnings, and boundary leaks (relationships, marriage, lineage, official position, assets, held items, injuries, current attire, gained/lost abilities, current location).

### Conflict Checks

| Category | Detection | Resolution |
|---|---|---|
| **ID collision** | `custom_player_conflict` / `dynamic_event_id_conflict` | Pick a more distinct ID or fold into a branch of the existing event |
| **Cross-group alias** | Scan `display_name` and `aliases` in `characters/*/group.yaml` (legacy `角色/*/角色组.yaml`) | Keep unique primary label; rename duplicate alias (≥ 2 chars) |
| **Timeline/causality** | `ygg check` sampling, `ygg if`, manual review | Adjust precision or split branch; never use `none` for ordering |
| **Missing references** | Referenced location/gear/skill/flag/var undeclared | Create via Mode 4 first, or keep ephemeral places in prose with `location: []` |

## 5. Old-Save A/B/C Compatibility Matrix

| Tier | Trigger | Player Experience | Guidance |
|---|---|---|---|
| **A (auto-compatible)** | New plan, future events past opening, new entries, or pure prose edits; 0 replay diff | Seamless continue | Preferred for routine imports |
| **B (additive upgrade)** | New default keys only in `opening.character_groups` or `world.plot_flags`; snapshots identical | Prompts player to confirm & upgrade | Standard expectation when admitting new character groups |
| **C (breaking, read-only)** | Renamed IDs, deleted groups/flags, past events altering sealed history, edited branch changes | Locked read-only; requires new chat | **High-risk warning**: highlight in sign-off; consider a spin-off card or major release |

## 6. Creator Sign-Off Hard-Stop Template

Present this summary and wait for explicit approval before writing to `worldbook/` or `card.yaml`:

```markdown
## Import Proposal (Awaiting Approval — Nothing Written Yet)

### 1. Planned Changes
- **Mode 1 · Continuation**: `history/opening-plans/<planID>.yaml`, `card.yaml` (`plan_openings.<planID>`) — <summary>
- **Mode 2 · Events/Branches**: `history/events/<eventID>/...` — <summary, policy, core_participants, 4-test result>
- **Mode 3 · Characters/Stages**: `characters/<groupID>/...` — <baseline or delta summary>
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
| Audience | Players generating a playable sequel card right in SillyTavern | Creators merging external `.jsonl` logs into source `worldbook/` |
| Input | Current live Yggdrasill session | Any `.jsonl` (long logs, turn slices, approved plain logs) |
| Target | Exports a new card in memory; leaves original untouched | Edits local source `worldbook/` and `card.yaml` after approval |
