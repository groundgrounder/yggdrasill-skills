# Theme Spec & Tokens

Self-contained reference for **Theme Customization** (`ygg-theme`), covering `<project>/appearance/` layout, `theme.yaml` schema, `--ygg-*` CSS variables, 4 built-in bases, DOM hooks, dark/light dialogue recipes, and CSS safety troubleshooting. Legacy Chinese `<project>/外观/` (`主题.yaml`, `样式.css`) remains compatible, but never mix English and Chinese directories, filenames, or keys in one project.

## 1. `<project>/appearance/` Directory Layout

Theme files live at `<project>/appearance/` (isolated from `<project>/worldbook/`). Discovery order:

1. `<project>/appearance/theme.yaml` (single-theme root; legacy `主题.yaml`);
2. First-level subfolders of `<project>/appearance/` (code-point order) containing `theme.yaml` (multi-theme layout).

```text
<project>/
├── worldbook/              # Runtime Worldbook only — no themes here
├── card.yaml
└── appearance/             # Legacy alias: 外观/ (do not coexist!)
    ├── theme.yaml          # Layout A: single theme (legacy: 主题.yaml)
    ├── theme.css           # Optional, auto-discovered (legacy: 样式.css)
    └── <subtheme-dir>/     # Layout B: multi-theme
        ├── theme.yaml
        └── theme.css
```

