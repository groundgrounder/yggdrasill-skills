import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import * as fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {fileURLToPath} from 'node:url';
import {promisify} from 'node:util';
import {mountCard, snapshotHashes, probeCard} from '../skills/ygg-playtest/scripts/mount-card.mjs';

const execFileAsync = promisify(execFile);
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MOUNT_SCRIPT = path.join(REPO_ROOT, 'skills', 'ygg-playtest', 'scripts', 'mount-card.mjs');

async function runMountCli(args, cwd = REPO_ROOT) {
  try {
    const {stdout, stderr} = await execFileAsync(process.execPath, [MOUNT_SCRIPT, ...args], {cwd});
    return {code: 0, stdout, stderr};
  } catch (error) {
    return {code: error.code ?? 1, stdout: error.stdout ?? '', stderr: error.stderr ?? ''};
  }
}

function makeSyntheticFixtures() {
  const decl = {
    calendar: {前缀: '纪元', 年位数: 3, 月数: 12, 每月天数: 30},
    classification: {
      主类型: ['世界', '势力', '个人'],
      世界事件: '世界',
      标签: ['节点'],
      事件结果: {纪事存照: [], 关系变化: [], 职位变化: [], 装备变动: []},
    },
    variables: {角色: {}, 本局: {}},
    marks: {},
  };

  const catalog = {
    groups: [
      {
        id: '主角甲',
        内容: {
          显示名: '林甲',
          档案: [
            {档案ID: '少年', 默认: true, 生效条件: null},
            {档案ID: '成年', 生效条件: {事件确认: {事件ID: '山门试炼'}}},
          ],
        },
        档案: [
          {id: '少年', 基本信息: {原文: '林甲少年时期身形清瘦。'}, 角色印象: {原文: '行事沉稳。'}},
          {id: '成年', 基本信息: {原文: '林甲成年后已独当一面。'}, 角色印象: {原文: '内敛果断。'}},
        ],
      },
      {
        id: '同行乙',
        内容: {
          显示名: '苏乙',
          档案: [{档案ID: '默认', 默认: true, 生效条件: null}],
        },
        档案: [
          {id: '默认', 基本信息: {原文: '苏乙常携药囊。'}, 角色印象: {原文: '语气温和。'}},
        ],
      },
    ],
    entries: {},
    chains: [
      {
        id: '北境风波',
        内容: {概述: '北境动荡之始', 事件: ['山门试炼', '风雪夜奔'], 结局: [{事件ID: '风雪夜奔'}]},
      },
    ],
    worldlines: [],
    openingPlans: [],
    openingOptions: null,
    events: [
      {
        id: '山门试炼',
        内容: {
          主类型: '个人',
          确认策略: '条件确认',
          核心参与者: ['主角甲'],
          事件结果: ['关系变化'],
          分支: [{分支ID: '通过', 变化: [{路径: '角色.主角甲.关系.同行乙', 操作: '设定', 值: '同门'}]}],
        },
      },
      {
        id: '风雪夜奔',
        内容: {
          主类型: '个人',
          确认策略: '条件确认',
          核心参与者: [],
          门槛: {事件确认: {事件ID: '山门试炼'}},
          事件结果: ['纪事存照'],
          分支: [{分支ID: '默认', 变化: []}],
        },
      },
      {
        id: '北境大雪',
        内容: {
          主类型: '世界',
          确认策略: '自动确认',
          核心参与者: [],
          事件结果: ['纪事存照'],
          分支: [{分支ID: '默认', 变化: []}],
        },
      },
      {
        id: '出征兼巡边',
        内容: {
          主类型: '世界',
          确认策略: '自动确认',
          核心参与者: ['主角甲'],
          事件结果: ['关系变化', '职位变化', '装备变动'],
          分支: [{分支ID: '默认', 变化: []}],
        },
      },
    ],
  };

  const manifest = {
    卡ID: 'synthetic-demo',
    卡版本: '0.1.0',
    程序版本: '0.8.1',
    程序指纹: 'a'.repeat(64),
    世界书哈希: 'b'.repeat(64),
  };

  return {decl, catalog, manifest};
}

