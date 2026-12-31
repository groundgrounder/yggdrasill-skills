---
name: ygg-theme
description: Configure declarative SillyTavern card themes, validate CSS safety offline, and preview across dark, light, and mobile viewports.
---

# Theme Customization

> Requires terminal access to run the bundled offline Node script.

Optional appearance layer for exported cards (after Layer 4, before `ygg-pack`, or when restyling an existing card): write declarative `theme.yaml` and optional sibling `theme.css` only inside `<project>/appearance/`, leaving `worldbook/` and the Worldbook hash untouched.
Legacy Chinese `<project>/外观/` (`主题.yaml` / `样式.css`) remains compatible, but never mix `appearance/` and `外观/` (or bilingual files/keys) in the same project.
See [Theme Spec & Tokens](references/theme-spec-and-tokens.md) for all fields, 17 `--ygg-*` tokens, 4 bases, DOM hooks, dark/light recipes, and troubleshooting.

## Four Engineering Redlines

1. **Declarative, zero JS**: Only `theme.yaml` (legacy `主题.yaml`) and sibling CSS — no scripts, event handlers, or remote runtimes.
2. **Never mutate chat text**: Style via pure CSS and DOM wrappers; leave `chat[i].mes` verbatim.
3. **Scoped & safe CSS**: Forbid `http(s)://`, `@import`, `</style`, `javascript:`, `expression(`, `behavior:`, and `-moz-binding`.
   Validator hard-blocks 8 bare global selectors (`html`/`body`/`*`/`:root`/`#chat`/`#sheld`/`#top-bar`/`.mes`); still scope all other rules with `[data-ygg-theme="<id>"]` or `.ygg-*`. Combined CSS ≤ 64 KB; token keys start with `--ygg-` and values omit `{`/`}`.
4. **Preserve Worldbook hash**: Keep all theme files strictly inside `<project>/appearance/` (or legacy `<project>/外观/`).

## Workflow

1. **Pick a base**: Choose `modern`, `classic`, `fantasy`, or `cyber` matching the story tone.
2. **Author `<project>/appearance/`**: Supports single theme (`appearance/theme.yaml`) and multi-theme subfolders (`appearance/<dir>/theme.yaml`) with sibling `theme.css` (or explicit `css_file` / legacy `cssFile`, `样式文件`, `样式.css`).
   Require unique lowercase `id` (avoid reserved words and base names) and `name`; mark primary theme `default: true`; override `tokens` and `layout` (`floor_variant`, `prose_enhance`, `dialogue_highlight`, `first_line_indent`). Mix dialogue colors via `color-mix(in srgb, <accent> <pct>, var(--ygg-text))`.
3. **Validate offline** (pass actual script path from external project `cwd`):
   ```sh
   node <ygg-theme-skill-dir>/scripts/theme-tool.mjs validate <project-or-theme-dir> [--json]
   ```
   Fix all errors (including top/nested/inline YAML duplicate keys and bilingual conflicts) and clear unknown top-level key warnings.
4. **Preview across viewports**:
   ```sh
   node <ygg-theme-skill-dir>/scripts/theme-tool.mjs preview <project-or-theme-dir> --mode dark --out /tmp/ygg-preview-dark.html
   node <ygg-theme-skill-dir>/scripts/theme-tool.mjs preview <project-or-theme-dir> --mode light --out /tmp/ygg-preview-light.html
   ```
   Check dark, light, desktop (`1280×900`), and mobile (`390×844`) for prose, dialogue, `blockquote`/`<hr>`, unpolluted `<code>`, all 3 status-bar layouts, and zero horizontal overflow.
5. **Verify packaged output**: Run `ygg pack <project>` (or `node <yggdrasill-repo>/cli/ygg.mjs pack`) and confirm themes embed with an unchanged Worldbook hash.

## Exit Gate

- `theme-tool.mjs validate` exits `0` with 0 errors and 0 unknown top-level key warnings.
- Dark, light, and mobile previews are readable with zero horizontal overflow.
- `ygg pack` succeeds with byte-identical Worldbook hash and no stray preview HTML inside the project folder.
