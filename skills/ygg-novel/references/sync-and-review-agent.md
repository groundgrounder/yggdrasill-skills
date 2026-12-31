# Sync & Review Subagent Spec

Defines how `ygg-novel` dispatches an isolated subagent for **Layer-2 spoiler-free Continuity Check** and **Sync to Worldbook** proposal extraction.

## Shared Dispatch Rules

1. **Built-in isolation only**: External CLI hosts use the host's **built-in general subagent** (inheriting current model); the desktop built-in agent uses **`run_isolated_subcall`**. Do not create `.agents/agents/` files or call `define_subagent`. Hosts without subagents notify the author first and fall back serially while keeping read-only and spoiler-free isolation.
2. **Author approval boundary**: Continuity checks are strictly read-only; lore sync requires `--dry-run` preview and explicit author confirmation before writing `worldbook/`.

---

## Mode A: Layer-2 Spoiler-Free Continuity Check

### 1. Trigger Command

```sh
ygg novel check [project] [chapter-rel-path] --deep-prompt --json
```

Omit `[chapter-rel-path]` to check the whole book; specify one to focus that chapter (still validates prior sequential timestamps and branch `branch.yaml`). Layer-1 deterministic checks always cover `reference`, `timeline`, `character_lifecycle`, `spoiler`, and `branch_choices` — report those hits verbatim right away.

### 2. Subagent Contract

Pass `deepPrompt` (single chapter) or `deepPrompts[]` (whole book) `messages` (future event details already stripped) and `schema` to the read-only subagent, checking 6 semantic categories: `ooc`, `pov_leak`, `timeline`, `spatial`, `setting_conflict`, and `continuity`.

```json
{
  "summary": "Brief review summary",
  "issues": [
    {
      "severity": "error | warning | info",
      "category": "ooc | pov_leak | timeline | spatial | setting_conflict | continuity",
      "title": "Issue title",
      "excerpt": "Quoted manuscript excerpt",
      "explanation": "Conflict against established facts",
      "suggestion": "Suggested edit for the author"
    }
  ]
}
```

Merge Layer-1 and Layer-2 findings for the author; edit only after approval.

---

## Mode B: Sync to Worldbook

### 1. Generate Extraction Prompt

```sh
ygg novel sync-prompt [project] <chapter-rel-path> [--out <prompt.json>] [--json]
```

Returns `system`, `user`, `messages`, `schema`, `libraryFieldSchemas`, and `knownIds`.

### 2. Four-Array Proposal JSON

Extract strictly from **facts established in this chapter** (use `[]` if none; skip IDs in `knownIds`):

| Top-Level Key | Purpose | Required & Key Fields |
|---|---|---|
| `newRoles` | New named characters with lasting value | Req: `id`; opt: `display_name`, `aliases`, `gender`, `birth_year`, `species`, `origin`, `build`, `features`, `attire`, `initial_location`, `core_identity`, `principles`, `values`, `self_and_address`, `general_reactions`, `taboos` |
| `newEntries` | New locations, factions, gear, skills, or custom entries | Req: library name, `id`; opt per schema: `name`, parent, `unique`, fields (fill hierarchy fields for `category` libraries) |
| `dynamicEvents` | Newly established events & state changes | Req: `id`, `summary`; opt: `title`, `main_type`, `tags`, `outcomes`, `scope`, `trigger_time` (`{earliest, latest}`), `location`, `core_participants`, `public_info`, `secret_info`, `changes` (`[{path, op, value}]`, ops `set`/`add`/`remove`/`delta`; may cite same-turn `newRoles`/`newEntries`) |
| `confirmEvents` | Preset events confirmed in this chapter | Req: `event_id`, `branch_id`; opt: actual time, actual participants, note |

**Worldbook write-back redline**: All text entering `worldbook/` must follow Layer-4 rules — avoid `FORBIDDEN_TERMS`, `WRITING_TERMS`, and doubled em-dashes (`——`), keep objective in-world perspective, match `worldbook/settings/calendar.yaml` dates, and leave one-off extras/speculation out.

### 3. Dry-Run → Approve → Apply

1. **Dry-run**: `ygg novel sync-apply [project] <chapter-rel-path> --proposal <json> --dry-run --json`. Validates `json`, `schema`, `redline`, `worldbook`, `proposal`, and `worldbook-check` (zero disk writes). Fix any reported `stage`/`errors` until `ok: true`.
2. **Present summary**: Show the 4 `applied` counts/details plus `writtenFiles` and `movedFiles`.
3. **Commit**: Only after explicit author approval drop `--dry-run`; the engine writes incremental files and sets chapter Frontmatter `synced: true`.
