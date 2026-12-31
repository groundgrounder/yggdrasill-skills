---
name: ygg-pack
description: Finalize the 10-key card manifest, package SillyTavern character cards offline with ygg pack, and run four-point verification.
---

# Card Packaging

Card-building Layer 5: finalize `卡面.yaml` and package the SillyTavern character card JSON offline. See [Card Manifest & Pack Checks](references/card-manifest-and-pack-checks.md) for the full contract, 8 dual-mode `开局.玩家` fields, `开场命令` boundaries, four-point checks, and A/B/C save compatibility.

## Card Manifest (`卡面.yaml`, Exactly 10 Top-Level Keys Allowed)

- **Required**: `卡ID` (stable across versions), `卡版本`, `名称`, `描述` (narrator role; no command syntax), `开场白` (pure prose without `<命令>`; may be a cover placeholder for free-start cards), `开局` (`世界线`/`开局时间`/`方案`/`角色组`/`玩家`/`历史选择`).
- **Optional**: `开场命令`, `可选在场`, `必需角色组`, `按方案`. Keep strictly to these 10 keys (no unauthorized keys like `头像`). For migrated cards, reuse `作者资料/迁移/原卡开场白.yaml`.
- Multi-worldline epics do not need an opening per timestamp; 1–2 polished presets or a cover placeholder suffice. Examples live in `examples/三国演义/卡面.yaml` and `test/fixtures/雾港/卡面.yaml` in the main repo.

## Build & Verify

Prefer `ygg pack` (or `node <yggdrasill-repo>/cli/ygg.mjs pack` when off `PATH`):

1. **Prerequisites**: Full `ygg check <worldbook-dir>` 0 errors and `ygg context` budget calibration done; custom themes must pass `ygg-theme` validation first.
2. **Run pack**:
   ```sh
   ygg pack [project-dir] [--face <manifest-file>] [--prepare-only] [--compatible <64-hex-fingerprint>]...
   ```
   - `[project-dir]` and `--face` resolve relative to `cwd` (defaults: `.` and `<project-dir>/卡面.yaml`).
   - `<project-dir>/外观/` auto-validates and embeds into `bundle.themes` without changing Worldbook hash.
   - Keep `卡ID` unchanged and pass `--compatible <64-hex-old-fingerprint>` for backwards-compatible engine releases; add `--prepare-only` to output manifest data without `esbuild`.
   - **Default output**: `<yggdrasill-repo>/adapter/dist/<name>.json` (falls back to `<cwd>/adapter/dist/<name>.json` on global/read-only installs).
3. **Four-point verification**: ① Top-level and `按方案` opening commands dry-run cleanly; ② embedded `卡ID`/`卡版本`/`程序指纹`/`世界书哈希` (and `--compatible`) match build log; ③ zero `/作者资料/` or private path leaks; ④ `first_mes`, deduplicated `alternate_greetings`, and `bundle.planOpenings` are complete.

## Deliver to SillyTavern

- Import the packaged JSON and enable the embedded Yggdrasill script (enable the bundled local regex only if switching back to legacy inline `<命令>` mode). Preset `presets/yggdrasill.json` is optional — any preset works as long as its system prompt does not ask prose to emit `<命令>` or status blocks.
- For large cards meeting the playtest threshold, run `ygg-playtest` before publishing.

**Exit gate**: Build succeeds and all four checks pass. Report: output path, Worldbook hash, program fingerprint, four-point results, and import notes.
