import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import * as fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {fileURLToPath} from 'node:url';
import {promisify} from 'node:util';
import zlib from 'node:zlib';
import {
  parsePngCard,
  parseInputFile,
  detectFeatures,
  unpackCards,
  runCli,
} from '../skills/ygg-migrate/scripts/unpack-card.mjs';

const execFileAsync = promisify(execFile);
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT_PATH = path.join(REPO_ROOT, 'skills', 'ygg-migrate', 'scripts', 'unpack-card.mjs');
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function makeChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const dataBuf = Buffer.isBuffer(data) ? data : Buffer.from(data);
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(dataBuf.length, 0);
  const crcBuf = Buffer.alloc(4);
  return Buffer.concat([lenBuf, typeBuf, dataBuf, crcBuf]);
}

function makeIhdr() {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(1, 0);
  ihdr.writeUInt32BE(1, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  return makeChunk('IHDR', ihdr);
}

function makeTextChunk(keyword, text) {
  return makeChunk('tEXt', Buffer.concat([Buffer.from(keyword, 'latin1'), Buffer.from([0]), Buffer.from(text, 'latin1')]));
}

function makeZtxtChunk(keyword, text) {
  const compressed = zlib.deflateSync(Buffer.from(text, 'latin1'));
  return makeChunk('zTXt', Buffer.concat([Buffer.from(keyword, 'latin1'), Buffer.from([0, 0]), compressed]));
}

function makeItxtChunk(keyword, text, compressed = true) {
  const payload = compressed ? zlib.deflateSync(Buffer.from(text, 'utf8')) : Buffer.from(text, 'utf8');
  return makeChunk(
    'iTXt',
    Buffer.concat([
      Buffer.from(keyword, 'latin1'),
      Buffer.from([0, compressed ? 1 : 0, 0, 0, 0]),
      payload,
    ]),
  );
}

function buildPng(extraChunks = []) {
  return Buffer.concat([PNG_SIGNATURE, makeIhdr(), ...extraChunks, makeChunk('IEND', Buffer.alloc(0))]);
}

function encodeCardBase64(obj) {
  return Buffer.from(JSON.stringify(obj), 'utf8').toString('base64');
}

async function runScript(args, cwd = REPO_ROOT) {
  try {
    const {stdout, stderr} = await execFileAsync(process.execPath, [SCRIPT_PATH, ...args], {cwd});
    return {code: 0, stdout, stderr};
  } catch (error) {
    return {code: error.code ?? 1, stdout: error.stdout ?? '', stderr: error.stderr ?? ''};
  }
}

async function makeTempDir(t, prefix = 'ygg-migrate-test-') {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), prefix));
  t.after(() => fs.rm(dir, {recursive: true, force: true}));
  return dir;
}

test('unpack-card.mjs 严格零外部依赖（仅导入 node:* 内置模块）', async () => {
  const src = await fs.readFile(SCRIPT_PATH, 'utf8');
  const imports = [...src.matchAll(/^\s*import\s+.*?\s+from\s+['"]([^'"]+)['"]/gmu)].map(m => m[1]);
  assert.ok(imports.length > 0, '应包含标准 Node 内置模块导入');
  for (const specifier of imports) {
    assert.ok(specifier.startsWith('node:'), `禁止非 Node 内置依赖：${specifier}`);
  }
});

test('unpack-card.mjs：合成 PNG V2/V3 拆包、优先 ccv3、多文件合并与零绝对路径泄露', async t => {
  const tmp = await makeTempDir(t);
  const v2Card = {
    spec: 'chara_card_v2',
    spec_version: '2.0',
    data: {
      name: '青灯守夜人',
      creator: '测试作者',
      character_version: '1.0',
      description: '守夜人林青驻守钟楼，习惯低声自语。',
      first_mes: '雨滴敲在铜钟外沿，他抬眼看向门口。',
      alternate_greetings: ['清晨雾散，钟楼台阶尚湿。'],
      system_prompt: '保持克制冷静的叙述风格。',
      character_book: {
        name: '钟楼录',
        entries: [
          {uid: 10, comment: '钟楼/主塔:概况', keys: ['钟楼'], content: '旧城最高的石砌钟楼。', enabled: true, constant: true},
          {uid: 11, comment: '青铜提灯', keys: ['提灯'], content: '灯芯燃着淡青色火光。', disable: true},
        ],
      },
    },
  };

  const pngPath = path.join(tmp, 'keeper-v2.png');
  const outDir = path.join(tmp, 'out-v2');
  await fs.writeFile(pngPath, buildPng([makeTextChunk('chara', encodeCardBase64(v2Card))]));

  const manifest = await unpackCards([pngPath], outDir);
  assert.equal(manifest.card.name, '青灯守夜人');
  assert.equal(manifest.counts.greetings, 2);
  assert.equal(manifest.counts.lorebook_total, 2);
  assert.equal(manifest.counts.lorebook_enabled, 1);
  assert.equal(manifest.counts.lorebook_disabled, 1);

  for (const rel of manifest.files) {
    const content = await fs.readFile(path.join(outDir, rel), 'utf8');
    assert.ok(!content.includes(tmp), `${rel} 不得泄露临时目录绝对路径`);
  }

  // PNG V3 优先 ccv3（iTXt & zTXt）
  const fallbackV2 = {spec: 'chara_card_v2', data: {name: '旧版', description: '旧版'}};
  const preferredV3 = {spec: 'chara_card_v3', data: {name: '新版V3', description: '新版中文'}};
  const resItxt = parsePngCard(buildPng([
    makeTextChunk('chara', encodeCardBase64(fallbackV2)),
    makeItxtChunk('ccv3', encodeCardBase64(preferredV3), true),
  ]));
  assert.equal(resItxt.chunk, 'ccv3');
  assert.equal(resItxt.raw.data.name, '新版V3');

  const resZtxt = parsePngCard(buildPng([
    makeTextChunk('chara', encodeCardBase64(fallbackV2)),
    makeZtxtChunk('ccv3', encodeCardBase64(preferredV3)),
  ]));
  assert.equal(resZtxt.chunk, 'ccv3');
  assert.equal(resZtxt.raw.data.name, '新版V3');

  // V1 扁平 JSON 与独立世界书合并
  const v1 = parseInputFile('/virtual/v1.json', Buffer.from(JSON.stringify({name: '旅人', description: '旅人设定'}), 'utf8'));
  assert.equal(v1.spec, 'chara_card_v1');

  const loreMapPath = path.join(tmp, 'world-map.json');
  await fs.writeFile(loreMapPath, JSON.stringify({
    entries: {
      '2': {uid: 2, comment: '停用条目', key: ['旧'], content: '废弃。', disable: true},
      '0': {uid: 0, comment: '星港议会', key: ['议会'], content: '议事机构。', disable: false, constant: true},
    },
  }));
  const mergedOut = path.join(tmp, 'merged-out');
  const merged = await unpackCards([pngPath, loreMapPath], mergedOut);
  assert.equal(merged.counts.lorebook_total, 4);
  assert.equal(merged.counts.lorebook_enabled, 2);
});

