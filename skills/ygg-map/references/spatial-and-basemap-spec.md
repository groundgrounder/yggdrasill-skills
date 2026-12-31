# Spatial & Basemap Spec

Self-contained reference for **Spatial Map** (`ygg-map`), covering `设定/空间.yaml` (6 keys + 3 scale presets), 4 built-in location spatial fields, dual-host tool parameters, static-safe SVG subset, 7 semantic CSS variables, UI de-duplication checklist, and `地图/` bitmap calibration.

## 1. `设定/空间.yaml` (Optional, 6 Keys)

Defines shared physical length scale, time base, and travel rates. Unit names must not be pure numbers, whitespace, or contain slashes.

| Key | Req | Rules |
|---|---|---|
| `基准单位` | Yes | Base unit for bare numbers, e.g., `步`, `米`, `天文单位` |
| `单位换算` | Yes | Non-empty map of unit → positive finite multiplier (`基准单位` must be `1`) |
| `时间基准` | Yes | Base time unit for durations, e.g., `日`, `小时`, `年` |
| `行程速率` | Yes | Non-empty map of mode → `"<num> <len-unit>/<time-unit>"` (length unit must be declared) |
| `默认行程` | Yes | Declared travel mode listed first when comparing durations |
| `地形系数` | No | Map of terrain → positive finite multiplier (default `1`) |

**Time conversion**: `1 日 = 12 时辰 = 24 小时 = 1440 分钟` (`时` = `小时`, `分` = `分钟`). Custom time bases require matching rate denominators.

### Three Scale Examples

```yaml
# Ancient / Historical
基准单位: 步
单位换算: {步: 1, 丈: 2, 里: 300}
时间基准: 日
行程速率: {步行: 20 里/日, 骑行: 100 里/日, 水行: 5 里/小时}
默认行程: 步行
地形系数: {官道: 0.8, 山路: 1.5, 水路: 0.7}
```

```yaml
# Modern
基准单位: 米
单位换算: {米: 1, 公里: 1000}
时间基准: 小时
行程速率: {步行: 5 公里/小时, 驾车: 60 公里/小时, 高铁: 250 公里/小时}
默认行程: 步行
地形系数: {市区: 1.4, 高速: 0.7, 郊道: 1.0}
```

```yaml
# Interstellar
基准单位: 天文单位
单位换算: {天文单位: 1, 光年: 63241}
时间基准: 年
行程速率: {常规航行: 0.1 光年/年, 跃迁: 10 光年/年}
默认行程: 常规航行
地形系数: {航道: 0.8, 星云: 1.8}
```

## 2. Built-in Location Spatial Fields (4 Optional Fields)

Read directly by the engine — do not redeclare in `设定/条目库.yaml`. Lengths accept bare numbers (in `基准单位`) or unit-qualified values (e.g., `-180里`). Context routing strips raw coordinates and injects a focus spatial slice instead.

| Field | Format & Semantics |
|---|---|
| `坐标` | `[x, y]` or `[x, y, z]`; East/North/Up positive (`z` defaults to `0`). Relative to direct parent, summed for global position. Unplaced nodes inherit from the nearest positioned ancestor or origin |
| `独立空间` | Bool (default `false`). When `true`, starts a separate coordinate origin (own offset included) with no straight-line distance to outside spaces |
| `通道` | List of location IDs or `{目标: 函谷关, 地形: 官道, 双向: true, 方式: 渡口}` (`目标` required; bidirectional default; peer declaration wins; `地形` must exist in `地形系数`) |
| `底图` | `{文件: 城内.svg, 范围: [West, South, East, North]}` relative to layer origin (`West < East` and `South < North`). Root basemap goes in `世界书/地点/地点.txt` |

**Distance & reachability**:
- Same continuous space: 3D straight-line distance + 8-point compass bearing + vertical delta.
- Route edge cost = straight-line distance × terrain multiplier (default `1`). Shortest path breaks ties by hop count, then location ID code point.
- Cross-space or unplaced-endpoint routes record reachability only (no distance/duration estimate).

## 3. Dual-Host Tool Mapping

`ygg map` requires `Yggdrasill >= 1.1.0` (or `node <yggdrasill-repo>/cli/ygg.mjs map ...` off `PATH`). All subcommands support `--help`/`-h` and `--json`.

