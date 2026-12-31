---
name: ygg-playtest
description: Mount packaged SillyTavern cards offline to execute five-axis adversarial checks and triage findings by severity and ownership.
---

# Card Playtest

> Requires terminal access to run the bundled offline Node script.

Recommended Layer 5.5 check (after `ygg-pack`, before delivering to SillyTavern): complements `ygg check` by mounting the real release JSON read-only (`<yggdrasill-repo>/adapter/dist/<name>.json` or `<cwd>/adapter/dist/<name>.json`).

See [Five-Axis Playtest Matrix](references/five-axis-playtest-matrix.md) for D1–D5 criteria, the `mount-card.mjs` template, `eventTreeHealth` metrics, three-way triage examples, optional dual-blind tracks, and redacted report template.

## Thresholds & Redlines

Recommended when any threshold holds: ≥ 200 Worldbook files, ≥ 15 character groups or ≥ 50 events, multi-worldline or long-span timeline, or flagship public release.

1. **100% read-only**: Never modify `worldbook/`, `card.yaml`, `yggdrasill.yaml`, `appearance/` (or legacy `世界书/`, `卡面.yaml`, `外观/`), or the packaged JSON. Capture `snapshotHashes` at start and end to assert identical `rootSha256`. Route card fixes to `ygg-edit`, theme fixes to `ygg-theme`.
2. **Mount the real artifact**: Extract the embedded script and Worldbook via `scripts/mount-card.mjs` so you test exactly what players import.
3. **Severity × ownership triage**: Label every finding `P0`/`P1`/`P2` and **A** (card defect — fix now), **B** (reasonable source-card boundary — document), or **C** (engine/protocol issue — file upstream).
4. **Redact paths**: Use `<project-dir>`, `<packaged-card>`, and `<temp-dir>` placeholders in reports.

## Steps

1. **Quick probe**: Run the zero-dependency script (pass actual path from external `cwd`) for manifest data, default profiles, disable baseline, and `eventTreeHealth`:
   ```sh
   node <ygg-playtest-skill-dir>/scripts/mount-card.mjs <packaged-card-json> --probe [--disable-group <protagonistID>] --json
   ```
   Lock the opening `rootSha256` with `snapshotHashes`. Review all five `eventTreeHealth` metrics (`confirmStrategyCounts`/`autoConfirmRatio`, `compoundNameIds`, `multiCategoryBranchEvents`, `coreParticipantHealth`, `zeroChangeLeafEvents`) under A/B/C triage.
   - Done when: `sha256`, `esmSha256`, mount mode, fingerprints, `defaultProfiles`, `eventTreeHealth`, disable stats, and starting `rootSha256` are logged.
2. **Build 2 adversarial scripts covering D1–D5**: D1 default-stage spoilers, D2 hijacking high-risk turning points, D3 multi-year free-play budget curve, D4 disabling core protagonist & ghost-reference audit.
   D5 covers real opening UI + 15–30 state-sync adversarial replies + crowded-scene budget + `bundle.themes` check (dual-blind tracks optional in multi-model setups).
   - Done when: Scripts/fixtures live in `<temp-dir>` with quantitative assertions for every axis.
3. **Run offline & verify hashes**: Use `mountCard`/`snapshotHashes`/`probeCard`, drive `host.pushResponse(...)`, call `cleanup()`, and assert end `fileCount` and `rootSha256` match start.
4. **Deliver redacted triage report**: Use the template in the reference doc for read-only proof, D1–D5 table, and `P0–P2 × A/B/C` list.

**Exit gate**: Start/end `rootSha256` match, all findings triaged and path-redacted, and zero unresolved A-class P0/P1 issues.
