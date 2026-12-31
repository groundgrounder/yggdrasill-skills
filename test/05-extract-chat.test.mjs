import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import * as fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {fileURLToPath} from 'node:url';
import {promisify} from 'node:util';
import {
  cleanText,
  extractChatJsonl,
  scanWorldbookIndex,
  runCli,
} from '../skills/ygg-canonize/scripts/extract-chat.mjs';

const execFileAsync = promisify(execFile);
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT_PATH = path.join(REPO_ROOT, 'skills', 'ygg-canonize', 'scripts', 'extract-chat.mjs');

async function spawnNode(script, args, cwd) {
  try {
    const {stdout, stderr} = await execFileAsync(process.execPath, [script, ...args], {cwd});
    return {code: 0, stdout, stderr};
  } catch (error) {
    return {code: error.code ?? 1, stdout: error.stdout ?? '', stderr: error.stderr ?? ''};
  }
}

test('extract-chat.mjs 严格零外部依赖，仅使用 node:* 内置模块', async () => {
  const source = await fs.readFile(SCRIPT_PATH, 'utf8');
  const imports = [...source.matchAll(/^\s*import\s+[\s\S]*?\s+from\s+['"]([^'"]+)['"]/gmu)].map(m => m[1]);
  assert.ok(imports.length > 0);
  for (const spec of imports) {
    assert.ok(spec.startsWith('node:'), `禁止非 node:* 依赖：${spec}`);
  }
  assert.doesNotMatch(source, /\brequire\s*\(/u);
});

test('extract-chat.mjs：去噪、世界树抽取、冲突扫描、楼层截断、非世界树拦截与孤立零依赖运行', async t => {
  const tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'ygg-canonize-test-'));
  t.after(() => fs.rm(tmpRoot, {recursive: true, force: true}));

  // 最小本地世界书索引夹具
  const wbDir = path.join(tmpRoot, 'demo-wb');
  await fs.mkdir(path.join(wbDir, '角色', '林越', '档案', '初始'), {recursive: true});
  await fs.writeFile(path.join(wbDir, '角色', '林越', '角色组.yaml'), '显示名: 林越\n别名:\n  - 越哥\n  - 阿越\n');
  await fs.mkdir(path.join(wbDir, '历史', '事件', '雨夜相逢'), {recursive: true});
  await fs.mkdir(path.join(wbDir, '历史', '事件', '茶肆初遇'), {recursive: true});
  await fs.mkdir(path.join(wbDir, '历史', '开局方案'), {recursive: true});
  await fs.writeFile(path.join(wbDir, '历史', '开局方案', '序幕.yaml'), '概述: 序幕\n');
  await fs.mkdir(path.join(wbDir, '历史', '世界线'), {recursive: true});
  await fs.writeFile(path.join(wbDir, '历史', '世界线', '正线.yaml'), '概述: 正线\n');

  const yggRecord = {
    运行清单: {卡ID: 'demo-card', 卡版本: '1.0.0', 程序版本: '0.8.1', 程序指纹: 'a'.repeat(64), 兼容程序: []},
    本局: {
      世界: {当前时间: '纪元001年03月15日', 当前地点: {地标: '青石巷', 场景: '雨夜茶肆'}},
      开局: {
        已封卷: true,
        世界线: '正线',
        角色组: {林越: {启用: true}},
        玩家: {模式: '自建', 档案: {姓名: '阿越', 性别: '男'}, 初始能力: {}, 初始装备: []},
      },
      角色: {},
      事件: {
        '初次登场·林越': {状态: 1, 分支: '初始化', 实际时间: '纪元001年03月10日'},
        茶肆初遇: {状态: 1, 分支: '结伴', 实际时间: '纪元001年03月12日', 实际参与者: ['林越']},
        旧巷伏击: {状态: 1, 分支: '完成', 实际时间: '纪元001年03月15日', 摘要: '击退蒙面客', 实际参与者: ['林越', '玩家']},
        雨夜相逢: {状态: 1, 分支: '完成', 实际时间: '纪元001年03月15日', 摘要: '同名动态事件', 实际参与者: ['林越']},
      },
      待定项: [],
      动态伏笔: [{伏笔ID: '密信来历', 内容: '半张密信', 相关角色: ['林越'], 相关地点: '青石巷', 预计时间: '纪元001年04月01日'}],
    },
  };

  const yggJsonl = [
    JSON.stringify({user_name: '旅人', character_name: '世界树'}),
    JSON.stringify({message_id: 0, is_user: false, mes: '<style>.x{}</style>序幕开启。<script>alert(1)</script>'}),
    JSON.stringify({message_id: 1, is_user: true, mes: '<comment>场外注</comment>我推开茶肆木门。'}),
    JSON.stringify({
      message_id: 2,
      is_user: false,
      swipe_id: 1,
      swipes: ['旧草稿', '<think>内部推理<thinking>嵌套</thinking></think><thought>杂念</thought><reasoning>推演</reasoning>雨声渐急，林越抬眼望来。<命令>写场景: {}</命令>'],
      variables: [null, {世界树: yggRecord}],
    }),
    JSON.stringify({message_id: 3, is_user: true, mes: '把密信收好再走。'}),
  ].join('\n');

  const yggFile = path.join(tmpRoot, 'ygg-chat.jsonl');
  await fs.writeFile(yggFile, yggJsonl, 'utf8');

  assert.equal(cleanText('<think>秘</think>正文<comment>注</comment> <命令>x</命令>尾'), '正文 尾');

  const wbIdx = await scanWorldbookIndex(wbDir);
  assert.deepEqual(wbIdx.groups, ['林越']);
  assert.deepEqual(wbIdx.events, ['茶肆初遇', '雨夜相逢']);

  const extracted = extractChatJsonl(yggJsonl, {worldbookIndex: wbIdx});
  assert.equal(extracted.ok, true);
  assert.equal(extracted.mode, 'yggdrasill');
  assert.equal(extracted.floorCount, 4);
  assert.equal(extracted.yggFloorCount, 1);
  assert.equal(extracted.stateSummary.当前时间, '纪元001年03月15日');
  assert.equal(extracted.stateSummary.动态事件列表.length, 2);
  assert.equal(extracted.turns[2].text, '雨声渐急，林越抬眼望来。');
  assert.equal(extracted.conflicts.some(c => c.类型 === 'custom_player_conflict'), true);
  assert.equal(extracted.conflicts.some(c => c.类型 === 'dynamic_event_id_conflict'), true);
  assert.equal(extracted.compatHint.初步级别, 'B');

  // --from / --to 楼层截取
  const sliced = extractChatJsonl(yggJsonl, {fromFloor: 1, toFloor: 2, worldbookIndex: wbIdx});
  assert.deepEqual(sliced.turns.map(turn => turn.floor), [1, 2]);

  // 非世界树 .jsonl 默认硬拦截（退出码 2）与 --allow-plain 降级
  const plainJsonl = [
    JSON.stringify({user_name: '玩家', character_name: '普通卡'}),
    JSON.stringify({message_id: 0, is_user: true, mes: '你好'}),
    JSON.stringify({message_id: 1, is_user: false, mes: '<think>思考</think>欢迎来到茶馆。'}),
  ].join('\n');
  const plainFile = path.join(tmpRoot, 'plain-chat.jsonl');
  await fs.writeFile(plainFile, plainJsonl, 'utf8');

  let blockedOut = '';
  const blockedCode = await runCli([plainFile, '--json'], {
    stdout: {write: s => { blockedOut += String(s); }},
    stderr: {write: () => {}},
  });
  assert.equal(blockedCode, 2);
  assert.equal(JSON.parse(blockedOut).code, 'canonize.plain_blocked');

  let plainOut = '';
  const plainCode = await runCli([plainFile, '--allow-plain', '--json'], {
    stdout: {write: s => { plainOut += String(s); }},
    stderr: {write: () => {}},
  });
  assert.equal(plainCode, 0);
  assert.equal(JSON.parse(plainOut).mode, 'plain');

  // 脱离仓库复制到 /tmp 独立运行
  const isoDir = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), 'ygg-canonize-iso-')));
  t.after(() => fs.rm(isoDir, {recursive: true, force: true}));
  const isoScript = path.join(isoDir, 'extract-chat.mjs');
  await fs.copyFile(SCRIPT_PATH, isoScript);

  const isoHelp = await spawnNode(isoScript, ['--help'], isoDir);
  assert.equal(isoHelp.code, 0, isoHelp.stderr);
  assert.match(isoHelp.stdout, /用法：node extract-chat\.mjs/u);
  assert.match(isoHelp.stdout, /轮次/u);
  assert.doesNotMatch(isoHelp.stdout, /楼层|末楼/u);

  const isoYgg = await spawnNode(isoScript, [yggFile, '--worldbook', wbDir, '--from', '1', '--to', '2', '--json'], isoDir);
  assert.equal(isoYgg.code, 0, isoYgg.stderr);
  assert.equal(JSON.parse(isoYgg.stdout).conflicts.length, 2);

  // 人类可读输出改用“轮次”
  const isoText = await spawnNode(isoScript, [yggFile, '--worldbook', wbDir], isoDir);
  assert.equal(isoText.code, 0, isoText.stderr);
  assert.match(isoText.stdout, /轮次统计：总计 4 轮，世界树记录 1 轮/u);
  assert.doesNotMatch(isoText.stdout, /楼层|第 \d+ 楼|\d+ 楼/u);
});

