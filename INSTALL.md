<p align="right"><sub><a href="INSTALL.zh-CN.md">简体中文</a></sub></p>

# Yggdrasill Skills Installation Guide

## Purpose

This guide is written for AI Agents with terminal and file-system access (such as Antigravity, Claude Code, Codex, or Cursor) helping a user install the official Yggdrasill skills and the `ygg` CLI. Every step is non-destructive. Confirm the requested scope first, then execute the steps below in order.

## Installation Scope

If the user does not specify a scope, install the **full suite** by default. If the user is unsure, briefly ask whether they only want specific categories before installing. Multiple scenarios can be merged and deduplicated into a single install.

| User Scenario | Bundle | Skill IDs (`skills/<id>/`) |
|---|---|---|
| Full suite (default) | All skills | `ygg-guide`, `ygg-read`, `ygg-foundation`, `ygg-entries`, `ygg-skeleton`, `ygg-profile`, `ygg-scenes`, `ygg-edit`, `ygg-map`, `ygg-play`, `ygg-novel`, `ygg-migrate`, `ygg-theme`, `ygg-pack`, `ygg-playtest`, `ygg-canonize` |
| Writing only | Writing | `ygg-novel` |
| Roleplay only | Roleplay | `ygg-play` |
| Writing and roleplay | Dual-engine | `ygg-novel`, `ygg-play` |
| Worldbuilding only | Worldbuilding | `ygg-guide`, `ygg-read`, `ygg-foundation`, `ygg-entries`, `ygg-skeleton`, `ygg-profile`, `ygg-scenes`, `ygg-edit`, `ygg-map` (`ygg-edit` alone handles targeted edits; `ygg-map` alone handles spatial mapping) |
| SillyTavern cards | SillyTavern Integration | `ygg-migrate`, `ygg-theme`, `ygg-pack`, `ygg-playtest`, `ygg-canonize` |

The skill IDs match [`catalog.json`](catalog.json). Map natural-language requests (e.g., "install only Writing and Roleplay skills", "install only Writing", "install only Worldbuilding", "install only Spatial Map", "also install SillyTavern Integration") directly to the corresponding `skills/ygg-*` directories.

## `ygg` CLI

1. **Check Node.js**: Run `node -v` and confirm **Node.js >= 20**. If Node.js is missing or below major version 20, stop and ask the user to upgrade Node.js first.
2. **Check existing `ygg` version**: Run `ygg --version` (output looks like `yggdrasill 1.0.3`). Parse the semantic version and compare it against `compatibleEngineRange` in [`catalog.json`](catalog.json) (currently **`>=1.0.3`**). Skip CLI installation **only** if `ygg` runs cleanly and reports version >= `1.0.3`. If `ygg` is missing, fails to run, or is older than `1.0.3` (for example `0.8.1`, which lacks `ygg novel`), **do not skip** — proceed to step 3 to install or upgrade. Note that `ygg mcp` requires `Yggdrasill >= 1.3.0`.
3. **Install or upgrade**: Use the command matching the environment for both fresh installs and upgrades.

   ```sh
   # General (macOS, Linux, Windows)
   npm install -g github:groundgrounder/Yggdrasill

   # NixOS or Nix (first install)
   nix profile add github:groundgrounder/Yggdrasill#ygg
   ```

   - If an older version came from a local `npm link` clone, pull the latest `main` in that clone and run `npm ci && npm link`, or overwrite it with the global npm install command above.
   - If an older version is installed via NixOS or Nix, run `nix profile upgrade` on the matching entry, or inspect `nix profile list` to remove and reinstall it.

4. **`ygg pack` exception**: Only if the user needs `ygg pack` to build SillyTavern character cards (which uses `esbuild` from the main repo's `devDependencies`), clone `https://github.com/groundgrounder/Yggdrasill` and run `npm ci && npm link` in its root directory.
5. **`ygg-read`-only exception**: If the user installs only `ygg-read` and explicitly opts out of installing the CLI, you may skip this section and note it in the verification summary.

## Skill Installation

### Preferred Method

Prefer `npx skills add`. Choose project-local or global installation (`-g` when supported) based on user intent.

```sh
# Install full suite (default)
npx skills add groundgrounder/yggdrasill-skills

# Install selected skills (example: Writing + Roleplay)
npx skills add groundgrounder/yggdrasill-skills \
  --skill ygg-novel \
  --skill ygg-play
```

For other subsets, pass each required skill ID from the table above as a separate `--skill <id>` flag.

### Manual Fallback

If `npx skills` is unavailable, interactive prompts block in the current terminal, or the host uses a custom skills directory, shallow-clone and copy full directories:

1. **Shallow-clone to a temp folder**: `git clone --depth 1 https://github.com/groundgrounder/yggdrasill-skills.git <temp-dir>`.
2. **Copy each full skill directory**: Copy every selected `skills/ygg-*` **full directory** — including `SKILL.md` and its `references/` and `scripts/` subdirectories (never copy only a single file) — into the host skills path below.
3. **Remove the temp clone**: Delete `<temp-dir>` once copying is done.
4. **Skip `skills/shared/`**: Repository-level `skills/shared/` is only a shared reference folder. Each `skills/ygg-*` directory is self-contained and needs nothing extra from `skills/shared/`.

| Host Environment | Project Skills Directory | Global Skills Directory |
|---|---|---|
| Generic (Antigravity, OpenCode, Codex project-level) | `.agents/skills/` | `~/.agents/skills/` |
| Claude Code | `.claude/skills/` | `~/.claude/skills/` |
| Codex global | — | `~/.codex/skills/` |

## Verification

1. **Verify `ygg` CLI**: Run `ygg --version` and confirm the version is **>= `1.0.3`**, matching `compatibleEngineRange` in [`catalog.json`](catalog.json).
   - If `ygg-novel` is installed, run `ygg novel --help` and confirm exit code `0`.
   - If `ygg-play` is installed, run `ygg play --help` and confirm exit code `0` (note: `ygg norms` and `ygg novel config` require `Yggdrasill >= 1.2.0`; upgrade via global npm install or `nix profile upgrade` if older).
   - If `ygg-map` is installed, run `ygg map --help` and confirm exit code `0` (`ygg map` requires `Yggdrasill >= 1.1.0`; upgrade via global npm install or `nix profile upgrade` if older).
   - If only `ygg-read` was installed and the user explicitly skipped the CLI, record that here.
2. **Verify skill files**: Confirm every selected `ygg-*/SKILL.md` exists at the target location, along with its `references/` and `scripts/` directories (check `hasReferences` and `hasScripts` in [`catalog.json`](catalog.json)).
3. **Report back**: Briefly list the installed skills, install path, and `ygg` version (noting any upgrade from an older version), plus 1–2 quick starter prompts (e.g., use `ygg-guide` to assess project progress, `ygg-novel` to write, or `ygg-play` to roleplay).