| Purpose | External CLI | Desktop Built-in Agent | Key Params & Output |
|---|---|---|---|
| Tree & bindings | `ygg map tree <worldbook-dir> [--json]` | `ygg_map_tree()` | Spatial config, root basemap, partitions, relative/global coords, `z`, basemaps, edges |
| Distance & time | `ygg map distance <worldbook-dir> <fromID> <toID> [--rate <mode>] [--json]` | `ygg_map_distance(from_id, to_id, rate?)` | Same-space flag, bearing/distance/delta, shortest path, durations |
| Focus slice | `ygg map slice <worldbook-dir> <focusID> [--worldline <id>] [--time <date>] [--plan <id>] [--state <json>] [--present <id>]... [--max-nearby <n>] [--json]` | `ygg_map_slice(focus_id, options?)` | Location chain, nearby/exits, direct children, character distribution (`--state` excludes `--worldline`/`--time`/`--plan`) |
| Canvas mapping | `ygg map canvas <worldbook-dir> [parentID] [--width <n>] [--height <n>] [--padding <r>] [--json]` | `ygg_map_canvas(parent_id?, space_id?, width?, height?, padding_ratio?)` | `boundsBase`, `boundsFormatted`, `viewBox`, `scale`, `nodes[].svgPos`, `edges`, `themeTokens` (`width`/`height` `200–8000`, default width `1000`; `padding` `0–1`, default `0.15`) |
| Validate / save | `ygg map validate-svg <svg-file> [--json]` | `ygg_map_save_svg_basemap(file, svg_content, bounds, location_id?)` | CLI validates offline; built-in validates, writes `地图/<file>`, and binds `底图` atomically (`location_id` omitted or `__world__` = root) |
| Static check | `ygg check <worldbook-dir> --static-only` | `ygg_check()` | Validates schemas, refs, basemap files, and SVG safety |

**Y-axis flip**: Physical `x` grows East and `y` grows North; SVG `svgY` flips downward (`svgY = (North - y) / (North - South) * height`). Use returned `nodes[].svgPos` and `edges[].fromSvgPos`/`toSvgPos` directly.

## 4. Static-Safe SVG Subset

Verified automatically by `validate-svg` and `ygg_map_save_svg_basemap`:

1. **Root element**: Closed `<svg ...>` root (optional leading `<?xml ...?>` and comments).
2. **No active elements or external declarations**: Forbid `<script>`, `<foreignObject>`, `<iframe>`, `<object>`, `<embed>`, `<animate*>`, `<set>`, `<discard>` (including namespace-prefixed tags), `<!ENTITY>`, `<!DOCTYPE>`, and `<?xml-stylesheet`.
3. **No event handlers**: Forbid inline `on*=` attributes (`onclick=`, `onload=`, etc.).
4. **Local fragment refs only**: `href`, `src`, and `url(...)` allow `#id` only. Forbid `http://`, `https://` (except standard SVG/XLink xmlns declarations), `javascript:`, `vbscript:`, `data:text/html`, `data:image/svg+xml`, `@import`, `image-set(`, `xml:base=`, backslashes `\`, and numeric entities `&#`.

## 5. Seven Semantic CSS Variables

Use CSS semantic variables so one SVG adapts cleanly to both warm-paper light mode and deep-charcoal dark mode. Hex values are contrast references only — **always write `var(--ygg-*)` inside SVG files, never hardcode `#F7F4EE` or `#FFFFFF`**.

| CSS Variable | Light Ref | Dark Ref | Recommended Use |
|---|---|---|---|
| `var(--ygg-paper)` | `#F7F4EE` | `#171614` | Canvas paper backdrop |
| `var(--ygg-land)` | `#EAE3D2` | `#24221E` | Landmasses, plateaus, building footprints |
| `var(--ygg-water)` | `#C8D8E4` | `#273847` | Rivers, lakes, seas |
| `var(--ygg-ink)` | `#22201D` | `#EDEAE2` | Primary ink (ridges, borders, main labels) |
| `var(--ygg-ink-muted)` | `#6A655D` | `#9C968B` | Secondary ink (contours, minor lines, sub-labels) |
| `var(--ygg-accent)` | `#A36A2B` | `#CFA05E` | Passes, major roads, key accents |
| `var(--ygg-border)` | `#D8D1C4` | `#3A362F` | Map frame and hairline dividers |

## 6. UI De-Duplication Checklist

The client map canvas already renders interactive pins, scale bar, compass rose, and coordinates:

- **Include**: coastlines, terrain contours, mountains, rivers/lakes, borders/walls, roads/streets, subtle terrain textures, light geographic labels.
- **Omit**: compass rose, scale bar, location pin dots/badges, legend boxes, raw coordinate numbers, frame title banners.

## 7. `地图/` Directory, Bitmaps & Human-AI Handoff

- **Location**: `<project>/地图/` (sibling to `世界书/`, `小说/`, `外观/`; excluded from `世界书/`).
- **Formats**: `.svg` (recommended), `.png`, `.jpg`, `.jpeg`, `.webp`. Relative paths forbid `..`, `\`, NUL, absolute paths, or dot-prefixed hidden segments.
- **Progressive completion**: Unplaced locations sit in the tray below the canvas ready for drag placement. Imported bitmaps accept explicit `[West, South, East, North]` bounds or **two-point anchoring / ruler calibration** in the client.
- Specs: [`docs/参考/世界书.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/参考/世界书.md), [`docs/参考/命令.md`](https://github.com/groundgrounder/Yggdrasill/blob/main/docs/参考/命令.md).