function buildSyntheticCardJson({withHook = true} = {}) {
  const {decl, catalog, manifest} = makeSyntheticFixtures();
  const payloadLiteral = JSON.stringify({decl, catalog, manifest});
  const embeddedEsm = [
    `const __data = ${payloadLiteral};`,
    'const manifest = __data.manifest;',
    'const decl = __data.decl;',
    'const catalog = __data.catalog;',
    'const bundle = {manifest, opening: {世界线: null}, openingCommands: []};',
    'const protocol = {kind: "synthetic"};',
    'const router = {kind: "synthetic"};',
    'const seal = (_p, o) => ({...o, sealed: true});',
    'const route = (_r, state) => ({context: {text: state.sealed ? "sealed-ok" : "raw"}});',
    'if (typeof globalThis.toastr?.success === "function") globalThis.toastr.success("mounted");',
    withHook
      ? 'if (typeof globalThis.__YGG_PLAYTEST_HOOK__ === "function") { globalThis.__YGG_PLAYTEST_HOOK__(Object.freeze({bundle, manifest, catalog, decl, protocol, router, seal, route})); }'
      : '',
  ].join('\n');

  return {
    spec: 'chara_card_v3',
    spec_version: '3.0',
    data: {
      name: '合成试玩示范卡',
      character_version: '0.1.0',
      extensions: {
        tavern_helper: {
          scripts: [{name: '世界树', content: embeddedEsm}],
        },
      },
    },
  };
}

test('mount-card.mjs 严格零外部依赖，仅使用 node:* 内置模块', async () => {
  const source = await fs.readFile(MOUNT_SCRIPT, 'utf8');
  const imports = [...source.matchAll(/^\s*import\s+[\s\S]*?\s+from\s+['"]([^'"]+)['"]/gmu)].map(m => m[1]);
  assert.ok(imports.length >= 3);
  for (const spec of imports) {
    assert.ok(spec.startsWith('node:'), `禁止非 node:* 依赖：${spec}`);
  }
  assert.doesNotMatch(source, /\brequire\s*\(/u);
});

test('mount-card.mjs：hook 模式挂载、globalThis 完整还原与 legacy-export 旧包回退', async t => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'ygg-mount-test-'));
  t.after(() => fs.rm(tmpDir, {recursive: true, force: true}));

  const hookCardPath = path.join(tmpDir, 'hook-card.json');
  const legacyCardPath = path.join(tmpDir, 'legacy-card.json');
  await fs.writeFile(hookCardPath, JSON.stringify(buildSyntheticCardJson({withHook: true})));
  await fs.writeFile(legacyCardPath, JSON.stringify(buildSyntheticCardJson({withHook: false})));

  const tracked = ['$', 'SillyTavern', 'toastr', 'generateRaw', '__YGG_PLAYTEST_HOOK__'];
  const before = new Map(tracked.map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));

  // 1. Hook mode
  const mounted = await mountCard(hookCardPath);
  try {
    assert.equal(mounted.mode, 'hook');
    assert.equal(Object.isFrozen(mounted.api), true);
    assert.equal(mounted.cardMeta.name, '合成试玩示范卡');
    assert.match(mounted.cardMeta.sha256, /^[0-9a-f]{64}$/);
    assert.match(mounted.cardMeta.esmSha256, /^[0-9a-f]{64}$/);
    assert.ok(mounted.host.toasts.some(item => item.level === 'success'));
    mounted.host.pushResponse('{"ok":true}');
    const raw = await globalThis.generateRaw({prompt: 'test'});
    assert.equal(raw, '{"ok":true}');
    assert.equal(mounted.host.calls.length, 1);

    const sealed = mounted.api.seal(mounted.api.protocol, mounted.api.bundle.opening);
    assert.equal(mounted.api.route(mounted.api.router, sealed).context.text, 'sealed-ok');
  } finally {
    mounted.cleanup();
  }

  for (const key of tracked) {
    assert.deepEqual(Object.getOwnPropertyDescriptor(globalThis, key), before.get(key), `cleanup 未还原 globalThis.${key}`);
  }

  // 2. Legacy fallback mode
  const legacy = await mountCard(legacyCardPath);
  try {
    assert.equal(legacy.mode, 'legacy-export');
    assert.equal(Object.isFrozen(legacy.api), true);
    assert.equal(legacy.cardMeta.manifest.卡ID, 'synthetic-demo');
    assert.equal(legacy.api.catalog.events.length, 4);
  } finally {
    legacy.cleanup();
  }
});

