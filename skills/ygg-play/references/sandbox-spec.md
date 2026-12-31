# Zero-Preset Spec & Parameter Reference

Save the spec as UTF-8 JSON and run `ygg play sandbox-init <saveId> --spec spec.json` (or `node <yggdrasill-repo>/cli/ygg.mjs play ...` when off `PATH`). Only `开局时间` is required at top level.

```json
{
  "标题": "灰港",
  "纪年": {"前缀": "新历", "年位数": 4, "月数": 12, "每月天数": 30},
  "开局时间": "新历1892年10月14日",
  "世界概况": {"背景概况": "一座雾气常年停在水面上的港城。"},
  "扮演准则": {"基调与文风": "以可感知的现场细节推进叙事。"},
  "开场白": "雨水沿着事务所的铜招牌滴落。",
  "初始地点": [
    {"id": "灰港城", "类型": "城镇", "概况": "商船在潮湿的码头进出。"},
    {"id": "事务所", "上级": "灰港城", "类型": "场所", "概况": "临街窄楼的二层。"}
  ],
  "初始势力": [{"id": "港务处", "类型": "官方", "概况": "负责核对往来的船只。"}],
  "初始装备": [{"id": "黄铜怀表", "类型": "器物", "说明": "表盖内刻有模糊缩写。", "唯一": true}],
  "初始角色": [{
    "id": "林恩", "显示名": "林恩", "别名": ["老林"], "性别": "男", "种族": "人类",
    "出身": "在灰港开旧书店。", "体型或外貌": "身形清瘦，略微驼背。",
    "体貌特征": ["圆框眼镜"], "穿着习惯": ["穿灰呢马甲。"], "初始所在": "灰港城",
    "核心身份": ["旧书店掌柜"], "行为准则": ["先打听来意。", "认得的客人可以赊账。"],
    "价值优先": ["平安", "家业"], "自称与称呼": "称熟客为老朋友。",
    "通用反应": [{"情境": "盘问", "表现": "先低头整理书页。"}, {"情境": "到货", "表现": "逐本记账。"}],
    "表现禁区": ["不当众议论客人的私事。"]
  }],
  "玩家": {
    "模式": "自建",
    "档案": {"姓名": "沈砚", "出身": "原是港务处文书。", "稳定体貌": {"体型": "瘦高。"}},
    "自定义装备": [{"名称": "记事本", "说明": "常用来登记日期和船名。", "状态": "完好", "位置": "外套内袋"}],
    "自定义技能": [{"名称": "账目核对", "说明": "善于沿日期与船名复核往来记录。"}]
  },
  "初始场景": {"地标": "事务所", "场景": "二楼窗边", "在场": []},
  "扮演偏好": {
    "textNorms": "inherit",
    "textNormsCustom": "",
    "turnOptions": true,
    "turnOptionsMode": "text",
    "style": {"mode": "custom", "preset": "克制悬疑", "custom": "对话简洁，重视环境细节", "pov": "第二人称", "length": "约 1000 字"},
    "narratorPersona": {"enabled": false, "preset": "", "name": "", "role": "", "traits": "", "voice": ""}
  }
}
```

- **Calendar & defaults**: Defaults to prefix `纪元`, 4 year digits, 12 months × 30 days (variable month lengths use an int array matching `月数`). `世界概况` and `扮演准则` accept string or map. Default location types: 区域/城镇/建筑/场所/荒野; faction: 组织/家族/官方/民间; equipment: 武器/防具/器物/消耗品.
- **`扮演偏好` key compatibility**: Preferred top-level key is `扮演偏好` (stored in `session.json` only, never `世界书/`). Fields `textNorms` (default `"inherit"`), `style.mode` (`"inherit"`/`"off"`/`"custom"`), and `narratorPersona.preset` degrade cleanly on older saves. For legacy `1.0.3` engines, synonym key `游玩偏好` or `--prefs` / `ygg play config` also work.
- **Custom player constraints**: `稳定体貌` allows only `发色发型`, `瞳色`, `体型`, `特征`. Omit `自定义装备`/`自定义技能` when empty (do not pass `[]`). Roleplay mode uses `{"模式":"扮演","扮演角色组":"林恩"}`.
- **Initial character profile tips**: Write positive speech samples and habits directly (avoid describing unwanted tones that trigger reverse priming). Start each `表现禁区` item with a single `不` (no double negatives). Keep `角色印象` under 600 chars, and omit numeric levels that conflict with stat-less agreements.

## `card-init` & `config` Flag Reference

Verify full flags with `ygg play card-init --help` / `ygg play config --help`:

