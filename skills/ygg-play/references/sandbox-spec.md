# 零预设开局规格与参数速查

用 UTF-8 JSON 保存规格后执行 `ygg play sandbox-init <saveId> --spec spec.json`（未入 `PATH` 时用 `node <世界树仓库>/cli/ygg.mjs play ...`）。以下顶层结构中仅 `开局时间` 必填。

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

- **纪年与基础字段**：缺省为 `纪元`、4 位年份、12 月、每月 30 天（月日两位数，逐月长短可用与 `月数` 等长的数组）。`世界概况` 与 `扮演准则` 可用字符串或映射；地点类型默认含区域/城镇/建筑/场所/荒野，势力含组织/家族/官方/民间，装备含武器/防具/器物/消耗品。
- **`扮演偏好` 键兼容性**：首选顶层键 `扮演偏好`，仅写入 `session.json` 而不写入 `世界书/`；新字段 `textNorms`（缺省 `"inherit"`，跟随 `规范/配置.yaml`）、`style.mode`（`"inherit"` / `"off"` / `"custom"`）与 `narratorPersona.preset` 对缺字段旧存档自动平滑兼容，未配置 `规范/` 时行为与既有存档一致。兼容 `1.0.3` 旧引擎时可用同义键 `游玩偏好`，或直接改用 `--prefs <json或文件>` 与 `ygg play config <saveId>` 绕过键名差异。
- **自建玩家约束**：`稳定体貌` 仅允许 `发色发型`、`瞳色`、`体型`、`特征` 四键；无 `自定义装备` 或 `自定义技能` 时直接省略对应键（避免传空数组 `[]`）；也可填 `{"模式":"扮演","扮演角色组":"林恩"}`。
- **初始角色建档要点**：直接写正面说话样例与行为习惯（避免把想回避的反面腔调或动作写进人设触发反向激活）；`表现禁区` 每项用单「不」开头（如 `不用小名`，避免双重否定）；角色印象精炼控制在 600 字内，与「纯体感无面板」等约定冲突的数字等级不写入档案。

## `card-init` 与 `config` 常用参数速查

完整参数以 `ygg play card-init --help` / `ygg play config --help` 为准。

| 命令 | 常用参数 |
|---|---|
| `ygg play card-init <saveId> --source <来源>` | `--plan <ID>`, `--worldline <ID>`, `--time <纪年>`, `--roleplay <角色组ID>` 或 `--player-spec <json>`, `--prefs <json或文件>`, `--living`（复制独立副本允许动态补条目）, `--force` |
| `ygg play config <saveId>` | `--text-norms <inherit\|off\|builtin\|预设名>`, `--text-norms-custom <文本>`, `--clear-text-norms`, `--options on\|off`, `--options-mode text\|native`, `--style-mode inherit\|off\|custom`, `--style <文本>`, `--style-preset <预设>`, `--pov <人称>`, `--length <篇幅>`, `--clear-style`, `--narrator on\|off`, `--narrator-preset <预设>`, `--narrator-name <称呼>`, `--narrator-role <身份>`, `--narrator-traits <性格立场>`, `--narrator-voice <口吻>`, `--clear-narrator`, `--living on\|off`, `--prefs <json或文件>` |

> 提示：`ygg play config` 仅原子更新 `session.json`，不受未结算 `pending` 阻塞。`--living on` 仅在存档拥有独立 `世界书/` 副本时允许；外挂只读世界书传 `--living on` 会返回退出码 `2`（`stage: "preferences"`），需动态扩写请改用 `card-init --living`。`--clear-text-norms` / `--clear-style` / `--clear-narrator` 均与对应字段参数及 `--prefs` 内同名非空键互斥。

## `<作品目录>/规范/` 多预设池、三级继承与 `ygg norms` 速查

`规范/` 与 `世界书/`、`小说/` 平级存放，不计入 `世界书/` 哈希，也不打入酒馆角色卡包（66 文件运行指纹不变）：

