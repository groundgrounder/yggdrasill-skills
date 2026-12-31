# Zero-Preset Spec & Parameter Reference

Save the spec as UTF-8 JSON and run `ygg play sandbox-init <saveId> --spec spec.json` (or `node <yggdrasill-repo>/cli/ygg.mjs play ...` when off `PATH`). Only `start_time` (legacy `开局时间`) is required at top level.

```json
{
  "title": "Ashport",
  "calendar": {"prefix": "AR", "year_digits": 4, "months": 12, "days_per_month": 30, "format": "iso"},
  "start_time": "AR1892-10-14",
  "overview": {"background": "A foggy harbor city built on tidal pilings."},
  "roleplay_rules": {"tone": "Advance narration through grounded sensory detail."},
  "greeting": "Rainwater drips along the brass sign outside the office.",
  "initial_locations": [
    {"id": "ashport", "type": "town", "summary": "Merchant ships work the damp quays."},
    {"id": "office", "parent": "ashport", "type": "site", "summary": "Second floor above a narrow lane."}
  ],
  "initial_factions": [{"id": "harbor_office", "type": "official", "summary": "Clears incoming vessels."}],
  "initial_equipment": [{"id": "brass_watch", "type": "device", "summary": "Blurred initials inside the lid.", "unique": true}],
  "initial_characters": [{
    "id": "lin_en", "display_name": "Lin En", "aliases": ["Old Lin"], "gender": "male", "species": "human",
    "origin": "Runs a secondhand bookshop in Ashport.", "build": "Lean, slightly stooped.",
    "features": ["round glasses"], "attire": ["Wears a grey wool waistcoat."], "initial_location": "ashport",
    "core_identity": ["bookshop keeper"], "principles": ["Ask a visitor's purpose first."],
    "values": ["safety", "livelihood"], "self_and_address": "Calls regulars old friend.",
    "general_reactions": [{"questioned": "Smooths open pages before answering."}],
    "taboos": ["Never discuss a customer's private debts in public."]
  }],
  "player": {
    "mode": "custom",
    "profile": {"name": "Shen Yan", "origin": "Former harbor clerk.", "appearance": {"build": "Tall and spare."}},
    "custom_equipment": [{"name": "ledger", "summary": "Tracks dates and ship names.", "state": "intact", "position": "coat pocket"}],
    "custom_skills": [{"name": "auditing", "summary": "Cross-checks manifests by date and vessel."}]
  },
  "initial_scene": {"location": "office", "scene": "by the second-floor window", "present": []},
  "preferences": {
    "textNorms": "inherit",
    "textNormsCustom": "",
    "turnOptions": true,
    "turnOptionsMode": "text",
    "style": {"mode": "custom", "preset": "克制悬疑", "custom": "Crisp dialogue, tactile atmosphere", "pov": "second person", "length": "~1000 chars"},
    "narratorPersona": {"enabled": false, "preset": "", "name": "", "role": "", "traits": "", "voice": ""}
  }
}
```

- **Calendar & defaults**: New projects default to ISO format (`prefix`, `year_digits`, `months`, `days_per_month`; variable month lengths use an int array matching `months`). Legacy Chinese keys (`纪年`, `开局时间`, `世界概况`, `扮演准则`, `扮演偏好`/`游玩偏好`, `中平001年04月02日`, etc.) stay compatible.
- **Preferences key compatibility**: Stored in `session.json` only, never `worldbook/`. Fields `textNorms` (default `"inherit"`), `style.mode` (`"inherit"`/`"off"`/`"custom"`), and `narratorPersona.preset` degrade cleanly on older saves.
- **Custom player constraints**: `appearance` allows only `hair`, `eyes`, `build`, `features`. Omit `custom_equipment`/`custom_skills` when empty. Roleplay mode uses `{"mode": "roleplay", "character_group_id": "lin_en"}`.
- **Initial character profile tips**: Write positive speech samples and habits directly. Start each `taboos` item with Chinese `不` or an English negative prefix (`never`, `do not`, `avoid`, etc.). Keep `persona.txt` under 600 chars, and omit numeric levels that conflict with stat-less agreements.

## `card-init` & `config` Flag Reference

Verify full flags with `ygg play card-init --help` / `ygg play config --help`:

