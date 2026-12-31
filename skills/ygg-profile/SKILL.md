---
name: ygg-profile
description: Write stage-specific character basic info and voice impressions from source coordinates while keeping temporal boundaries strict.
---

# Character Profiles

Worldbuilding Layer 4a: vertical character depth (Pass 2 of two-pass reading). After Layer 3 passes its gate, read `作者资料/通读/人物总名单与分期方案.yaml` and `分卷/`, then re-verify coordinates in `来源资料/`.
See [Profile Fields & Redlines](references/profile-fields-and-redlines.md) for field rules, shared/mirrored profile discipline, crowded-scene degradation, and validator term lists.

Prefer `ygg <cmd>` (or `node <yggdrasill-repo>/cli/ygg.mjs <cmd>` when off `PATH`).

## Steps

1. **Draft in batches**: Re-verify source coordinates per character or stage; run `ygg check` and `ygg format --check` after each batch to enable resume. Report `completed / total` and next batch start. Follow shared vs. mirrored profile rules in the reference doc.
2. **Craft `基本信息.txt`**: Write only facts established in this stage. Omit `称号` if none (clear baseline with `[]`); make `稳定体貌` recognizable; describe occasion-based `穿着习惯`; omit current level and learned skills from `能力特征`; omit uncertain `出生年` and never write "N years old".
   - Prefer two-layer layout for multi-stage characters: shared baseline in `角色/{group}/基本信息.txt`, delta-only stage file (omit if unchanged). The 500-char budget checks the merged view. Use `ygg migrate` when prompted by `档案.可上提基本信息` on legacy single-layer projects.
   - Verify `初始能力` inherits/overrides along `前置档案`, and `初始装备` is explicit per stage.
3. **Craft `角色印象.txt`**: **Reserve full quoted lines for event character perspectives.** Polish `核心身份` and `表现禁区` first (only these two survive `精简` degradation in crowded scenes).
   Make `表达规律` concrete; keep each `口头特征` item ≤ 8 chars; `通用反应` states *what they do*, `语气变化` states *how they speak*; `关系表现` uses conditions without numeric scores or frequency words.
4. **Audit each profile**: Strict stage POV, zero full quotes, zero boundary leaks, observable behavior over clichés. Record missing runtime-state ideas in `作者资料/候选/`.

**Done when**: Every profile in the batch passes all four self-checks and is saved.

## Exit Gate

- `ygg check <worldbook-dir>` shows 0 new errors over baseline.
- `ygg format <worldbook-dir> --check` passes (re-run `check` after `--write`).
- Manual boundary-leak and stage-bleed review is recorded in the report.
- Guided mode pauses for creator sign-off; auto mode records conservative defaults for review.

Report: summary (`completed / total`) + check results + manual audit record + open decisions.