```text
<作品目录>/规范/
├── 配置.yaml              # 作品共用默认：{ 文本规范: 关闭|内置默认|<预设名>, 文风: 不限定|<预设名> }
├── 文本规范/<预设名>.md   # 可选 Frontmatter: 标题 / 简介
├── 文风/<预设名>.md       # 可选 Frontmatter: 标题 / 简介 / 人称 / 篇幅
└── 旁白/<预设名>.md       # 可选 Frontmatter: 称呼 / 身份 / 性格立场 / 口吻
```

- **9 套内置只读预设**：文本规范 1 套（`内置默认`）；文风 6 套（`冷峻简练`、`轻对话感`、`电影感慢节奏`、`古风古典`、`克制悬疑`、`轻松群像`）；旁白示范 2 套（`客观史官`、`场外吐槽役`）。
- **三级继承**：`规范/配置.yaml` 为作品共用默认；扮演存档 `session.json` 的 `textNorms: "inherit"` / `style.mode: "inherit"` 跟随作品默认，设为具体预设名、`off` 或 `custom` 时按本存档独立覆写（写作侧同理为 `支线.yaml` → `书目.yaml` → `规范/配置.yaml`）。

| 命令 | 精确用法 |
|---|---|
| `list` | `ygg norms list [项目目录] [--category <文本规范\|文风\|旁白>] [--json]` |
| `show` | `ygg norms show [项目目录] <分类> <预设名> [--raw] [--json]`（`--raw` 导出可编辑底稿） |
| `save` | `ygg norms save [项目目录] <分类> <预设名> (--file <文件> \| --content <文本>) [--title <标题>] [--summary <简介>] [--force] [--json]` |
| `delete` | `ygg norms delete [项目目录] <分类> <预设名> [--json]`（只读内置不可删；删被绑定项会自动重置默认） |
| `use` | `ygg norms use [项目目录] [--text-norms <关闭\|内置默认\|预设名>] [--style <不限定\|预设名>] [--json]` |
| `import-st` | `ygg norms import-st [项目目录] --file <酒馆预设.json> [--all] [--category <文本规范\|文风\|旁白>] [--name <预设名>] [--title <标题>] [--summary <简介>] [--prompt-only] [--save] [--force] [--json]` |

> 约束：分类参数亦接受 `text-norms` / `style` / `narrator`；禁止使用保留词（`关闭`、`off`、`inherit`、`跟随作品默认`、`不限定`、`builtin`、`内置默认`、`none`、`follow`）作为自定义预设名；拒绝符号链接与路径穿越。`ygg norms` 需 `Yggdrasill >= 1.2.0`。

## 从普通 SillyTavern 角色卡快转规格

`ygg play inspect <来源>` 返回 `kind: "sillytavern"` 时，将拆包内容（`cardCore` / `greetings` / `lorebook` 或 `--out` 目录）提炼为 `spec.json`：

- **字段映射**：`card.name` → `标题`；`description`/`personality`/`scenario`/常驻世界观 → `世界概况` 与 `初始角色`；`system_prompt`/`post_history_instructions` 有效文风 → `扮演准则`；`first_mes` 或选定 `alternate_greetings` → `开场白` 与 `初始场景`；核心启用 `lorebook` → 初始地点/势力/装备/角色（其余留待扮演中动态扩展）。
- **残片剥离**：彻底移除 HTML 状态栏与脚本（`<style>`, `<div>`, `<table>`, `<details>`, `<script>`）、EJS（`<% ... %>`, `getvar`, `setvar`, `getwi`）、MVU（`<UpdateVariable>`, `[InitVar]`, `_.set`, `stat_data`）、TavernHelper 与正则外壳；将 `{{user}}`/`{{char}}` 改为自然称谓或实际角色名。
- **日期补全**：优先与玩家确认开局日期与扮演方式，或拟定符合 `纪年` 的年月日经确认后再执行 `sandbox-init`。
