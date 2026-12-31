---
name: ygg-novel
description: Manage chapters and branching storylines, draft by POV, run isolated continuity checks and lore sync, bridge with roleplay, and export books.
---

# Writing

Manage long-form manuscripts under `<project>/novel/`, sibling to and isolated from `worldbook/` (never alters `ygg check`, `ygg pack`, or the Worldbook hash).
Respond in the user's conversation language and write prose in the target project's language.
Legacy Chinese projects (`小说/`, `规范/`, `世界书/`) stay compatible; never mix languages in one project — keep the original language or run `ygg migrate --to-english` first.

## Dual-Host Tool Mapping

| Host | Tooling | Isolated Review & Sync |
|---|---|---|
| **External CLI host** | `ygg novel ...` (prompt `npm install -g github:groundgrounder/Yggdrasill` or use `node <yggdrasill-repo>/cli/ygg.mjs novel ...`) | Dispatch host **built-in general subagent** (inherit model) |
| **Desktop built-in Agent** | `ygg_novel_list`/`ygg_novel_context`/`ygg_novel_check`/`ygg_novel_review_prompt`/`ygg_novel_sync_prompt`/`ygg_novel_sync_apply`/`ygg_novel_export` | `run_isolated_subcall` for deep review and sync proposals |

Neither host creates `.agents/agents/` files or calls `define_subagent`. Hosts without subagents notify the creator first, then fall back serially while preserving read-only and spoiler-free isolation.

## Manuscript Orchestration

Natural numeric + code-point file order is the source of truth; adding or deleting `.md` files updates the index automatically. See [Novel Format & Frontmatter](references/novel-format.md) for layout and all 14 chapter Frontmatter fields.

- Init: `ygg novel init [project] [--title <title>] [--author <author>] [--style <style>] [--force] [--json]`
- List: `ygg novel list [project] [--branch <branchID>] [--json]`
- New chapter: `ygg novel new [project] --title <title> [--volume <volDir>] [--branch <branchID>] [--chapter-dir <chDir>] [--time <date>] [--location <landmarkID>] [--pov <groupID>] [--present <ID,ID>] [--json]`
- New branch: `ygg novel branch [project] <branchID> --title <name> [--worldline <id>] [--time <date>] [--premise <text>] [--choice <eventID>:<branchID|not_occurred>]... [--json]`
- Norms config: `ygg novel config [project] [--branch <branchID>] [--text-norms <inherit|off|builtin|preset>] [--style-preset <inherit|unrestricted|preset>] [--style <note>] [--clear-style] [--json]`

## Creative Guidelines & Style Co-Creation

`guidelines/` sits sibling to `worldbook/` and `novel/` without changing the Worldbook hash. Bindings inherit `branch.yaml` → `book.yaml` → `guidelines/config.yaml` (legacy `支线.yaml` → `书目.yaml` → `规范/配置.yaml`; see [novel-format.md](references/novel-format.md) and [writing-rules.md](references/writing-rules.md)):

1. **Inspect or export baseline**: `ygg norms list [project] [--category <rules|styles>]` and `ygg norms show [project] <category> <name> --raw`.
2. **Co-create & save preset**: Refine rules with the author, then run `ygg norms save [project] <category> <name> --file <file> [--force]` into `<project>/guidelines/{rules,styles}/<name>.md`.
3. **Bind per author choice**: Project-wide default via `ygg norms use [project] [--text-norms ...] [--style ...]`, or book/branch override via `ygg novel config [--branch]`.
4. **Import SillyTavern preset**: CLI runs `ygg norms import-st [project] --file <preset.json>` (with `--prompt-only` or `--save --category ... --name ...`); desktop built-in agent parses with `ygg_norms_parse_st_preset` first, then saves into `guidelines/`.

## Drafting by POV

1. **Fetch context first**: Run `ygg novel context [project] <chapter-rel-path> --json` and verify `anchor`, `excludedFutureEventCount`, and `warnings`.
2. **Write pure literary prose**: Follow [Writing & Adaptation Rules](references/writing-rules.md) to honor the time anchor, POV knowledge boundary, and branch `history_choices`. Preserve author beat comments `<!-- ... -->` (stripped on word count and export).
   **By default, novel prose is exempt from Worldbook Layer-4 em-dash (`——`) and cliché bans**; follow an active `writing_rules` preset when enabled, and always obey Layer-4 redlines when syncing back into `worldbook/`.

**Done when**: Pure prose is saved without system tags, JSON, meta commentary, future spoilers, or non-POV inner thoughts.

## Continuity Review & Sync to Worldbook

Full contract and 4 proposal keys live in [Sync & Review Subagent Spec](references/sync-and-review-agent.md).

- **Continuity Check (read-only report)**:
  1. Run `ygg novel check [project] [chapter-rel-path] --deep-prompt --json`.
  2. Report Layer-1 deterministic hits immediately. Hand the spoiler-free `--deep-prompt` and schema to the isolated subagent for Layer-2 semantic review (`ooc`, `pov_leak`, `timeline`, `spatial`, `setting_conflict`, `continuity`).
  3. Present merged findings and suggestions; edit prose only after author approval.
- **Sync to Worldbook**:
  1. Run `ygg novel sync-prompt [project] <chapter-rel-path> [--out <file>] [--json]`, and pass to the isolated subagent to emit the 4-array proposal JSON (`newRoles`, `newEntries`, `dynamicEvents`, `confirmEvents`; text must obey Layer-4 redlines).
  2. Dry-run first: `ygg novel sync-apply [project] <chapter-rel-path> --proposal <json> --dry-run --json` until `ok: true`.
  3. Present the 4-group summary and target file list; only after explicit author approval drop `--dry-run` to write `worldbook/` (engine sets `synced: true`).

## Roleplay Bridge & Book Export

- **Roleplay from Chapter**: `ygg novel play [project] <chapter-rel-path> --save <saveId> [--saves-dir <dir>] [--living] [--force] [--json]`, then hand off to `ygg-play`.
- **Adapt from Roleplay**: `ygg novel adapt [project] --save <saveId> [--saves-dir <dir>] [--from <start>] [--to <end>] [--out-chapter <rel-path>] [--prompt-only] [--json]`, strip interactive artifacts, and polish per [writing-rules.md](references/writing-rules.md).
- **Export book**: `ygg novel export [project] --format <md|txt|epub> --out <file> [--scope <main|all|branch:<ID>|chapter:<path>>] [--json]`; report path, chapter count, word count, and byte size.
