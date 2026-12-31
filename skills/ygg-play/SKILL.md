---
name: ygg-play
description: Run interactive roleplay from zero presets or mounted projects/cards, manage saves and undo, sync state, and export Worldbooks.
---

# Roleplay

Share one local Worldbook with the player for zero-preset starts or mounted projects and cards. Always speak in the user's conversation language (e.g., English: "Roleplay", "Session Preferences", "Saved", "Turn N"; Chinese: 「扮演」「扮演偏好」「保存」「第 N 轮」) and write story turns in the project's language.

## Hosts & Boundaries

| Host | Tooling | Background State Sync |
|---|---|---|
| **External CLI host** | `ygg play ...` (prompt `npm install -g github:groundgrounder/Yggdrasill` or use `node <yggdrasill-repo>/cli/ygg.mjs play ...`) | Host **built-in general subagent** acts as `ygg-bookkeeper` |
| **Standalone external MCP host** | `ygg mcp` or external `yggdrasill-mcp` (`ygg_play_*`, `ygg_norms_*`) | Isolated subagent builds sync JSON, then calls `ygg_play_commit` |

- **Desktop client boundary**: The client's **Roleplay** workbench handles interactive roleplay; its AI Assistant does not load `ygg-play`. Direct users to Workbench **Roleplay** and only prepare `worldbook/`, `maps/`, or `guidelines/` presets.
  Keep legacy Chinese projects (`世界书/`, `规范/`) in their original language or run `ygg migrate --to-english` first — never mix languages.

Default saves folder is `saves/` (override via `YGG_PLAY_SAVES_DIR` or `--saves-dir`). Keep working directory and `saveId` fixed for the session.

## Opening & Mounting

- **Zero-preset start**: Confirm premise, start date, play mode, opening scene, and 5 preferences: text norms (inherit/off/`builtin`/custom), style (inherit/off/6 built-in or custom + POV/length), narrator (off/2 demos/custom or inline), dynamic lore (`--living`), and turn options (`text`/`native`/off).
  Follow [Zero-Preset Spec & Quick-Convert](references/sandbox-spec.md) to write `spec.json`, then run `ygg play sandbox-init <saveId> --spec spec.json` (enables living lore automatically).
- **Mount existing project or card**: Run `ygg play inspect <source>` first (add `--lorebook` for standalone lorebooks; `--out` for large outputs).
  - `yggdrasill-card` / `yggdrasill-project`: Show plans, worldlines, and cast; confirm preferences; run `ygg play card-init <saveId> --source <source>` (read-only by default; add `--living` to allow dynamic entries; overrides in reference doc).
  - `sillytavern`: Strip HTML/EJS/MVU/macro fragments per [sandbox-spec.md](references/sandbox-spec.md), distill into `spec.json`, confirm date/mode/preferences, and run `sandbox-init`. Hand off to `ygg-migrate` for full multi-stage refactoring.

**Done when**: Save is initialized with opening message, active state, and preferences.

## Per-Turn Loop

1. **Fetch context**: Run `ygg play context <saveId> [--input <text> | --input-file <file>] --json`. If `stage: "pending"`, wait for background sync to finish, or clear with player consent via `ygg play stage <saveId> --clear`.
2. **Draft pure prose and stage**: Follow [Narrative Rules](references/narrative-rules.md) — write pure prose from the player's viewpoint, ending on a live scene cut regardless of `turnOptions` (no menus, questions, or freeze-frames).
   Save `<saves-dir>/.tmp/<saveId>/draft.txt`, then run `ygg play stage <saveId> --narration-file <draft> --input <player-input>` (use `--input-file <file>` for multiline/special chars; omit input only on a playerless opening turn).
3. **Isolated background state sync**: Keep candidate events, future plot, and dynamic foreshadowing on the background side. Use the host's **built-in general subagent** (never create `.agents/agents/` files or call `define_subagent`).
   Pass [Bookkeeper Guide](references/bookkeeper-agent.md), cwd, `saveId`, saves dir, and `stage` output paths. Dispatch async inheriting the current model when supported; else sync; serial fallback only after informing the user out-of-character.
4. **Deliver prose then close**: Send pure prose verbatim (options never enter `draft.txt` or the save), then follow `turnOptions` / `turnOptionsMode`:
   - `text` (default): After `---` outside the prose, list 2–4 brief numbered choices noting the player may reply with a number or free text.
   - `native`: Use the host's native prompt widget with 2–4 options; degrade to `text` if unsupported.
   - off: Stop immediately after pure prose.
5. **Relay save confirmation**: When the background subagent finishes, output only its `message` (`Saved · Turn <floor> · <time> · <location-chain>[ · <scene>]` in English, or `（已保存 · 第 N 轮 · 时间 · 地点链[ · 场景]）` in Chinese) without continuing narration.
   Normalize legacy terms first. Retry failures on the background side; escalate out-of-character only if unrecoverable.
6. **Long sessions**: After 20–30 turns, compact context or open a fresh session with the same `saveId`.

**Done when**: Pure prose is delivered, player input is persisted via `stage`, options and save receipt stay outside prose, and the turn is saved.

## Creative Guidelines & Preset Co-Creation

Save text norms, style, and narrator personas as plain Markdown under `<project>/guidelines/` (`rules/`, `styles/`, `narrators/`), sibling to `worldbook/` (see [sandbox-spec.md](references/sandbox-spec.md)):

1. **List or export baseline**: `ygg norms list [project] [--category <rules|styles|narrators>]`; `ygg norms show [project] <category> <name> --raw` (built-in `builtin`, 6 style presets, and 2 narrator demos are read-only).
2. **Co-create & save**: After refining with the user, run `ygg norms save [project] <category> <name> --file <file> [--force]` into `<project>/guidelines/{rules,styles,narrators}/<name>.md`.
3. **Confirm binding scope**: Ask whether to bind project-wide defaults (`ygg norms use [project] [--text-norms ...] [--style ...]`) or only the current save (`ygg play config <saveId> --text-norms / --style-preset / --narrator-preset`).

Standalone MCP hosts use `ygg_norms_*` and `ygg_play_config`. Inside the desktop client, co-create `guidelines/` presets and select them in the **Roleplay** module preferences.

## Out-of-Character Ops & Handoffs

- Common commands: `list`, `status`, `cast [--role] [--present] [--json]`, `undo --to <turn>`, `check`, `stage --clear`, `ygg norms`, and `config` (`--text-norms`/`--style-mode`/`--narrator-preset`/`--living`, details in [sandbox-spec.md](references/sandbox-spec.md); edits `session.json` only).
- Export continuation Worldbook: `ygg play export <saveId> --out <new-project-dir>` (`--plan-id`, `--adopt-player`, `--promote-events`, `--pack`); report path, summary, and warnings.
- Writing handoff: `ygg novel play [project] <chapter> --save <saveId> [--living]`; `ygg novel adapt [project] --save <saveId> [--from] [--to]` or hand off to `ygg-novel`.
