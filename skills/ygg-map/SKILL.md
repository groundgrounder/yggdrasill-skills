---
name: ygg-map
description: 空间地图：规划尺度、坐标通道、测距核验或绘制对齐 SVG 底图时使用。
---

# 空间地图

可选的世界构筑技能：建立全书物理尺度、地点坐标与通道，按当前层画布对照表绘制对齐的静态安全 SVG 底图。字段写法、安全 SVG 子集、语义色表与位图校准见 [空间与底图规范](references/空间与底图规范.md)。

**版本提示**：`ygg map` 子命令需 `Yggdrasill >= 1.1.0` 或最新主仓 `main`（未入 `PATH` 时用 `node <世界树仓库>/cli/ygg.mjs map ...`）；内置 Agent 直接使用 `ygg_map_*` 工具。

## 核心原则

工具只守 **2 条硬底线**，其余**创作完全自由**：

1. **格式与安全校验**：空间声明、地点字段、SVG 静态安全子集与 `check --static-only` 须通过校验。
2. **画布像素对照**：绘制 SVG 底图前先调用 `canvas` 工具取得当前层物理范围与已换算的 `viewBox` 像素坐标。

坐标与底图均支持**渐进补全**：未定位地点留在客户端底图下方网格中，可随时拖拽回写坐标；布局可参考真实历史与现实地理，也可完全架空；SVG 画风自由发挥，并可与客户端拖拽节点、双点或标尺校准接力协作。

## 步骤

1. **按需建立空间声明与地点字段**：
   - 在 `世界书/设定/空间.yaml` 声明长度、时间基准、行程速率、默认行程与可选地形系数（古风/现代/星际示例见参考页）。
   - 在 `世界书/地点/` 按需为地点补写可选内建字段：`坐标`（相对父地点的 `[x, y]` 或 `[x, y, z]`，东/北/上为正）、`独立空间`、`通道`（拓扑与地形，不手写距离）、`底图`（`文件` 与 `范围`）。不必一次填全所有坐标。
2. **查询拓扑与测距核验**：
   - 用 `tree` 查看空间分区、全局坐标与底图绑定概况；用 `distance` 核对直线与通道最短路及行程耗时；用 `slice` 预览焦点地点的上下文切片。
3. **先取画布对照表再绘 SVG 底图**：
   - 调用 `ygg map canvas`（或 `ygg_map_canvas`）获取目标层的 `viewBox`、`boundsFormatted`、`nodes[].svgPos`、`edges` 与 `themeTokens`。
   - 直接按返回的像素坐标构图，保存至 `<项目目录>/地图/<名称>.svg`，并将对应层 `底图` 绑定为 `boundsFormatted`（根层写在 `世界书/地点/地点.txt`）。
   - 内置 Agent 优先直接调用 `ygg_map_save_svg_basemap`，一次完成静态安全校验、写入与 `底图` 绑定（支持整体撤销）。
4. **配色与去重复元素**：
   - 全部配色使用 7 个语义 CSS 变量：`var(--ygg-paper)`、`var(--ygg-land)`、`var(--ygg-water)`、`var(--ygg-ink)`、`var(--ygg-ink-muted)`、`var(--ygg-accent)`、`var(--ygg-border)`。避免硬编码 `#F7F4EE`、`#FFFFFF` 等浅白背景，以自然融入明暗双主题画布。
   - 只画地理或平面底图本身（地形轮廓、山脉、水系、疆域边界、道路、风貌纹饰与轻地貌标注）。指北针、比例尺、地点圆点标记、图例框与原始坐标数值交由界面交互层绘制，底图中省略。

## 双宿主工具对照

| 用途 | 外部 CLI（`>=1.1.0` 或最新主仓 `main`） | 客户端内置 Agent |
|---|---|---|
| 空间树与绑定概况 | `ygg map tree <世界书目录> [--json]` | `ygg_map_tree` |
| 两地测距与耗时 | `ygg map distance <世界书目录> <起点ID> <终点ID> [--rate <行程>] [--json]` | `ygg_map_distance` |
| 焦点地点切片 | `ygg map slice <世界书目录> <焦点ID> [选项] [--json]` | `ygg_map_slice` |
| 画布像素对照表 | `ygg map canvas <世界书目录> [父地点ID] [选项] [--json]` | `ygg_map_canvas` |
| 保存并校验 SVG | 保存后跑 `ygg map validate-svg <SVG文件路径> [--json]` | `ygg_map_save_svg_basemap` |
| 世界书静态检查 | `ygg check <世界书目录> --static-only` | `ygg_check` |

## 出口门禁

- `ygg map validate-svg <SVG文件路径>`（或 `ygg_map_save_svg_basemap` 自动校验）0 错误。
- `ygg check <世界书目录> --static-only` 0 错误。

通过后呈报：空间声明与地点字段摘要 + 已生成/绑定底图清单与 `bounds` + 校验结果 + 可选下一步（在客户端拖拽未定位地点或校准导入位图）。