| Command | Common Flags |
|---|---|
| `ygg play card-init <saveId> --source <source>` | `--plan <ID>`, `--worldline <ID>`, `--time <date>`, `--roleplay <groupID>` or `--player-spec <json>`, `--prefs <json-or-file>`, `--living` (copy writable Worldbook for dynamic entries), `--force` |
| `ygg play config <saveId>` | `--text-norms <inherit\|off\|builtin\|preset>`, `--text-norms-custom <text>`, `--clear-text-norms`, `--options on\|off`, `--options-mode text\|native`, `--style-mode inherit\|off\|custom`, `--style <text>`, `--style-preset <preset>`, `--pov <pov>`, `--length <length>`, `--clear-style`, `--narrator on\|off`, `--narrator-preset <preset>`, `--narrator-name <name>`, `--narrator-role <role>`, `--narrator-traits <traits>`, `--narrator-voice <voice>`, `--clear-narrator`, `--living on\|off`, `--prefs <json-or-file>` |

> Note: `ygg play config` atomically updates `session.json` only and is never blocked by `pending`. `--living on` works only on saves with a copied writable Worldbook; passing it on a read-only external mount exits `2` (`stage: "preferences"`) — use `card-init --living` instead. `--clear-*` flags are mutually exclusive with their sibling setters and matching keys in `--prefs`.

## `<project>/guidelines/` Preset Pool, Three-Tier Inheritance & `ygg norms`

`guidelines/` (legacy `规范/`) sits sibling to `worldbook/` and `novel/` without affecting the Worldbook hash or package fingerprint:

```text
<project>/guidelines/
├── config.yaml            # { writing_rules: off|builtin|<preset>, style: unrestricted|<preset>, narrator: off|<preset> }
├── rules/<preset>.md      # Opt Frontmatter: title / summary
├── styles/<preset>.md     # Opt Frontmatter: title / summary / pov / length
└── narrators/<preset>.md  # Opt Frontmatter: name / identity / personality / tone
```

- **9 built-in read-only presets**: 1 text norm (`builtin` / `内置默认`), 6 style presets (`冷峻简练`, `轻对话感`, `电影感慢节奏`, `古风古典`, `克制悬疑`, `轻松群像`), and 2 narrator demos (`客观史官`, `场外吐槽役`).
- **Three-tier inheritance**: `guidelines/config.yaml` holds project defaults; `session.json` `textNorms: "inherit"` / `style.mode: "inherit"` follow them (specific preset, `off`, or `custom` overrides per save). Writing uses `branch.yaml` → `book.yaml` → `guidelines/config.yaml`.

| Action | Syntax |
|---|---|
| `list` | `ygg norms list [project] [--category <rules\|styles\|narrators>] [--json]` |
| `show` | `ygg norms show [project] <category> <name> [--raw] [--json]` |
| `save` | `ygg norms save [project] <category> <name> (--file <file> \| --content <text>) [--title <title>] [--summary <summary>] [--force] [--json]` |
| `delete` | `ygg norms delete [project] <category> <name> [--json]` (built-ins read-only; deleting a bound preset resets defaults) |
| `use` | `ygg norms use [project] [--text-norms <off\|builtin\|preset>] [--style <unrestricted\|preset>] [--json]` |
| `import-st` | `ygg norms import-st [project] --file <preset.json> [--all] [--category <rules\|styles\|narrators>] [--name <name>] [--title <title>] [--summary <summary>] [--prompt-only] [--save] [--force] [--json]` |

> Categories also accept legacy Chinese names (`文本规范` / `文风` / `旁白`) and `text-norms` / `style` / `narrator`. Reserved names (`off`, `inherit`, `unrestricted`, `builtin`, `none`, `follow`, and Chinese equivalents) are forbidden for custom presets; symlinks and path traversal are rejected. Requires `Yggdrasill >= 1.2.0`.

## Quick-Converting Standard SillyTavern Cards

When `ygg play inspect <source>` returns `kind: "sillytavern"`, distill `cardCore`, `greetings`, and `lorebook` into `spec.json`:

- **Field mapping**: `card.name` → `title`; `description`/`personality`/`scenario`/constant lore → `overview` & `initial_characters`; valid style from `system_prompt`/`post_history_instructions` → `roleplay_rules`; `first_mes` or selected `alternate_greetings` → `greeting` & `initial_scene`; core enabled `lorebook` → initial locations/factions/equipment/characters (leave the rest for dynamic expansion).
- **Strip fragments**: Remove HTML panels/scripts (`<style>`, `<div>`, `<table>`, `<details>`, `<script>`), EJS (`<% ... %>`, `getvar`, `setvar`, `getwi`), MVU (`<UpdateVariable>`, `[InitVar]`, `_.set`, `stat_data`), TavernHelper, and regex shells. Replace `{{user}}`/`{{char}}` with natural nouns or character names.
- **Fill start date**: Confirm opening date and play mode with the player (or propose a valid ISO date) before running `sandbox-init`.
