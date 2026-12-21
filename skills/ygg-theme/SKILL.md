---
name: ygg-theme
description: 外观定制：为导出角色卡配置声明式主题样式，执行离线校验与多端预览时使用。
---

# 外观定制

> 本技能依赖随包离线 Node 脚本，适用于具备终端执行能力的外部 Agent。

角色卡的可选外观层（第 4 层后、`ygg-pack` 前，或既有卡样式调整）：仅在 `<项目目录>/外观/` 编写声明式 `主题.yaml` 与可选同目录 CSS，保持 `世界书/` 与 `世界书哈希` 不变。完整字段、17 个 `--ygg-*` 令牌、4 套基座、DOM 挂钩、暗亮配方与排查表见 [主题规范与令牌参考](references/主题规范与令牌参考.md)。

## 四项工程红线

1. **声明式无 JS**：只写 `主题.yaml` 与同目录 CSS，不注入脚本、事件处理器或远程运行时。
2. **不改写聊天原文**：依靠纯 CSS 与 DOM 包裹美化正文，保持 `chat[i].mes` 原样。
3. **作用域与安全隔离**：避开 `http(s)://`、`@import`、`</style`、`javascript:`、`expression(`、`behavior:`、`-moz-binding`；校验器硬拦截 8 类裸全局选择器（`html`/`body`/`*`/`:root`/`#chat`/`#sheld`/`#top-bar`/`.mes`），其余规则仍须加 `[data-ygg-theme="<id>"]` 或 `.ygg-*` 前缀；合并 CSS ≤ 64 KB；变量键以 `--ygg-` 开头且值无 `{`/`}`。
4. **保持世界书哈希不变**：外观文件固定在 `<项目目录>/外观/`，与 `世界书/` 隔离。

## 工作流

1. **基座选型**：在 `modern`（现代通透）、`classic`（典雅书卷）、`fantasy`（奇幻手札）、`cyber`（赛博终端）中选择最贴近题材的 `base`。
2. **编写 `<项目目录>/外观/`**：支持单主题（`外观/主题.yaml`）与多主题子目录（`外观/<目录>/主题.yaml`），配同目录 `样式.css`/`theme.css`（或用 `样式文件`/`cssFile` 指定）。必填不重复小写 `id`（避开保留字与内置基座名）与 `name`，主推主题标 `default: true`，按需覆写 `tokens` 与 `layout`（`每楼形态`/`正文美化`/`对白高亮`/`首行缩进`）。对白色推荐 `color-mix(in srgb, <主色> <比例>, var(--ygg-text))`。
3. **离线校验**（从外部项目 `cwd` 调用时传入脚本实际路径）：
   ```sh
   node <ygg-theme-skill目录>/scripts/theme-tool.mjs validate <项目目录或外观目录> [--json]
   ```
   修复全部错误（含顶层/嵌套/行内 YAML 重复键）并核清 `warnings` 未知顶层键告警。
4. **离线多端预览**：
   ```sh
   node <ygg-theme-skill目录>/scripts/theme-tool.mjs preview <项目目录或外观目录> --mode dark --out /tmp/ygg-preview-dark.html
   node <ygg-theme-skill目录>/scripts/theme-tool.mjs preview <项目目录或外观目录> --mode light --out /tmp/ygg-preview-light.html
   ```
   在暗色、亮色宿主与桌面（`1280×900`）/ 移动（`390×844`）视口核验正文、对白、`blockquote`/`<hr>`、`<code>` 不误染、三种状态栏形态与零水平溢出。
5. **随卡打包核验**：执行 `ygg pack <项目目录>`（未入 `PATH` 时用 `node <世界树仓库>/cli/ygg.mjs pack`），确认嵌入主题且 `世界书哈希` 不变。

## 出口门禁

- `theme-tool.mjs validate` 退出码 `0`、0 错误且未知顶层键告警清零；
- 暗/亮/移动端预览可读且无水平溢出；
- `ygg pack` 构建成功且 `世界书哈希` 逐字节不变，临时预览 HTML 未留在项目目录。
