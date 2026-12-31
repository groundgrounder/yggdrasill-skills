# Tools & Checks Quick Reference

Shared quick reference for all 16 official Yggdrasill skills (9 Worldbuilding including optional Spatial Map, 1 Roleplay, 1 Writing, and 5 optional SillyTavern Integration skills). Fixes CLI invocation conventions, the minimal check matrix, and the `作者资料/` subdirectory layout.

- Authoritative command behavior, flags, and exit codes: [`docs/参考/命令.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/参考/命令.md).
- Writing directory and `ygg novel` 12-action contract: [`docs/参考/小说.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/参考/小说.md).

## Invocation Conventions (Run From Any Project Directory)

Prefer `ygg <command>` (install globally via `npm install -g github:groundgrounder/Yggdrasill`; to run `ygg pack` for SillyTavern cards, clone `groundgrounder/Yggdrasill` and run `npm ci && npm link`). If `ygg` is not on `PATH`, run `node <yggdrasill-repo>/cli/ygg.mjs <command>`. Resolve `<worldbook-dir>` and `<project-dir>` relative to the current working directory (`cwd`).

Packaging syntax: `ygg pack [project-dir] [--face <manifest-file>] [--prepare-only] [--compatible <64-hex-fingerprint>]...`. Both `[project-dir]` and `--face` resolve relative to `cwd`; defaults are `.` and `<project-dir>/卡面.yaml`. Output defaults to `<yggdrasill-repo>/adapter/dist/<name>.json` (falling back to `<cwd>/adapter/dist/<name>.json` for global/read-only installs).

Edit the real project directory by default (confirm git or backup protection first). Use a disposable temp copy only for destructive probes (such as schema reverse-dependency probes via `check --static-only --json`) or when experimenting with the repo's `examples/三国演义/` fixture.

## Commands

| Purpose | Invocation |
|---|---|
| Full check | `ygg check <worldbook-dir> [--json]` (runs sampling after static checks pass) |
| Context preview | `ygg context <worldbook-dir> [--worldline <id>] [--time <date>] [--plan <id>] [--state <session-json>] [--location <landmark-id>] [--scene <text>] [--present <group-id>]... [--message <text>]... [--no-auto-init] [--raw] [--json]` |
| Event tree & line stats | `ygg tree <worldbook-dir> [--out <file>] [--stats-only] [--json]` |
| Project diagnostics | `ygg status [project-or-worldbook-dir] [--json]` |
| Initialize project | `ygg init <project-dir> [--era-prefix <prefix>] [--year-digits <int>] [--months <int>] [--days-per-month <int>] [--force] [--json]` |
| Static check | `ygg check <worldbook-dir> --static-only [--json]` |
| Reference trace | `ygg trace <worldbook-dir> <object-key> [--json]` |
| What-If simulation | `ygg if <worldbook-dir> [--worldline <id>] [--plan <id>] [--exclude <event-id>]... [--branch <event-id>:<branch-id>]... [--disable-group <group-id>]... [--json]` |
| Init & state preview | `ygg preview <worldbook-dir> <group-id> [--worldline <id>] [--time <date>] [--plan <id>] [--state <session-json>] [--show-state] [--json]` |
| Formatting | `ygg format <worldbook-dir> [--check] [--write] [--json]` |
| Profile migration | `ygg migrate <worldbook-dir> [--dry-run] [--multi-only] [--json]` |
| Pack (optional ST export) | `ygg pack [project-dir] [--face <manifest-file>] [--prepare-only] [--compatible <64-hex-fingerprint>]...` |
| Unpack card | `ygg unpack <card-file> -o <out-dir> [--force] [--json]` |
| Spatial map | [Spatial Map](../ygg-map/SKILL.md) uses `ygg map` (`tree`, `distance`, `slice`, `canvas`, `validate-svg`; requires `Yggdrasill >= 1.1.0`) for topology, distance, canvas pixel maps, and static-safe SVG checks |
| Roleplay | [Roleplay](../ygg-play/SKILL.md) uses `ygg play` to manage saves, commit per-turn state sync, and export continuation Worldbooks |
| Writing | [Writing](../ygg-novel/SKILL.md) uses `ygg novel` (`init`, `list`, `new`, `branch`, `context`, `check`, `sync-prompt`, `sync-apply`, `play`, `adapt`, `export`, `config`) to manage `<project>/小说/`, guidelines, spoiler-free POV drafting, continuity review, lore sync, roleplay handoff, and book export |
| Creative guidelines & presets | [Roleplay](../ygg-play/SKILL.md) and [Writing](../ygg-novel/SKILL.md) share `ygg norms` (`list`, `show`, `save`, `delete`, `use`, `import-st`; requires `Yggdrasill >= 1.2.0`) to manage `<project>/规范/` preset pools (`文本规范/`, `文风/`, `旁白/`) and default `配置.yaml`, sibling to `世界书/` with zero impact on Worldbook hash |

