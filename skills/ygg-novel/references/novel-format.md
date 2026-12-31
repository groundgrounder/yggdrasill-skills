# Novel Directory & Chapter Format

Aligned with [`docs/参考/小说.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/参考/小说.md), defining the `<project>/novel/` layout, natural sorting rules, metadata files, all 14 chapter YAML Frontmatter fields, and author beat comment handling. Legacy Chinese layout (`小说/`, `规范/`, `世界书/`) remains 100% compatible; never mix English and Chinese directories or keys in the same project.

## Standard Layout

Both `novel/` and `guidelines/` sit at the project root, sibling to `worldbook/`. `ygg check` and `ygg pack` read only `worldbook/` and `yggdrasill.yaml`, never touching `novel/` or `guidelines/` — so Worldbook hash and the SillyTavern package fingerprint remain unchanged.

```text
<project>/
├── worldbook/                     # Deterministic lore & causal event tree
├── guidelines/                    # Optional creative-guidelines preset pool (shared by Roleplay & Writing)
│   ├── config.yaml                # { writing_rules: off|builtin|<preset>, style: unrestricted|<preset>, narrator: off|<preset> }
│   ├── rules/<preset>.md          # Custom text norms (opt Frontmatter: title / summary)
│   ├── styles/<preset>.md         # Custom style preset (opt Frontmatter: title / summary / pov / length)
│   └── narrators/<preset>.md      # Custom narrator persona (Roleplay only; opt: name / identity / personality / tone)
└── novel/
    ├── book.yaml                  # Optional book metadata, norms bindings & sort overrides (legacy 书目.yaml)
    ├── chapters/                  # Initial storyline manuscript (volumes, single files, or multi-scene chapter dirs)
    │   ├── vol-01-opening/
    │   │   ├── 001-first-sigh.md
    │   │   └── 002-oath/
    │   │       ├── chapter.yaml   # Optional chapter metadata & scene sort overrides
    │   │       ├── 01-tavern.md
    │   │       └── 02-garden.md
    │   └── 003-standalone.md
    ├── branches/                  # Branching storylines (legacy 番外/)
    │   └── <branchID>/
    │       ├── branch.yaml        # Branch metadata & historical choice overrides (legacy 支线.yaml)
    │       └── 001-branch-open.md
    └── notes/                     # Optional outlines, foreshadowing notes (excluded from export)
```

## Filesystem Natural Order

Folders and files sort by **natural numeric order + code-point order** (`001` < `002` < `010`). Adding or deleting `.md` files updates the manuscript automatically with no separate index file.

When an optional `order` (legacy `排序`) list appears in `book.yaml`, `volume.yaml`, `chapter.yaml`, or `branch.yaml`, listed items appear first in that order and unlisted files append naturally afterward.

## Metadata Files

### `book.yaml` (Optional; Legacy `书目.yaml`)

| Field | Legacy Alias | Description |
|---|---|---|
| `title` | `书名` | Book title (used as main heading and EPUB `dc:title`) |
| `author` | `作者` | Author name (byline and EPUB `dc:creator`) |
| `synopsis` | `简介` | Synopsis |
| `default_style` | `默认文风` | Free-form style notes layered alongside any `style` preset |
| `writing_rules` | `文本规范` | Optional book-level text norms: `inherit` (default) / `off` / `builtin` / `<preset>` |
| `style` | `文风预设` | Optional book-level style preset: `inherit` (default) / `unrestricted` / `<preset>` |
| `export` | `导出` | Export config, e.g., `{formats: [md, txt, epub], language: en}` |
| `order` | `排序` | Optional sort override list |

### `branches/<branchID>/branch.yaml` (Legacy `番外/<branchID>/支线.yaml`)

| Field | Legacy Alias | Description |
|---|---|---|
| `title` | `标题` | Branch display title |
| `synopsis` | `简介` | Premise and background |
| `base_worldline` | `基准世界线` | Target worldline ID |
| `base_time` | `基准时间` | Default time anchor (valid per `worldbook/settings/calendar.yaml`) |
| `anchor_event` | `锚点事件` | Single event ID or list |
| `history_choices` | `历史选择` | Map `{<eventID>: <branchID\|not_occurred>}` applied on sealing/What-If |
| `order` | `排序` | Optional branch chapter sort list |
| `writing_rules` | `文本规范` | Optional branch override: `inherit` / `off` / `builtin` / `<preset>` |
| `style` | `文风预设` | Optional branch override: `inherit` / `unrestricted` / `<preset>` |
| `default_style` | `默认文风` | Optional branch free-form style notes |

> Three-tier inheritance: `branch.yaml` → `book.yaml` → `guidelines/config.yaml` (defaults: `writing_rules: off`, `style: unrestricted`). Manage bindings with `ygg novel config` and preset pools with `ygg norms` (`Yggdrasill >= 1.2.0`).

## Chapter YAML Frontmatter (All 14 Fields, All Optional)

Plain `.md` files without Frontmatter also parse cleanly:

| Field | Legacy Alias | Type | Default | Description |
|---|---|---|---|---|
| `title` | `标题` | String | Filename minus numeric prefix | Chapter or scene title |
| `status` | `状态` | String | `draft` | Suggested: `draft` / `polishing` / `final` (custom allowed) |
| `synopsis` | `梗概` | String | Empty | Chapter synopsis used as continuity anchor |
| `time` | `时间` | Date string | Inherit branch/anchor/opening | Chapter time anchor matching `settings/calendar.yaml` |
| `worldline` | `世界线` | String | Inherit branch/default | Worldline ID |
| `location` | `地点` | String | None | Landmark ID registered in `worldbook/locations/` |
| `scene` | `场景` | String | Same as `location` | Specific scene phrase under landmark |
| `pov` | `视角` | String | None (omniscient) | POV character group ID; hides non-POV secrets |
| `cast` | `出场` | List | `[]` | Present character group IDs |
| `anchor_event` | `锚点事件` | String or list | `[]` | Already-occurred events anchoring this chapter |
| `target_event` | `目标事件` | String or list | `[]` | Target events this chapter aims to advance |
| `narrative_order` | `叙事顺序` | String | `chronological` | `chronological` / `flashback` / `intercut` (flashbacks exempt from backward-time warning) |
| `source_save` | `来源存档` | Map | None | Adaptation trace: `{save_id: <saveId>, turns: [start, end]}` |
| `synced` | `已记账` | Bool | `false` | Set `true` after `sync-apply` writes back into `worldbook/` |

## Author Beat Comments

HTML comments `<!-- ... -->` hold author beat notes:
- Preserved and injected during `ygg novel context` to guide drafting and revision;
- Automatically stripped during word counting (`countNovelWords`) and export (`md` / `txt` / `epub`).
