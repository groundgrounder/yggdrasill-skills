---
name: ygg-entries
description: Create and organize atomic public entries for locations, factions, skills, equipment, and custom libraries, one object per file.
---

# Public Entries

Worldbuilding Layer 2: populate public entry libraries according to `worldbook/settings/libraries.yaml`, `abilities.yaml`, and `author/reading/world-system.yaml`.
See [Entries & Redlines](references/entries-and-redlines.md) for layout rules, hidden `skills/` requirements, and complete redlines.
When editing a legacy Chinese project, keep its original language or migrate first via `ygg migrate --to-english` — never mix English and Chinese directories or keys.

## Steps

1. **Place libraries directly under `worldbook/` root**: One item, skill, location, or faction per `.txt` (filename equals ID, matching `id` inside; `{library}_id` and legacy `{lib}ID` also accepted).
   - `hierarchy` (mandatory for `locations`): Every subdirectory requires a same-named instance `.txt`. When `allowed_parents` is declared, only types mapped to `[]` may sit at library root.
     Locations also support optional built-in spatial fields (`coords`, `isolated_space`, `channels`, `basemap`); delegate scale, distance checks, and SVG basemaps to `ygg-map`.
   - `category`: Directory depth must equal the length of `levels`; each folder name matches the field value.
   - `skills/`: Every skill must match **exact 1** rule in `settings/abilities.yaml` `skill_rules`. Rules using `rank_threshold` make `key_field` and `rank_field` hidden required fields.
2. **Factor shared traits into same-named guides (≤ 300 chars)**: Shared class rules go in the root or category same-named `.txt` (e.g. `locations/locations.txt`, `factions/factions.txt`); individual entries describe only their differences.
   Both guides and `hierarchy` same-named instances are checked against the 11 `文本.系统视角` terms and 300-char budget.
3. **Describe the object itself**: Mark one-of-a-kind gear with `unique: true` (do not declare `unique` in `libraries.yaml`). Leave former/current owners to events and scene updates.
4. **Verify each entry**: Single addressable object, no session-state leaks, none of the 25 banned terms, no em-dashes or standalone wrapper tags, no newlines inside single-line fields.

**Done when**: Every location, faction, skill, and equipment ID needed by Layer 3 exists on disk and complies with all rules above.

## Exit Gate

- `ygg check <worldbook-dir> --static-only` returns 0 errors (use `node <yggdrasill-repo>/cli/ygg.mjs ...` if off `PATH`).

Report: entry counts per library + check result + next step (`ygg-skeleton`).