Run a baseline check before editing and record existing errors and warnings. Re-run the same command afterward and take ownership only of new regressions. Never claim an unexecuted check passed. True cross-tier causal warnings (such as `事件.世界依赖个人`) may remain when documented in the review list; inspect `事件.疑似拼盘` and `事件.世界事件含核心参与者` warnings individually. `ygg` does not read frozen source texts to verify canonical quotes automatically; run a disposable read-only script against `作者资料/出处/` and source text when needed.

### `trace` Object Keys

| Kind | Key Syntax |
|---|---|
| Event | `事件:<ID>` |
| Event arc | `事件串:<ID>` |
| Character group | `角色组:<ID>` |
| Profile | `档案:<group-id>:<profile-id>` |
| Entry | `条目:<library>:<entry-id>` |
| Story flag | `剧情标记:<ID>` |
| Worldline | `世界线:<ID>` |
| Opening option | `开局选项:<index>` |
| Opening plan | `开局方案:<ID>` |

## Minimal Check Matrix

Exit gates per worldbuilding stage and optional SillyTavern extension step:

| Stage | Exit Check |
|---|---|
| 0 Source Reading | No CLI tool; gate is complete coverage, valid coordinates, event-tree redlines & bundle exemptions, and creator sign-off |
| 0 Card Migration (optional, `ygg-migrate`) | Complete unpack, 100% mapping coverage of card fields & entries, traceable ledger coordinates, and creator sign-off |
| 1 World Foundation | `check --static-only` |
| 2 Public Entries | `check --static-only` |
| Optional Spatial Map (`ygg-map`) | `ygg map validate-svg` (or built-in `ygg_map_save_svg_basemap`) + `check --static-only` |
| 3 Story Skeleton | Full `check` (including `事件.疑似拼盘` and `事件.世界事件含核心参与者` review) + `if` + `preview` (plus visual tree review in the client Workbench or `ygg tree`) |
| 4a/4b Profiles & Event Scenes | Full `check` + `format` (re-run `check` after `--write`) + `tree --stats-only` |
| Context calibration (Layer 4 closeout) | `ygg context` on typical openings and crowded scenes; tune project-root `yggdrasill.yaml` as needed |
| Optional Theme Customization (`ygg-theme`) | `theme-tool.mjs validate` 0 errors (clear unknown-key warnings) + dark/light/mobile offline previews with no overflow + `ygg pack` confirming unchanged Worldbook hash |
| Optional Card Packaging (`ygg-pack`) | `ygg pack` + four-point verification (opening commands, build manifest, author-data isolation, multi-plan export) |
| Optional Card Playtest (`ygg-playtest`) | Offline card mount + five-axis adversarial scripts (including `bundle.themes`) + start/end read-only hash match + three-way triage |

Post-build edits by tier (see [Targeted Revision](../ygg-edit/SKILL.md)): Theme tier (`<project>/外观/`) routes to `ygg-theme`; Schema tier runs `trace` or disposable reverse-dependency probe + full `check` + relevant `if`; Structural tier runs `trace` + full `check` + relevant `if`/`preview` + `format`; Text tier runs `check` + `format` (no `if` diff required for pure prose edits).

## `作者资料/` Subdirectory Layout

`作者资料/` lives outside `世界书/`, never enters context, and is excluded from `ygg pack`:

| Subdirectory | Purpose |
|---|---|
| `作者资料/通读/` | Layer-0 volume coordinate ledgers (`分卷/`), `活词表.yaml`, and 5 global ledgers |
| `作者资料/迁移/` | Card inventory & plan, `迁移映射表.yaml`, and `原卡开场白.yaml` |
| `作者资料/出处/` | Event-level (`事件ID`, `来源`) and line-level (`事件ID`, `角色组ID`, `台词`, `来源`) citations |
| `作者资料/暂存/` | Ready content awaiting integration (preserving relative layout) plus `暂存/暂存清单.yaml` (remove entries after merging) |
| `作者资料/候选/` | Unfinalized drafts and structural gap notes; remove once merged into `世界书/` |
| `作者资料/归档/` | Retired or deprecated content keeping its original relative Worldbook layout |
| `作者资料/生成/` | Tool-generated outputs (e.g., exported event trees); do not hand-edit |
