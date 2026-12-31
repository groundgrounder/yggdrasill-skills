---
name: ygg-pack
description: Finalize the card manifest, package SillyTavern character cards offline with ygg pack, and run four-point verification.
---

# Card Packaging

Card-building Layer 5: finalize `card.yaml` (legacy `卡面.yaml`) and package the SillyTavern character card JSON offline.
See [Card Manifest & Pack Checks](references/card-manifest-and-pack-checks.md) for the full contract, dual-mode `player` fields, `opening_commands` boundaries, four-point checks, and A/B/C save compatibility.
Legacy Chinese projects remain compatible; never mix English and Chinese keys or directories — keep the existing language or migrate first via `ygg migrate --to-english`.

## Card Manifest (`card.yaml`, Strict Top-Level Keys)

- **Required**: `card_id` (stable across versions), `card_version`, `name`, `description` (narrator role; no command syntax), `greeting` (pure prose without `<命令>`; may be a cover placeholder for free-start cards), `opening` (`start_time`, `plan`).
- **Optional**: `opening_commands`, `optional_present`, `required_groups`, `player`, `plan_openings`. Keep strictly to the declared schema keys (no unauthorized keys like `avatar`). For migrated cards, reuse `author/migration/original-greetings.yaml`.
- Multi-worldline epics do not need an opening per timestamp; 1–2 polished presets or a cover placeholder suffice.

## Build & Verify

Prefer `ygg pack` (or `node <yggdrasill-repo>/cli/ygg.mjs pack` when off `PATH`):

1. **Prerequisites**: Full `ygg check <worldbook-dir>` 0 errors and `ygg context` budget calibration done; custom themes must pass `ygg-theme` validation first.
2. **Run pack**:
   ```sh
   ygg pack [project-dir] [--face <manifest-file>] [--prepare-only] [--compatible <64-hex-fingerprint>]...
   ```
   - `[project-dir]` and `--face` resolve relative to `cwd` (defaults: `.` and `<project-dir>/card.yaml`, falling back to `卡面.yaml`).
   - `<project-dir>/appearance/` (or legacy `外观/`) auto-validates and embeds into `bundle.themes` without changing Worldbook hash.
   - Keep `card_id` unchanged and pass `--compatible <64-hex-old-fingerprint>` for backwards-compatible engine releases; add `--prepare-only` to output manifest data without `esbuild`.
   - **Default output**: `<yggdrasill-repo>/adapter/dist/<name>.json` (falls back to `<cwd>/adapter/dist/<name>.json` on global/read-only installs).
3. **Four-point verification**: ① Top-level and `plan_openings` opening commands dry-run cleanly; ② embedded `card_id`/`card_version`/program fingerprint/Worldbook hash (and `--compatible`) match build log;
   ③ zero `/author/` or `/作者资料/` or private path leaks; ④ `first_mes`, deduplicated `alternate_greetings`, and `bundle.planOpenings` are complete.

## Deliver to SillyTavern

- Import the packaged JSON and enable the embedded Yggdrasill script (enable the bundled local regex only if switching back to legacy inline `<命令>` mode). Preset `presets/yggdrasill.json` is optional — any preset works as long as its system prompt does not ask prose to emit `<命令>` or status blocks.
- For large cards meeting the playtest threshold, run `ygg-playtest` before publishing.

**Exit gate**: Build succeeds and all four checks pass. Report: output path, Worldbook hash, program fingerprint, four-point results, and import notes.