test('mount-card.mjs：probeCard 指标、CLI --probe 脱敏输出、snapshotHashes 防篡改与负例拦截', async t => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'ygg-mount-probe-'));
  t.after(() => fs.rm(tmpDir, {recursive: true, force: true}));

  const cardPath = path.join(tmpDir, 'synthetic-card.json');
  await fs.writeFile(cardPath, JSON.stringify(buildSyntheticCardJson({withHook: true})));

  const mounted = await mountCard(cardPath);
  let directProbe;
  try {
    directProbe = probeCard(mounted.api, {disableGroups: ['主角甲']});
    assert.equal(directProbe.counts.groups, 2);
    assert.equal(directProbe.counts.events, 4);
    assert.equal(directProbe.defaultProfiles.length, 2);
    assert.deepEqual(directProbe.disabledImpact.directIds, ['出征兼巡边', '山门试炼']);
    assert.deepEqual(directProbe.disabledImpact.cascadeIds, ['风雪夜奔']);
    assert.deepEqual(directProbe.eventTreeHealth.compoundNameIds, ['出征兼巡边']);
    assert.deepEqual(directProbe.eventTreeHealth.multiCategoryBranchEvents, ['出征兼巡边']);
    assert.deepEqual(directProbe.eventTreeHealth.coreParticipantHealth.worldEventsWithCore, ['出征兼巡边']);
  } finally {
    mounted.cleanup();
  }

  const cliJson = await runMountCli([cardPath, '--probe', '--disable-group', '主角甲', '--json']);
  assert.equal(cliJson.code, 0, cliJson.stderr);
  assert.ok(!cliJson.stdout.includes(tmpDir), 'JSON 输出不得泄露宿主机临时路径');
  assert.ok(!cliJson.stdout.includes(REPO_ROOT), 'JSON 输出不得泄露宿主机仓库路径');
  assert.deepEqual(JSON.parse(cliJson.stdout).probe, directProbe);

  // snapshotHashes 防篡改 & 不跟随符号链接
  const subDir = path.join(tmpDir, 'sample');
  await fs.mkdir(subDir, {recursive: true});
  const fileA = path.join(subDir, 'a.txt');
  const outsideFile = path.join(tmpDir, 'outside.txt');
  await fs.writeFile(fileA, 'v1\n');
  await fs.writeFile(outsideFile, 'ext-v1\n');
  await fs.symlink(outsideFile, path.join(subDir, 'link.txt'));

  const snap1 = await snapshotHashes([subDir, cardPath]);
  await fs.writeFile(outsideFile, 'ext-v2\n');
  const snap2 = await snapshotHashes([subDir, cardPath]);
  assert.equal(snap2.rootSha256, snap1.rootSha256, '修改软链目标不应影响快照哈希');

  await fs.writeFile(fileA, 'v2\n');
  const snap3 = await snapshotHashes([subDir, cardPath]);
  assert.notEqual(snap3.rootSha256, snap1.rootSha256, '修改目录内文件应触发哈希变化');

  // CLI 负例拦截
  const badJsonPath = path.join(tmpDir, 'bad.json');
  await fs.writeFile(badJsonPath, '{broken');
  const plainCardPath = path.join(tmpDir, 'plain.json');
  await fs.writeFile(plainCardPath, JSON.stringify({name: '普通卡', data: {name: '普通卡'}}));

  const cases = [
    [[], /请提供待挂载的角色卡/u],
    [[cardPath], /--probe/u],
    [[path.join(tmpDir, 'missing.json'), '--probe'], /无法读取角色卡文件/u],
    [[badJsonPath, '--probe'], /不是合法 JSON/u],
    [[plainCardPath, '--probe'], /不含世界树内嵌脚本/u],
    [[cardPath, '--probe', '--bad-flag'], /未知选项/u],
  ];
  for (const [args, pattern] of cases) {
    const res = await runMountCli(args);
    assert.equal(res.code, 1, `负例应退出码 1：${args.join(' ')}`);
    assert.match(res.stderr, pattern);
  }
});