**CSS discovery order per theme folder**:
1. Explicit `css_file` (legacy `cssFile` / `样式文件`; plain sibling filename — no `/`, `\`, `.`, `..`; missing fails; specifying more than one alias errors);
2. Otherwise `theme.css` (or legacy `样式.css`; having both errors);
3. Any inline `css` (legacy `样式`) appends after the file; combined UTF-8 size must be ≤ 64 KB.

> Security: all theme files must be valid UTF-8 regular files (no symlinks) strictly within `<project>/appearance/`. Coexisting `appearance/` + `外观/`, `theme.yaml` + `主题.yaml`, or `theme.css` + `样式.css` triggers an explicit conflict error.

## 2. `theme.yaml` Field Reference

All keys accept authoritative English names or legacy Chinese aliases:

| Field (Aliases) | Req | Type | Constraints |
|---|---|---|---|
| `id` (`ID`) | Yes | String | `/^[a-z0-9][a-z0-9_-]{0,63}$/`; forbid `auto`, `default`, `none`, `builtin`, `card`, `__proto__`, `constructor`, `prototype`, and built-in bases `modern`/`classic`/`fantasy`/`cyber`; unique per card |
| `name` (`名称`) | Yes | String | Non-empty display name shown in settings |
| `description` (`说明` / `简介`) | No | String | Short theme description |
| `default` (`默认`) | No | Bool | Default card theme when player selects `auto` (otherwise first theme) |
| `base` (`基座` / `继承`) | No | String | `modern` (default) / `classic` / `fantasy` / `cyber` |
| `tokens` (`令牌`) | No | Map | Keys match `/^--ygg-[a-zA-Z0-9_-]+$/`; non-empty values without `{` or `}`, passing CSS safety checks |
| `layout` (`布局`) | No | Map | Allows only 4 keys: `floor_variant`, `prose_enhance`, `dialogue_highlight`, `first_line_indent` (legacy Chinese aliases accepted, never mixed in same map) |
| `css_file` (`cssFile` / `样式文件`) | No | String | Sibling CSS filename (no path separators) |
| `css` (`样式`) | No | String | Inline CSS appended after stylesheet |

- **YAML hygiene**: Both `theme-tool.mjs` and `ygg pack` reject **duplicate keys** (top-level, nested `tokens`/`layout`, and inline `{...}` maps) and bilingual `layout` conflicts. Unknown top-level keys (e.g., `token` instead of `tokens`) emit `warnings` in `theme-tool.mjs validate`.

### `layout` Keys & Precedence

| Key | Legacy Alias | Values | Fallback | Effect |
|---|---|---|---|---|
| `floor_variant` | `每楼形态` | `bar` / `card` / `minimal` | `bar` | Compact bar / scene header card / minimal strip |
| `prose_enhance` | `正文美化` | Bool | `true` | Attach `.ygg-prose-host` typography wrapper |
| `dialogue_highlight` | `对白高亮` | Bool | `true` | Wrap `“…”`, `「…」`, `『…』` in `.ygg-dialogue` without altering text |
| `first_line_indent` | `首行缩进` | Bool | `false` | Apply `text-indent: 2em` (`blockquote p` exempt) |

Precedence (high → low): **player explicit setting** → **card theme `layout`** → **base theme `layout`** → **system fallback**.

## 3. CSS Custom Properties (`--ygg-*`)

### 3.1 17 Base Host-Adaptive Tokens

Defined on `.ygg-panel, .ygg-floor, .ygg-prose-host`, adapting automatically to SillyTavern `--SmartTheme*` dark/light variables:

| Token | Default / Role |
|---|---|
| `--ygg-text` | `var(--SmartThemeBodyColor, #e5e7eb)` — primary text |
| `--ygg-muted` | `var(--SmartThemeEmColor, color-mix(in srgb, var(--ygg-text) 64%, transparent))` — secondary text |
| `--ygg-accent` | `var(--SmartThemeQuoteColor, #4f9d7a)` — primary accent |
| `--ygg-base` | `var(--SmartThemeBlurTintColor, rgba(22, 24, 29, 0.88))` — host backdrop |
| `--ygg-bg-surface` | `color-mix(in srgb, var(--ygg-base) 84%, var(--ygg-text) 4%)` — card surface |
| `--ygg-bg-elevated` | `color-mix(in srgb, var(--ygg-base) 76%, var(--ygg-text) 8%)` — elevated card/header |
| `--ygg-bg-subtle` | `color-mix(in srgb, var(--ygg-text) 5%, transparent)` — subtle chip/tag fill |
| `--ygg-border` | `color-mix(in srgb, var(--SmartThemeBorderColor, var(--ygg-text)) 32%, transparent)` — standard border |
| `--ygg-border-strong` | `color-mix(in srgb, var(--SmartThemeBorderColor, var(--ygg-text)) 56%, transparent)` — hover/emphasis border |
| `--ygg-ok` | `#3fa36c` — success |
| `--ygg-warn` | `#d4943a` — warning |
| `--ygg-bad` | `#cf5c5c` — error |
| `--ygg-info` | `#4b8fd4` — info |
| `--ygg-radius` | `10px` — main container radius |
| `--ygg-radius-sub` | `7px` — sub-card/input radius |
| `--ygg-radius-pill` | `999px` — pill/badge radius |
| `--ygg-ease` | `0.16s ease` — transition easing |

### 3.2 Prose Typography Extension Tokens

`--ygg-font-ui`, `--ygg-font-prose` (system/generic fonts only — zero external links), `--ygg-font-mono`, `--ygg-dialogue-color`, `--ygg-dialogue-bg`, `--ygg-prose-scale` (`0.9`–`1.2`, default `1`), `--ygg-prose-leading` (`1.5`–`2.2`, default `1.75`).

## 4. Built-in Bases

| Base ID | Visual Character | Default Layout | Best For |
|---|---|---|---|
| `modern` | Translucent surface, soft accent, `10px` radius, gradient `<hr>` | `bar`, prose on, dialogue on, indent off | Urban, contemporary, mystery, general default |
| `classic` | Warm paper gold, cinnabar `#b8432e`, `4px` corners, double borders, serif stack | `card`, prose on, dialogue on, indent on | Historical, wuxia, xianxia, classical |
| `fantasy` | Parchment gold `#c99a3c` + emerald `#2e9e6f`, journal borders, pill badges | `card`, prose on, dialogue on, indent off | Fantasy RPG, adventure, sword & sorcery |
| `cyber` | Crisp `2px` chamfers, subtle grid/scanline accents, cyan `#22d3ee`, mono labels | `card`, prose on, dialogue on, indent off | Cyberpunk, sci-fi, terminal UI |

Inheritance merges `baseTheme.tokens` under card `tokens`, rewrites `[data-ygg-theme="<baseId>"]` to `[data-ygg-theme="<cardId>"]`, then appends card CSS.

## 5. DOM Selector Hooks

Validator hard-blocks **8 bare global selectors** (`html`, `body`, `*`, `:root`, `#chat`, `#sheld`, `#top-bar`, `.mes`); still prefix every rule with `[data-ygg-theme="<id>"]` or `.ygg-*`.

| Area | Selectors |
|---|---|
| Scope | `[data-ygg-theme="<id>"]` |
| Panel | `.ygg-panel`, `.ygg-panel-head`, `.ygg-panel-brand`, `.ygg-head-pill` |
| Hero overview | `.ygg-hero`, `.ygg-hero-head`, `.ygg-hero-grid`, `.ygg-stat-card`, `.ygg-stat-label`, `.ygg-stat-val` |
| Tabs & collapsibles | `.ygg-tabs`, `.ygg-tab-btn`, `.ygg-sec`, `.ygg-sec > summary`, `.ygg-tag`, `.ygg-chip` |
| Timeline & tables | `.ygg-timeline`, `.ygg-timeline-item`, `.ygg-timeline-time`, `.ygg-table-wrap`, `.ygg-table`, `.ygg-badge` |
| Floor status bar | `.ygg-floor`, `.ygg-floor-card`, `.ygg-floor-minimal`, `.ygg-label`, `.ygg-scene-pill`, `.ygg-brief` |
| Prose host | `.ygg-prose-host`, `.ygg-prose-host p`, `.ygg-prose-host em`, `.ygg-prose-host blockquote`, `.ygg-prose-host hr` |
| Dialogue highlight | `.ygg-prose-host[data-ygg-dialogue="true"] .ygg-dialogue` (skips `<code>`/`<pre>`/`<a>`) |

## 6. Dark/Light Adaptive Recipes

1. Mix surfaces from `var(--ygg-base)` and `var(--ygg-text)` with `color-mix(in srgb, ...)` instead of hardcoded black/white.
2. Mix dialogue text `52%–64%` accent into `var(--ygg-text)` with `8%–12%` transparent tint:
   ```yaml
   tokens:
     --ygg-dialogue-color: "color-mix(in srgb, #c84b31 58%, var(--ygg-text))"
     --ygg-dialogue-bg: "color-mix(in srgb, #c84b31 11%, transparent)"
   ```
3. Always test both `--mode dark` and `--mode light` in `theme-tool.mjs preview`.

## 7. CSS Safety Troubleshooting

| Error / Warning | Cause | Fix |
|---|---|---|
| Bilingual conflict | Both `appearance/` & `外观/`, `theme.yaml` & `主题.yaml`, `theme.css` & `样式.css`, or mixed EN/ZH `layout` keys | Keep one language per slot |
| Duplicate key | Repeated key in top-level, `tokens`, `layout`, or `{...}` map | Remove duplicate key |
| Unknown top-level key (`warnings`) | Typo outside valid schema (e.g., `token`) | Fix key name |
| Invalid `id` / reserved / collides with base | Uppercase, CJK, > 64 chars, or reserved/base name | Use unique lowercase `a-z0-9_-` |
| Illegal token key / braces in value | Missing `--ygg-` prefix or `{`/`}` inside value | Prefix `--ygg-`; put rules in `theme.css` |
| Unauthorized `layout` key / bad `floor_variant` | Outside 4 keys or not `bar`/`card`/`minimal` | Use allowed keys/enums |
| External URL / `@import` | `http(s)://` or `@import` found | Remove external refs; use system fonts/CSS gradients |
| Bare global selector | Top-level `html`/`body`/`*`/`:root`/`#chat`/`#sheld`/`#top-bar`/`.mes` | Scope under `[data-ygg-theme="<id>"]` or `.ygg-*` |
| Exceeds 64 KB | File + inline CSS > 65,536 UTF-8 bytes | Trim redundant rules or embedded blobs |
| Symlink / path escape | Symlink or path separator in `css_file` | Use plain sibling regular file |