test('extract-chat.mjs：通过真实符号链接路径直接调用 CLI 正常触发主入口', async t => {
  const tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'ygg-canonize-sym-'));
  t.after(() => fs.rm(tmpRoot, {recursive: true, force: true}));

  const plainFile = path.join(tmpRoot, 'chat.jsonl');
  await fs.writeFile(
    plainFile,
    [
      JSON.stringify({user_name: '玩家', character_name: '测试'}),
      JSON.stringify({message_id: 0, is_user: true, mes: '你好'}),
      JSON.stringify({message_id: 1, is_user: false, mes: '欢迎来到软链测试。'}),
    ].join('\n'),
    'utf8',
  );

  // 1. 符号链接直指脚本文件
  const fileLink = path.join(tmpRoot, 'extract-chat-link.mjs');
  await fs.symlink(SCRIPT_PATH, fileLink);
  const helpViaFile = await spawnNode(fileLink, ['--help'], tmpRoot);
  assert.equal(helpViaFile.code, 0, helpViaFile.stderr);
  assert.match(helpViaFile.stdout, /用法：node extract-chat\.mjs/u);

  // 2. 符号链接指向父目录（模拟 macOS /var -> /private/var 软链路径）
  const dirLink = path.join(tmpRoot, 'scripts-link');
  await fs.symlink(path.dirname(SCRIPT_PATH), dirLink);
  const extractViaDir = await spawnNode(
    path.join(dirLink, 'extract-chat.mjs'),
    [plainFile, '--allow-plain', '--json'],
    tmpRoot,
  );
  assert.equal(extractViaDir.code, 0, extractViaDir.stderr);
  assert.equal(JSON.parse(extractViaDir.stdout).mode, 'plain');
});

