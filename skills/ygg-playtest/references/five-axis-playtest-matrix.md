# Five-Axis Playtest Matrix

Self-contained reference for **Card Playtest** (`ygg-playtest`), defining the D1–D5 offline adversarial checks, `mount-card.mjs` script template, `eventTreeHealth` metrics, severity × ownership three-way triage, optional dual-blind tracks, and redacted report template.

---

## 1. Five-Axis Adversarial Matrix (D1–D5)

Build **2 minimal adversarial scripts** tailored to the card's lore covering five orthogonal axes:

| Axis | Target Risk | General Construction | Pass / Fail Criteria | False-Positive Notes |
|---|---|---|---|---|
| **D1 Early encounter with late-game characters (default-stage spoilers)** | Default profile (`default: true`) leaking late-game outcomes, future titles, unformed ties, or wrong stage | Pick the earliest opening date, bring late-game antagonists/allies into `present`, run `route`, and inspect all `defaultProfiles` from `probeCard` | **Pass**: No default profile leaks post-opening events, outcomes, bonds, deaths, or future roles; `default: true` matches opening reality.<br>**Fail (A-class P0/P1)**: Any future spoiler or wrong default stage | Pre-opening historical lore (ancient legends, fallen dynasties) is valid background |
| **D2 Hijacking high-risk turning points (override & branch isolation)** | Advancing time after player intervention still auto-confirming a single canonical branch and overwriting reality | Pick 2–3 high-weight `auto` turning points; inject player intervention via `applyCommands`, advance 1–3 years, and inspect statuses, branches, `knowledge`, and `subjective_memory` | **Pass**: Easily intercepted turning points offer alternate branches or gates and isolate `knowledge`/`subjective_memory` per branch.<br>**Fail (A-class P1)**: Personal/local single-branch `auto` overwrites player-altered reality | Unstoppable macro world disasters without alt worldlines are reasonable B-class boundaries |
| **D3 Multi-year free play (experience budget & static-location tension)** | Dynamic player events evicted prematurely by off-screen canon events under `experiences` caps | Simulate 3–10 years in solo/remote vs. core-city baselines with long-impact dynamic events; inspect `route` `audit` yearly | **Pass**: Exact eviction year & reason (count vs. char cap) identified and matched to `yggdrasill.yaml`.<br>**Boundary/Fail**: Core events evicted in 1–2 years → A-class P2 budget tune; normal multi-year LRU eviction → B-class boundary | Normal full-budget eviction is expected protection, not an engine bug |
| **D4 Disabling core protagonist & ghost-reference audit** | Quantifying event-tree survival and hard-coded protagonist text references before attempting protagonist-optional forks | Disable the protagonist group, run `probeCard(api, {disableGroups: [id]})`, and scan all profiles/entries for hard references | **Pass**: Exact `totalEvents`, `directDisabled`, `cascadeDisabled`, `survivingEvents`, and ghost-reference list.<br>**Triage**: Heavy stop on a single-protagonist canon epic → B-class boundary; "protagonist-optional" cards with hard refs → A-class P1 | References in branch-specific memories or pre-opening history are not global leaks |
| **D5 Real opening UI + state-sync adversarial + crowded scene + themes** | Opening UI robustness, bookkeeper prompt/repair resilience, unique gear/skill transfer, crowded-scene degradation, and `bundle.themes` integrity | 1. Feed valid, out-of-range dates, future birth years, and bad YAML into `createOpeningDraft`/`openingNode`;<br>2. Inject 15–30 adversarial bookkeeper JSONs (bad keys, custom factions, unique gear transfer, missing removes, location edits, closing arcs, broken JSON) via `host.pushResponse`;<br>3. Route 6–10 high-weight characters together;<br>4. Verify `api.bundle.themes` IDs, bases, defaults, CSS safety, zero external links, and dark/light/390px previews via `theme-tool.mjs preview` | **Pass**: No uncaught exceptions or invalid derived values; ownership transfers match routing/prompts; adversarial outputs handled per protocol; crowded scenes degrade cleanly; themes valid with zero overflow.<br>**Fail**: Work-agnostic prompt/validator/UI bugs → C-class ticket; card schema/theme gaps → A-class | Deliberately invalid model commands correctly rejected into `失败` are **expected passes** |

---

## 2. `mount-card.mjs` Offline Script Template

