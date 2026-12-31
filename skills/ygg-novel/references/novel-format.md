# Novel Directory & Chapter Format

Aligned with [`docs/参考/小说.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/参考/小说.md), defining the `<project>/小说/` layout, natural sorting rules, metadata files, all 14 chapter YAML Frontmatter fields, and author beat comment handling.

## Standard Layout

Both `小说/` and `规范/` sit at the project root, sibling to `世界书/`. `ygg check` and `ygg pack` read only `世界书/` and `yggdrasill.yaml`, never touching `小说/` or `规范/` — so Worldbook hash and the 66-file SillyTavern package fingerprint remain unchanged.

```text
<project>/
├── 世界书/                        # Deterministic lore & causal event tree
├── 规范/                          # Optional creative-guidelines preset pool (shared by Roleplay & Writing)
│   ├── 配置.yaml                  # Project defaults: { 文本规范: 关闭|内置默认|<preset>, 文风: 不限定|<preset> }
│   ├── 文本规范/<preset>.md       # Custom text norms (opt Frontmatter: 标题 / 简介)
│   ├── 文风/<preset>.md           # Custom style preset (opt Frontmatter: 标题 / 简介 / 人称 / 篇幅)
│   └── 旁白/<preset>.md           # Custom narrator persona (Roleplay only; opt: 称呼 / 身份 / 性格立场 / 口吻)
└── 小说/
    ├── 书目.yaml                  # Optional book metadata, norms bindings & sort overrides
    ├── 正文/                      # Initial storyline manuscript (volumes, single files, or multi-scene chapter dirs)
    │   ├── 第01卷-乱世初起/
    │   │   ├── 001-榜前长叹.md
    │   │   └── 002-桃园结义/
    │   │       ├── 章节.yaml      # Optional chapter metadata & scene sort overrides
    │   │       ├── 01-酒肆相遇.md
    │   │       └── 02-桃园结盟.md
    │   └── 003-短篇直放章.md
    ├── 番外/                      # Branching storylines
    │   └── <branchID>/
    │       ├── 支线.yaml          # Branch metadata & historical choice overrides
    │       └── 001-支线开篇.md
    └── 笔记/                      # Optional outlines, foreshadowing notes (excluded from export)
```

## Filesystem Natural Order

Folders and files sort by **natural numeric order + code-point order** (`001` < `002` < `010`). Adding or deleting `.md` files updates the manuscript automatically with no separate index file.

When an optional `排序` list appears in `书目.yaml`, `卷.yaml`, `章节.yaml`, or `支线.yaml`, listed items appear first in that order and unlisted files append naturally afterward.

## Metadata Files

### `书目.yaml` (Optional)

| Field | Description |
|---|---|
| `书名` | Book title (used as main heading and EPUB `dc:title`) |
| `作者` | Author name (byline and EPUB `dc:creator`) |
| `简介` | Synopsis |
| `默认文风` | Free-form style notes layered alongside any `文风预设` |
| `文本规范` | Optional book-level text norms: `跟随作品默认` (default) / `关闭` / `内置默认` / `<preset>` (inherits `支线.yaml` → `书目.yaml` → `规范/配置.yaml`) |
| `文风预设` | Optional book-level style preset: `跟随作品默认` (default) / `不限定` / `<preset>` |
| `导出` | Export config, e.g., `{格式: [md, txt, epub], 语言: zh-CN}` |
| `排序` | Optional sort override list |

### `番外/<branchID>/支线.yaml`

| Field | Description |
|---|---|
| `标题` | Branch display title |
| `简介` | Premise and background |
| `基准世界线` | Target worldline ID |
| `基准时间` | Default time anchor (valid per `世界书/设定/纪年.yaml`) |
| `锚点事件` | Single event ID or list |
| `历史选择` | Map `{<eventID>: <branchID|未发生>}` applied on sealing/What-If |
| `排序` | Optional branch chapter sort list |
| `文本规范` | Optional branch override: `跟随作品默认` / `关闭` / `内置默认` / `<preset>` |
| `文风预设` | Optional branch override: `跟随作品默认` / `不限定` / `<preset>` |
| `默认文风` | Optional branch free-form style notes |

> Three-tier inheritance: `支线.yaml` → `书目.yaml` → `规范/配置.yaml` (defaults: `文本规范: 关闭`, `文风: 不限定`). Manage bindings with `ygg novel config` and preset pools with `ygg norms` (`Yggdrasill >= 1.2.0`).

## Chapter YAML Frontmatter (All 14 Fields, All Optional)

Plain `.md` files without Frontmatter also parse cleanly:

| Field | Type | Default | Description |
|---|---|---|---|
| `标题` | String | Filename minus numeric prefix | Chapter or scene title |
| `状态` | String | `草稿` | Suggested: `草稿` / `润色` / `定稿` (custom allowed) |
| `梗概` | String | Empty | Chapter synopsis used as continuity anchor |
| `时间` | Date string | Inherit branch/anchor/opening | Chapter time anchor matching `设定/纪年.yaml` |
| `世界线` | String | Inherit branch/default | Worldline ID |
| `地点` | String | None | Landmark ID registered in `世界书/地点/` |
| `场景` | String | Same as `地点` | Specific scene phrase under landmark |
| `视角` | String | None (omniscient) | POV character group ID; hides non-POV secrets |
| `出场` | List | `[]` | Present character group IDs |
| `锚点事件` | String or list | `[]` | Already-occurred events anchoring this chapter |
| `目标事件` | String or list | `[]` | Target events this chapter aims to advance |
| `叙事顺序` | String | `顺叙` | `顺叙` / `倒叙` / `插叙` (flashbacks exempt from backward-time warning) |
| `来源存档` | Map | None | Adaptation trace: `{存档ID: <saveId>, 楼层: [start, end]}` |
| `已记账` | Bool | `false` | Set `true` after `sync-apply` writes back into `世界书/` |

## Author Beat Comments

HTML comments `<!-- ... -->` hold author beat notes:
- Preserved and injected during `ygg novel context` to guide drafting and revision;
- Automatically stripped during word counting (`countNovelWords`) and export (`md` / `txt` / `epub`).