test('unpack-card.mjs：6 项动态特征检测与全部负例错误拦截', async t => {
  const tmp = await makeTempDir(t);
  const complexCard = {
    spec: 'chara_card_v3',
    data: {
      name: '浮空学院群像',
      description: '## 角色一：林羽\n## 角色二：苏澄\n## 角色三：陆明\n<% if (getvar("chapter") == 1) { %>第一期<% } %>',
      first_mes: '<div class="status-bar">状态</div><UpdateVariable>_.set("hp", 10)</UpdateVariable>',
      character_book: {
        entries: [{uid: 1, comment: '[InitVar]', keys: ['初始化'], content: 'stat_data = { hp: 100 }; // MVU', enabled: true}],
      },
      extensions: {
        tavern_helper: {scripts: [{name: 'panel'}]},
        regex_scripts: [
          {id: 'r1', scriptName: '美化', placement: [2], markdownOnly: true},
          {id: 'r2', scriptName: '改写', placement: [1], promptOnly: true},
        ],
      },
    },
  };
  assert.deepEqual(
    detectFeatures(
      `${complexCard.data.description}\n${complexCard.data.first_mes}\n${complexCard.data.character_book.entries[0].content}`,
      complexCard.data.extensions,
    ),
    {
      hasEjs: true,
      hasMvu: true,
      hasTavernHelper: true,
      hasRegexScripts: true,
      hasHtmlUi: true,
      isMultiCharacter: true,
    },
  );

  // 负例 1：损坏 PNG
  const corruptPng = path.join(tmp, 'corrupt.png');
  const badLen = Buffer.alloc(12);
  badLen.writeUInt32BE(9999, 0);
  badLen.write('tEXt', 4, 'ascii');
  await fs.writeFile(corruptPng, Buffer.concat([PNG_SIGNATURE, badLen]));
  const resCorrupt = await runScript([corruptPng, '-o', path.join(tmp, 'out-corrupt')]);
  assert.notEqual(resCorrupt.code, 0);
  assert.match(resCorrupt.stderr, /越界/u);

  // 负例 2：普通 PNG 无 chara/ccv3
  const plainPng = path.join(tmp, 'plain.png');
  await fs.writeFile(plainPng, buildPng([makeTextChunk('Comment', 'plain')]));
  const resPlain = await runScript([plainPng, '-o', path.join(tmp, 'out-plain')]);
  assert.notEqual(resPlain.code, 0);
  assert.match(resPlain.stderr, /不含 ccv3 或 chara/u);

  // 负例 3：非法 JSON
  const badJson = path.join(tmp, 'bad.json');
  await fs.writeFile(badJson, '{not json');
  const resBadJson = await runScript([badJson, '-o', path.join(tmp, 'out-bad')]);
  assert.notEqual(resBadJson.code, 0);
  assert.match(resBadJson.stderr, /不是合法 JSON/u);

  // 负例 4：缺失 -o 与非空输出目录覆盖保护
  const cardA = path.join(tmp, 'a.json');
  await fs.writeFile(cardA, JSON.stringify({name: '甲', description: '甲设定'}));
  let stderrText = '';
  const noOutCode = await runCli([cardA], {
    stdout: {write: () => {}},
    stderr: {write: s => { stderrText += s; }},
  });
  assert.equal(noOutCode, 1);
  assert.match(stderrText, /指定输出目录/u);

  const existingOut = path.join(tmp, 'existing-out');
  await fs.mkdir(existingOut, {recursive: true});
  await fs.writeFile(path.join(existingOut, 'keep.txt'), 'old');
  const resNoForce = await runScript([cardA, '-o', existingOut]);
  assert.notEqual(resNoForce.code, 0);
  assert.match(resNoForce.stderr, /非空/u);
  const resForce = await runScript([cardA, '-o', existingOut, '--force']);
  assert.equal(resForce.code, 0, resForce.stderr);
});