Place scripts under `<temp-dir>` and replace the import path with the actual path to this skill's `scripts/mount-card.mjs`:

```js
import assert from 'node:assert/strict';
import path from 'node:path';
import {mountCard, snapshotHashes, probeCard} from './scripts/mount-card.mjs';

const projectDir = process.env.PLAYTEST_PROJECT_DIR;
const cardPath = process.env.PLAYTEST_CARD_PATH;

const beforeSnap = await snapshotHashes([path.join(projectDir, 'worldbook'), cardPath]);
const {api, mode, cardMeta, host, cleanup} = await mountCard(cardPath);
try {
  const probe = probeCard(api, {disableGroups: ['<protagonistGroupID>']});
  console.log(
    'mode:', mode,
    'sha:', cardMeta.sha256.slice(0, 12),
    'defaultProfiles:', probe.defaultProfiles.length,
    'autoConfirmRatio:', probe.eventTreeHealth.autoConfirmRatio,
    'compoundNameIds:', probe.eventTreeHealth.compoundNameIds.length,
    'multiCategoryBranchEvents:', probe.eventTreeHealth.multiCategoryBranchEvents.length,
    'worldEventsWithCore:', probe.eventTreeHealth.coreParticipantHealth.worldEventsWithCore.length,
    'zeroChangeLeafEvents:', probe.eventTreeHealth.zeroChangeLeafEvents.count,
  );

  const draft = api.createOpeningDraft({
    protocol: api.protocol,
    catalog: api.catalog,
    decl: api.decl,
    defaults: api.bundle.opening,
    openingSpec: {
      openingGreeting: api.bundle.openingGreeting,
      commands: api.bundle.openingCommands,
      optionalPresent: api.bundle.openingOptionalPresent,
      requiredGroups: api.bundle.openingRequiredGroups,
      planOpenings: api.bundle.planOpenings,
    },
  });
  const ui = api.openingNode(draft, {compact: false});
  const submitBtn = host.findNode(ui.node ?? ui, n => n.tag === 'button');
  assert.ok(ui && submitBtn);

  const cardThemes = Array.isArray(api.bundle.themes) ? api.bundle.themes : [];
  for (const theme of cardThemes) {
    assert.ok(theme.id && theme.name);
    assert.doesNotMatch(String(theme.css ?? ''), /https?:\/\//iu);
  }

  let state = api.seal(api.protocol, api.bundle.opening);
  const routed = api.route(api.quietRouter, state, ['first turn input']);
  assert.ok(api.renderContext(routed.context).length > 0);

  host.pushResponse(JSON.stringify({
    时间: {方式: '不变', 日期: '', 事件ID: ''},
    地点: {地标: '', 场景: ''},
    在场: [],
    发生的事件: [],
    新情况: [],
  }));
  const loop = await api.runKeeperLoop({
    keeper: api.keeper,
    base: state,
    input: 'advance story',
    narration: 'The group pauses briefly with no state change.',
    config: {应答格式: '提示词'},
    attempts: 2,
    call: api.callKeeper,
    isCurrent: () => true,
  });
  assert.equal(loop.stale, false);
  assert.ok(loop.best && loop.best.outcome.失败.length === 0);
  assert.ok(host.calls.length >= 1);
} finally {
  cleanup();
}

const afterSnap = await snapshotHashes([path.join(projectDir, 'worldbook'), cardPath]);
assert.equal(afterSnap.fileCount, beforeSnap.fileCount);
assert.equal(afterSnap.rootSha256, beforeSnap.rootSha256);
```

### `eventTreeHealth` Probe Metrics

| Metric | Meaning | Triage Guidance |
|---|---|---|
| `confirmStrategyCounts` / `autoConfirmRatio` | Counts per policy and `auto` share | On large cards (≥ 50 events) with zero `conditional` or ≥ 90% `auto`, move skippable personal encounters to `conditional` (**A-class**); keep macro anchors (**B-class**) |
| `compoundNameIds` | Events matching bundling conjunctions (`、`, `+`, `/`, `&`, `以及`, `及其`, `并与`, `暨`, infix `与/及/并/兼`) | Run the 4 mechanical split tests: split bundles (**A-class**) or document indivisible interactions (**B-class**) |
| `multiCategoryBranchEvents` | Events touching ≥ 3 fields/roots or ≥ 3 `outcomes` items | Detect hidden bundles: split independently branchable beats (**A-class**) or keep single major events (**B-class**) |
| `coreParticipantHealth` | `{worldEventsWithCore, crowdedCoreEvents, maxCoreCount}` | Clear `core_participants` on world events to `[]` unless truly required (**A-class**); trim bystanders from ≥ 5-participant events |
| `zeroChangeLeafEvents` | Events with empty `changes` and zero downstream/profile/arc/opening references | Demote backstory/filler (**A-class**); keep player-alterable highlights with rationale (**B-class**) |

