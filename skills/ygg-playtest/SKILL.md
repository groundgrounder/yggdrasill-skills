---
name: ygg-playtest
description: 角色卡检查：打包后交付前，离线挂载已打包角色卡执行五维反原作检查时使用。
---

# 角色卡检查

> 本技能依赖随包离线 Node 脚本，适用于具备终端执行能力的外部 Agent。

大型角色卡第 5.5 层推荐检查层（`ygg-pack` 后、交付酒馆前）：与 `ygg check` 互补，直接只读挂载待发布的 `<打包卡JSON>`（默认即 `ygg pack` 产出的 `<世界树仓库>/adapter/dist/<名称>.json`，全局/只读安装时为 `<当前工作目录>/adapter/dist/<名称>.json`，或已复制出的待发布 JSON）。

五维判定口径、`mount-card.mjs` 模板、`eventTreeHealth` 指标、三分法判例、双盲分轨协议与脱敏报告模板见 [五维验收矩阵与判定口径](references/五维验收矩阵与判定口径.md)。

## 适用门槛与工程红线

满足任一条件推荐执行：世界书文件数 ≥ 200、角色组 ≥ 15 或事件数 ≥ 50、含多世界线或长跨度时间轴、面向社区公开发布的标杆卡。

1. **100% 只读**：全程保持 `世界书/`、`卡面.yaml`、`yggdrasill.yaml`、`外观/` 与 `<打包卡JSON>` 逐字节不变，起止各采 `snapshotHashes` 核对 `rootSha256`。卡侧问题交 `ygg-edit`，外观交 `ygg-theme`。
2. **挂载真实产物**：统一通过 `scripts/mount-card.mjs` 提取卡内脚本与世界书，测的正是玩家实际导入的文件。
3. **问题分级归属**：每条发现同时标级别（`P0`/`P1`/`P2`）与归属——**A** 卡侧立刻修（移交修订重打）、**B** 原作卡合理边界（记录不硬修）、**C** 引擎协议侧改进（单列问题单）。
4. **路径脱敏**：报告统一使用 `<项目目录>`、`<打包卡>`、`<临时目录>` 占位。

## 执行步骤

1. **快速探针**：运行零依赖脚本（外部项目 `cwd` 传入脚本实际路径）采集清单、默认档案、停用基线与 `eventTreeHealth`：
   ```sh
   node <ygg-playtest-skill目录>/scripts/mount-card.mjs <打包卡JSON> --probe [--disable-group <主角组ID>] --json
   ```
   同时用 `snapshotHashes` 锁定起手 `rootSha256`。重点复核 `eventTreeHealth` 五组指标（`confirmStrategyCounts`/`autoConfirmRatio`、`compoundNameIds`、`multiCategoryBranchEvents`、`coreParticipantHealth`、`zeroChangeLeafEvents`），按三分法归类。
   - 完成标准：已记录 `sha256`、`esmSha256`、挂载模式、指纹、`defaultProfiles`、`eventTreeHealth`、停用统计与起手 `rootSha256`。
2. **构造 2 份对抗剧本覆盖五维（D1–D5）**：D1 默认期防剧透、D2 劫持高危转折点、D3 多年自由推演预算曲线、D4 停用核心主角依赖图与幽灵引用、D5 真实开局前端 + 15–30 项记账对抗 + 拥挤在场预算 + `bundle.themes` 外观核验（多模型环境可选双盲分轨）。
   - 完成标准：脚本与夹具均落在 `<临时目录>` 或过程目录，五维均有量化断言。
3. **离线执行并核对哈希**：脚本引入 `mountCard`/`snapshotHashes`/`probeCard`，通过 `host.pushResponse(...)` 驱动并调用 `cleanup()`，收尾重采 `snapshotHashes` 断言 `fileCount` 与 `rootSha256` 完全一致。
4. **三分法裁决呈报**：按参考页脱敏模板输出只读核对、五维量化表与 `P0–P2 × A/B/C` 清单。

**出口门禁**：起止 `rootSha256` 一致、所有发现已分级归属且路径脱敏；无 A 类 P0/P1 未处置项即可放行交付酒馆。