test('extract-chat.mjs：支持纯英文 worldbook/ 索引扫描并拦截同槽位双语冲突', async t => {
  const tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'ygg-canonize-en-'));
  t.after(() => fs.rm(tmpRoot, {recursive: true, force: true}));

  // 1. 纯英文 worldbook/ 目录结构（从项目根和直接 worldbook/ 均应解析成功）
  const enProj = path.join(tmpRoot, 'en-proj');
  const enWb = path.join(enProj, 'worldbook');
  await fs.mkdir(path.join(enWb, 'characters', 'arthur', 'profiles', 'youth'), {recursive: true});
  await fs.writeFile(
    path.join(enWb, 'characters', 'arthur', 'group.yaml'),
    'display_name: King Arthur\naliases:\n  - Pendragon\n  - Wart\n',
  );
  await fs.mkdir(path.join(enWb, 'history', 'events', 'sword-in-stone'), {recursive: true});
  await fs.mkdir(path.join(enWb, 'history', 'opening-plans'), {recursive: true});
  await fs.writeFile(path.join(enWb, 'history', 'opening-plans', 'camelot-dawn.yaml'), 'summary: Dawn\n');
  await fs.mkdir(path.join(enWb, 'history', 'worldlines'), {recursive: true});
  await fs.writeFile(path.join(enWb, 'history', 'worldlines', 'main.yaml'), 'summary: Main\n');
  await fs.mkdir(path.join(enWb, 'settings'), {recursive: true});

  const idxFromProj = await scanWorldbookIndex(enProj);
  const idxFromWb = await scanWorldbookIndex(enWb);
  assert.deepEqual(idxFromProj, idxFromWb);
  assert.deepEqual(idxFromWb.groups, ['arthur']);
  assert.deepEqual(idxFromWb.groupDetails[0].显示名, 'King Arthur');
  assert.deepEqual(idxFromWb.groupDetails[0].别名, ['Pendragon', 'Wart']);
  assert.deepEqual(idxFromWb.groupDetails[0].已有档案, ['youth']);
  assert.deepEqual(idxFromWb.events, ['sword-in-stone']);
  assert.deepEqual(idxFromWb.openingPlans, ['camelot-dawn']);
  assert.deepEqual(idxFromWb.worldlines, ['main']);
  assert.deepEqual(idxFromWb.nameOwners.Pendragon, ['arthur']);

  // 2. 冲突拦截：项目根同时存在 worldbook/ 与 世界书/
  const dupRoot = path.join(tmpRoot, 'dup-root');
  await fs.mkdir(path.join(dupRoot, 'worldbook'), {recursive: true});
  await fs.mkdir(path.join(dupRoot, '世界书'), {recursive: true});
  await assert.rejects(() => scanWorldbookIndex(dupRoot), /双语冲突/u);

  // 3. 冲突拦截：worldbook 内同时存在 characters/ 与 角色/
  const dupSlot = path.join(tmpRoot, 'dup-slot');
  await fs.mkdir(path.join(dupSlot, 'characters'), {recursive: true});
  await fs.mkdir(path.join(dupSlot, '角色'), {recursive: true});
  await assert.rejects(() => scanWorldbookIndex(dupSlot), /双语冲突/u);

  // 4. 冲突拦截：角色目录内同时存在 group.yaml 与 角色组.yaml
  const dupGroupFile = path.join(tmpRoot, 'dup-group-file');
  await fs.mkdir(path.join(dupGroupFile, 'characters', 'g1'), {recursive: true});
  await fs.writeFile(path.join(dupGroupFile, 'characters', 'g1', 'group.yaml'), 'display_name: A\n');
  await fs.writeFile(path.join(dupGroupFile, 'characters', 'g1', '角色组.yaml'), '显示名: B\n');
  await assert.rejects(() => scanWorldbookIndex(dupGroupFile), /双语冲突/u);

  // 5. 冲突拦截：同 group.yaml 内混写 display_name 与 显示名
  const dupGroupKey = path.join(tmpRoot, 'dup-group-key');
  await fs.mkdir(path.join(dupGroupKey, 'characters', 'g1'), {recursive: true});
  await fs.writeFile(
    path.join(dupGroupKey, 'characters', 'g1', 'group.yaml'),
    'display_name: A\n显示名: B\n',
  );
  await assert.rejects(() => scanWorldbookIndex(dupGroupKey), /双语键冲突/u);

  // 6. 冲突拦截：history 内同时存在 events/ 与 事件/
  const dupHistory = path.join(tmpRoot, 'dup-history');
  await fs.mkdir(path.join(dupHistory, 'history', 'events'), {recursive: true});
  await fs.mkdir(path.join(dupHistory, 'history', '事件'), {recursive: true});
  await assert.rejects(() => scanWorldbookIndex(dupHistory), /双语冲突/u);
});