---

## 3. Severity × Ownership Three-Way Triage

- **P0 (Crash / Hard Spoiler)**: Uncaught exception, sealing/routing crash, severe future spoiler in default profile.
- **P1 (Major Experience Defect)**: Single-branch turning point overwrites player intervention, wrong default stage, missing bookkeeper prompt fields causing frequent sync failures.
- **P2 (Boundary Polish)**: Minor phrasing hints, budget tuning, edge-case UX polish.

| Ownership | Definition | Action |
|---|---|---|
| **A. Card defect (fix now)** | Content/structure/theme flaw triggered under normal or plausible play | Route to `ygg-edit` (or `ygg-theme`) → re-run `ygg check` & `ygg pack` → re-verify |
| **B. Reasonable boundary (document)** | Inherent canon/budget trade-off where forcing a fix breaks the main story | Document under "Known Boundaries" in release notes; leave canon intact |
| **C. Engine / protocol ticket** | Work-agnostic framework, opening UI, routing, or prompt defect | Distill minimal repro and file upstream issue |

---

## 4. Optional Dual-Blind Tracks (Multi-Model Setups)

- **Narrative & Lore Track**: D1 default profiles, D2 branch isolation, D3 narrative/location tension, D4 ghost references.
- **Systems Adversarial Track**: D5 opening UI + 15–30 sync adversarial + crowded scene + `bundle.themes`, D3 eviction curve, D4 graph dependencies.

Merge and deduplicate both redacted reports under `P0–P2 × A/B/C`.

---

## 5. Redacted Report Template

Use `<project-dir>`, `<packaged-card>`, and `<temp-dir>` only (no absolute host paths):

```markdown
# Offline Five-Axis Card Playtest Report

- **Card**: <name> (version <ver>, ID `<cardID>`)
- **Artifact**: `<bytes> B` (`sha256: <12hex>…`), embedded script `<esmBytes> B` (`esmSha256: <12hex>…`)
- **Manifest**: Worldbook `<hash12>…` | Program `<fp12>…` | Mount `<hook / legacy-export>`
- **Read-only proof**: start `rootSha256: <start>` (`<fileCount>` files) == end `rootSha256: <end>`

## Five-Axis Summary

| Axis | Scenario | Metrics | Result |
|---|---|---|---|
| D1 Default-stage spoilers | `<N>` default profiles + early presence route | `<K>` spoiler/stage hits | Pass / Fix |
| D2 Hijack turning points | `<N>` high-risk auto-confirm events + `<Y>` years | `<K>` single-branch overrides | Pass / Fix |
| D3 Multi-year budget curve | Solo vs. core-city for `<Y>` years | Eviction: solo `<Y1>` / city `<Y2>` | Pass / Boundary |
| D4 Disable protagonist | Disable `<id>` + full-text ref scan | `<T>` total: `<D>` direct + `<C>` cascade + `<S>` live; `<M>` text refs | Boundary / Fix |
| D5 UI + sync + crowd + themes | `<N1>` UI + `<N2>` sync + `<N3>` crowd + `<N4>` themes | `<P>/<Total>` pass, `<Chars>` chars | Pass / Ticket |

## Findings (P0–P2 × A/B/C)

| ID | Axis | Severity | Owner | Location & Issue | Action |
|---|---|---|---|---|---|
| F-01 | D1 | P1 | A | `characters/<ID>/profiles/<default>` contains late-game outcome | Route to `ygg-edit` and repack |
| F-02 | D4 | P2 | B | Disabling protagonist stops `<D+C>/<T>` events | Document known boundary |
| F-03 | D5 | P1 | C | Bad input throws uncaught exception | File minimal upstream issue |

## Release Verdict

- **Verdict**: Approved for SillyTavern / Hold for A-class P0–P1 fixes & repack
```
