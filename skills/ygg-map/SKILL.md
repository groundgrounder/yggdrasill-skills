---
name: ygg-map
description: Plan spatial scales, coordinates, routes, and static-safe SVG basemaps.
---

# Spatial Map

Optional Worldbuilding skill: define physical scales, location coordinates, and routes, then draw aligned static-safe SVG basemaps using the pixel mapping table for each layer. See [Spatial & Basemap Spec](references/spatial-and-basemap-spec.md) for schema keys, safe SVG subset, semantic colors, and bitmap calibration.

**Version note**: `ygg map` requires `Yggdrasill >= 1.1.0` (or `node <yggdrasill-repo>/cli/ygg.mjs map ...` off `PATH`). Built-in agents call `ygg_map_*` tools directly.
Legacy Chinese projects (`设定/空间.yaml`, `地图/`) remain compatible; never mix English and Chinese keys/directories — keep the existing language or run `ygg migrate --to-english` first.

## Core Principles

The tool enforces only **2 hard guardrails**; everything else is **open to creative freedom**:

1. **Format & safety validation**: Spatial declarations, location fields, the static-safe SVG subset, and `check --static-only` must pass.
2. **Canvas pixel mapping**: Always call `canvas` to obtain the layer's physical bounds and converted `viewBox` pixel coordinates before drawing an SVG basemap.

Coordinates and basemaps support **progressive completion**: unplaced locations remain in the tray below the canvas and can be dragged onto the map later.
Layouts may follow real geography or pure invention; SVG art style is unrestricted and works alongside drag placement, two-point anchoring, and ruler calibration in the client.

## Steps

1. **Add spatial schema and location fields as needed**:
   - Declare length units, time base (`day`/`hour`/`min`, legacy `日`/`小时`/`分钟`), travel rates, default mode, and optional terrain multipliers in `worldbook/settings/space.yaml` (ancient/modern/interstellar examples in the reference doc).
   - Add optional built-in fields on locations in `worldbook/locations/`: `coords` (relative `[x, y]` or `[x, y, z]`; East/North/Up positive), `isolated_space`, `channels` (topology and terrain — never hardcode distances), and `basemap` (`file` and `bounds`).
2. **Inspect topology and measure distances**:
   - Use `tree` for spatial partitions, global coordinates, and basemap bindings; `distance` for straight-line vs. shortest-route distance and travel time; `slice` for a focus location's context slice.
3. **Fetch canvas mapping before drawing the SVG**:
   - Call `ygg map canvas` (or `ygg_map_canvas`) for `viewBox`, `boundsFormatted`, `nodes[].svgPos`, `edges`, and `themeTokens`.
   - Compose directly from returned pixel coordinates, save to `<project>/maps/<name>.svg`, and bind `basemap` using `boundsFormatted` (root layer lives in `worldbook/locations/locations.txt`).
   - Built-in agents should prefer `ygg_map_save_svg_basemap`, which validates, writes, and binds `basemap` atomically with undo support.
4. **Colors & omit duplicate UI**:
   - Use the 7 semantic CSS variables: `var(--ygg-paper)`, `var(--ygg-land)`, `var(--ygg-water)`, `var(--ygg-ink)`, `var(--ygg-ink-muted)`, `var(--ygg-accent)`, `var(--ygg-border)`. Avoid hardcoding `#F7F4EE` or `#FFFFFF` so dark and light themes adapt seamlessly.
   - Draw geography/floorplans only (coastlines, mountains, rivers, borders, roads, subtle terrain labels). Omit compass roses, scale bars, location dots, legend boxes, and raw coordinate readouts — the interactive canvas renders them.

## Dual-Host Tool Mapping

| Purpose | External CLI (`>=1.1.0`) | Desktop Built-in Agent |
|---|---|---|
| Spatial tree & bindings | `ygg map tree <worldbook-dir> [--json]` | `ygg_map_tree` |
| Distance & travel time | `ygg map distance <worldbook-dir> <fromID> <toID> [--rate <rate>] [--json]` | `ygg_map_distance` |
| Focus location slice | `ygg map slice <worldbook-dir> <focusID> [options] [--json]` | `ygg_map_slice` |
| Canvas pixel table | `ygg map canvas <worldbook-dir> [parentID] [options] [--json]` | `ygg_map_canvas` |
| Validate / save SVG | `ygg map validate-svg <svg-file> [--json]` | `ygg_map_save_svg_basemap` |
| Static Worldbook check | `ygg check <worldbook-dir> --static-only` | `ygg_check` |

## Exit Gate

- `ygg map validate-svg <svg-file>` (or automatic check in `ygg_map_save_svg_basemap`) returns 0 errors.
- `ygg check <worldbook-dir> --static-only` returns 0 errors.

Report: spatial schema/location summary + generated/bound basemaps & `bounds` + validation results + optional next steps (drag unplaced locations or calibrate imported bitmaps in the client).
