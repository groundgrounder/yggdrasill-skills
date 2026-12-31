---
name: ygg-entries
description: Create and organize atomic public entries for locations, factions, skills, equipment, and custom libraries, one object per file.
---

# Public Entries

Worldbuilding Layer 2: populate public entry libraries according to `世界书/设定/条目库.yaml`, `能力.yaml`, and `作者资料/通读/世界体系汇总.yaml`. See [Entries & Redlines](references/entries-and-redlines.md) for layout rules, hidden `技能/` requirements, and complete redlines.

## Steps

1. **Place libraries directly under `世界书/` root**: One item, skill, location, or faction per `.txt` (filename equals ID, matching `{lib}ID` inside).
   - `按上下级` (mandatory for `地点`): Every subdirectory requires a same-named instance `.txt`. When `上级类型` is declared, only types mapped to `[]` may sit at library root. Locations also support optional built-in spatial fields (`坐标`, `独立空间`, `通道`, `底图`); delegate scale, distance checks, and SVG basemaps to `ygg-map`.
   - `按种类`: Directory depth must equal the length of `分级`; each folder name matches the field value.
   - `技能/`: Every skill must match **exact 1** rule in `设定/能力.yaml` `技能可用`. Rules using `等级门槛` make `键字段` and `等级字段` hidden required fields.
2. **Factor shared traits into same-named guides (≤ 300 chars)**: Shared class rules go in the root or category same-named `.txt`; individual entries describe only their differences. Both guides and `按上下级` same-named instances are checked against the 11 `文本.系统视角` terms and 300-char budget.
3. **Describe the object itself**: Mark one-of-a-kind gear with `唯一: true` (do not declare `唯一` in `条目库.yaml`). Leave former/current owners to events and scene updates.
4. **Verify each entry**: Single addressable object, no session-state leaks, none of the 25 banned terms, no em-dashes or standalone wrapper tags, no newlines inside single-line fields.

**Done when**: Every location, faction, skill, and equipment ID needed by Layer 3 exists on disk and complies with all rules above.

## Exit Gate

- `ygg check <worldbook-dir> --static-only` returns 0 errors (use `node <yggdrasill-repo>/cli/ygg.mjs ...` if off `PATH`).

Report: entry counts per library + check result + next step (`ygg-skeleton`).
