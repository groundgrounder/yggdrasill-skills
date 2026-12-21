import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import * as fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {fileURLToPath} from 'node:url';
import {promisify} from 'node:util';
import {
  parseThemeYaml,
  validateThemeCss,
  validateThemeEntry,
  validateThemesDir,
  renderPreviewHtml,
  runCli,
} from '../skills/ygg-theme/scripts/theme-tool.mjs';

const execFileAsync = promisify(execFile);
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT_PATH = path.join(REPO_ROOT, 'skills', 'ygg-theme', 'scripts', 'theme-tool.mjs');

async function spawnNode(script, args, cwd) {
  try {
    const {stdout, stderr} = await execFileAsync(process.execPath, [script, ...args], {cwd});
    return {code: 0, stdout, stderr};
  } catch (error) {
    return {code: error.code ?? 1, stdout: error.stdout ?? '', stderr: error.stderr ?? ''};
  }
}

test('theme-tool.mjs 严格零第三方依赖且仅导入 node:* 内置模块', async () => {
  const source = await fs.readFile(SCRIPT_PATH, 'utf8');
  const imports = [...source.matchAll(/^\s*import\s+(?:[^'"]+\s+from\s+)?['"]([^'"]+)['"]/gm)].map(m => m[1]);
  assert.ok(imports.length > 0);
  for (const spec of imports) {
    assert.ok(spec.startsWith('node:'), `禁止非 node:* 依赖：${spec}`);
  }
  assert.doesNotMatch(source, /\brequire\s*\(/u);
});

test('theme-tool.mjs：YAML 解析、重复键拦截、未知键告警与 CSS 安全规则', () => {
  const parsed = parseThemeYaml(`
id: ink-scroll
name: "墨韵书卷"
default: true
base: classic
layout:
  每楼形态: card
  正文美化: true
  对白高亮: true
  首行缩进: false
tokens:
  --ygg-accent: "#b93a28"
css: |
  .ygg-prose-host[data-ygg-theme="ink-scroll"] p {
    letter-spacing: 0.03em;
  }
`);
  const validated = validateThemeEntry(parsed);
  assert.equal(validated.id, 'ink-scroll');
  assert.equal(validated.default, true);
  assert.equal(validated.base, 'classic');
  assert.deepEqual(validated.warnings, []);

  // 重复键拦截
  assert.throws(() => parseThemeYaml('id: dup\nname: 甲\nname: 乙\n'), /重复键/u);
  assert.throws(() => parseThemeYaml('id: dup\nname: 甲\nlayout: { 每楼形态: bar, 每楼形态: card }\n'), /重复键/u);

  // 未知顶层键告警
  const typo = validateThemeEntry({id: 'typo-demo', name: '拼写', token: {'--ygg-accent': '#111'}});
  assert.equal(typo.warnings.length, 1);
  assert.match(typo.warnings[0], /token/u);

  // CSS 安全拦截
  assert.equal(validateThemeCss('body { color: red; }').ok, false);
  assert.equal(validateThemeCss('@import "x.css";').ok, false);
  assert.equal(validateThemeCss('.ygg-panel { background: url(https://example.com/a.png); }').ok, false);

  // 离线预览零外链且已更新标题
  const html = renderPreviewHtml([validated], {mode: 'dark'});
  assert.match(html, /data-ygg-theme="ink-scroll"/u);
  assert.match(html, /Yggdrasill 外观离线预览/u);
  assert.doesNotMatch(html, /世界树·前端/u);
  assert.doesNotMatch(html, /https?:\/\//iu);
});

test('theme-tool.mjs：脱离仓库复制到 /tmp 独立运行 --help / validate / preview 及负例拦截', async t => {
  const isolatedRoot = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), 'ygg-theme-iso-')));
  t.after(() => fs.rm(isolatedRoot, {recursive: true, force: true}));

  const isoSkill = path.join(isolatedRoot, 'ygg-theme');
  await fs.cp(path.join(REPO_ROOT, 'skills', 'ygg-theme'), isoSkill, {recursive: true});
  const tool = path.join(isoSkill, 'scripts', 'theme-tool.mjs');

  const helpRes = await spawnNode(tool, ['--help'], isolatedRoot);
  assert.equal(helpRes.code, 0, helpRes.stderr);
  assert.match(helpRes.stdout, /^用法：node theme-tool\.mjs/u);

  const proj = path.join(isolatedRoot, 'demo-proj');
  await fs.mkdir(path.join(proj, '外观'), {recursive: true});
  await fs.writeFile(
    path.join(proj, '外观', '主题.yaml'),
    'id: demo-ink\nname: 示范墨卷\ndefault: true\nbase: classic\ntokens:\n  --ygg-accent: "#a5382a"\n',
  );
  await fs.writeFile(
    path.join(proj, '外观', '样式.css'),
    '.ygg-prose-host[data-ygg-theme="demo-ink"] blockquote { border-left-width: 4px; }\n',
  );

  const valRes = await spawnNode(tool, ['validate', proj, '--json'], isolatedRoot);
  assert.equal(valRes.code, 0, valRes.stderr);
  assert.ok(!valRes.stdout.includes(isolatedRoot), '--json 输出不得泄露宿主机路径');
  assert.equal(JSON.parse(valRes.stdout).ok, true);

  const previewOut = path.join(isolatedRoot, 'out', 'preview.html');
  const prevRes = await spawnNode(tool, ['preview', proj, '--theme', 'demo-ink', '--mode', 'light', '--out', previewOut], isolatedRoot);
  assert.equal(prevRes.code, 0, prevRes.stderr);
  const html = await fs.readFile(previewOut, 'utf8');
  assert.match(html, /<!DOCTYPE html>/iu);
  assert.doesNotMatch(html, /https?:\/\//iu);

  // 负例：保留字 ID、内置 ID、外链 URL、裸全局选择器、符号链接、空目录
  async function expectReject(name, setupFn, pattern) {
    const dir = path.join(isolatedRoot, `bad-${name}`);
    await fs.mkdir(path.join(dir, '外观'), {recursive: true});
    await setupFn(path.join(dir, '外观'));
    const res = await validateThemesDir(dir);
    assert.equal(res.ok, false, `反例 ${name} 应失败`);
    assert.match(res.errors.join('\n'), pattern);
  }

  await expectReject('reserved', d => fs.writeFile(path.join(d, '主题.yaml'), 'id: auto\nname: 保留字\n'), /保留字/u);
  await expectReject('builtin', d => fs.writeFile(path.join(d, '主题.yaml'), 'id: classic\nname: 重名\n'), /内置主题重名/u);
  await expectReject('url', async d => {
    await fs.writeFile(path.join(d, '主题.yaml'), 'id: bad-url\nname: 外链\n');
    await fs.writeFile(path.join(d, '样式.css'), '.ygg-panel { background: url(https://cdn.example/x.png); }\n');
  }, /外链 URL/u);
  await expectReject('global', async d => {
    await fs.writeFile(path.join(d, '主题.yaml'), 'id: bad-glob\nname: 全局\n');
    await fs.writeFile(path.join(d, '样式.css'), 'body { color: red; }\n');
  }, /裸全局选择器/u);
  await expectReject('symlink', async d => {
    await fs.writeFile(path.join(d, '主题.yaml'), 'id: bad-sym\nname: 软链\n');
    await fs.writeFile(path.join(isolatedRoot, 'ext.css'), '.ygg-panel { color: red; }\n');
    await fs.symlink(path.join(isolatedRoot, 'ext.css'), path.join(d, '样式.css'));
  }, /符号链接/u);
  await expectReject('empty', async () => {}, /未在目标目录中找到任何主题配置/u);

  // CLI 未知子命令报错
  let errOut = '';
  const badCode = await runCli(['unknown-cmd'], {
    stdout: {write: () => {}},
    stderr: {write: s => { errOut += String(s); }},
  });
  assert.equal(badCode, 1);
  assert.match(errOut, /未知子命令/u);
});

test('theme-tool.mjs：通过真实符号链接路径直接调用 CLI 正常触发主入口', async t => {
  const tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'ygg-theme-sym-'));
  t.after(() => fs.rm(tmpRoot, {recursive: true, force: true}));

  const proj = path.join(tmpRoot, 'proj');
  await fs.mkdir(path.join(proj, '外观'), {recursive: true});
  await fs.writeFile(
    path.join(proj, '外观', '主题.yaml'),
    'id: sym-ink\nname: 软链测试\ndefault: true\nbase: classic\n',
  );

  // 1. 符号链接直指脚本文件
  const fileLink = path.join(tmpRoot, 'theme-tool-link.mjs');
  await fs.symlink(SCRIPT_PATH, fileLink);
  const helpViaFile = await spawnNode(fileLink, ['--help'], tmpRoot);
  assert.equal(helpViaFile.code, 0, helpViaFile.stderr);
  assert.match(helpViaFile.stdout, /^用法：node theme-tool\.mjs/u);

  // 2. 符号链接指向父目录（模拟 macOS /var -> /private/var 软链路径）
  const dirLink = path.join(tmpRoot, 'scripts-link');
  await fs.symlink(path.dirname(SCRIPT_PATH), dirLink);
  const valViaDir = await spawnNode(path.join(dirLink, 'theme-tool.mjs'), ['validate', proj, '--json'], tmpRoot);
  assert.equal(valViaDir.code, 0, valViaDir.stderr);
  assert.equal(JSON.parse(valViaDir.stdout).ok, true);
});