| Command | Common Flags |
|---|---|
| `ygg play card-init <saveId> --source <source>` | `--plan <ID>`, `--worldline <ID>`, `--time <date>`, `--roleplay <groupID>` or `--player-spec <json>`, `--prefs <json-or-file>`, `--living` (copy writable Worldbook for dynamic entries), `--force` |
| `ygg play config <saveId>` | `--text-norms <inherit\|off\|builtin\|preset>`, `--text-norms-custom <text>`, `--clear-text-norms`, `--options on\|off`, `--options-mode text\|native`, `--style-mode inherit\|off\|custom`, `--style <text>`, `--style-preset <preset>`, `--pov <pov>`, `--length <length>`, `--clear-style`, `--narrator on\|off`, `--narrator-preset <preset>`, `--narrator-name <name>`, `--narrator-role <role>`, `--narrator-traits <traits>`, `--narrator-voice <voice>`, `--clear-narrator`, `--living on\|off`, `--prefs <json-or-file>` |

> Note: `ygg play config` atomically updates `session.json` only and is never blocked by `pending`. `--living on` works only on saves with a copied writable Worldbook; passing it on a read-only external mount exits `2` (`stage: "preferences"`) — use `card-init --living` instead. `--clear-*` flags are mutually exclusive with their sibling setters and matching keys in `--prefs`.

## `<project>/规范/` Preset Pool, Three-Tier Inheritance & `ygg norms`

`规范/` sits sibling to `世界书/` and `小说/` without affecting the Worldbook hash or the 66-file package fingerprint:

```text
<project>/规范/
├── 配置.yaml              # Shared defaults: { 文本规范: 关闭|内置默认|<preset>, 文风: 不限定|<preset> }
├── 文本规范/<preset>.md   # Opt Frontmatter: 标题 / 简介
├── 文风/<preset>.md       # Opt Frontmatter: 标题 / 简介 / 人称 / 篇幅
└── 旁白/<preset>.md       # Opt Frontmatter: 称呼 / 身份 / 性格立场 / 口吻
```

- **9 built-in read-only presets**: 1 text norm (`内置默认`), 6 style presets (`冷峻简练`, `轻对话感`, `电影感慢节奏`, `古风古典`, `克制悬疑`, `轻松群像`), and 2 narrator demos (`客观史官`, `场外吐槽役`).
- **Three-tier inheritance**: `规范/配置.yaml` holds project defaults; `session.json` `textNorms: "inherit"` / `style.mode: "inherit"` follow them (specific preset, `off`, or `custom` overrides per save). Writing uses `支线.yaml` → `书目.yaml` → `规范/配置.yaml`.

| Action | Syntax |
|---|---|
| `list` | `ygg norms list [project] [--category <文本规范\|文风\|旁白>] [--json]` |
| `show` | `ygg norms show [project] <category> <name> [--raw] [--json]` |
| `save` | `ygg norms save [project] <category> <name> (--file <file> \| --content <text>) [--title <title>] [--summary <summary>] [--force] [--json]` |
| `delete` | `ygg norms delete [project] <category> <name> [--json]` (built-ins read-only; deleting a bound preset resets defaults) |
| `use` | `ygg norms use [project] [--text-norms <关闭\|内置默认\|preset>] [--style <不限定\|preset>] [--json]` |
| `import-st` | `ygg norms import-st [project] --file <preset.json> [--all] [--category <文本规范\|文风\|旁白>] [--name <name>] [--title <title>] [--summary <summary>] [--prompt-only] [--save] [--force] [--json]` |

> Categories also accept `text-norms` / `style` / `narrator`. Reserved names (`关闭`, `off`, `inherit`, `跟随作品默认`, `不限定`, `builtin`, `内置默认`, `none`, `follow`) are forbidden for custom presets; symlinks and path traversal are rejected. Requires `Yggdrasill >= 1.2.0`.

## Quick-Converting Standard SillyTavern Cards

When `ygg play inspect <source>` returns `kind: "sillytavern"`, distill `cardCore`, `greetings`, and `lorebook` into `spec.json`:

- **Field mapping**: `card.name` → `标题`; `description`/`personality`/`scenario`/constant lore → `世界概况` & `初始角色`; valid style from `system_prompt`/`post_history_instructions` → `扮演准则`; `first_mes` or selected `alternate_greetings` → `开场白` & `初始场景`; core enabled `lorebook` → initial locations/factions/equipment/characters (leave the rest for dynamic expansion).
- **Strip fragments**: Remove HTML panels/scripts (`<style>`, `<div>`, `<table>`, `<details>`, `<script>`), EJS (`<% ... %>`, `getvar`, `setvar`, `getwi`), MVU (`<UpdateVariable>`, `[InitVar]`, `_.set`, `stat_data`), TavernHelper, and regex shells. Replace `{{user}}`/`{{char}}` with natural nouns or character names.
- **Fill start date**: Confirm opening date and play mode with the player (or propose a valid date) before running `sandbox-init`.
