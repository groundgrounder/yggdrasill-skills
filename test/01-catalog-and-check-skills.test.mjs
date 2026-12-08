import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import * as fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {fileURLToPath} from 'node:url';
import {promisify} from 'node:util';
import {checkSkills, parseFrontmatter, runCli} from '../scripts/check-skills.mjs';

const execFileAsync = promisify(execFile);
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHECK_SCRIPT = path.join(REPO_ROOT, 'scripts', 'check-skills.mjs');

async function makeTempDir(t, prefix = 'ygg-skills-check-') {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), prefix));
  t.after(() => fs.rm(dir, {recursive: true, force: true}));
  return dir;
}

async function createMinimalValidRepo(root) {
  await fs.mkdir(path.join(root, 'skills', 'ygg-demo', 'references'), {recursive: true});
  await fs.writeFile(
    path.join(root, 'README.md'),
    '# Demo\n\n见 [Demo Skill](skills/ygg-demo/SKILL.md#示例节)。\n',
    'utf8',
  );
  await fs.writeFile(
    path.join(root, 'skills', 'ygg-demo', 'SKILL.md'),
    '---\nname: ygg-demo\ndescription: 示例技能说明\n---\n\n# Demo\n\n## 示例节\n\n参考 [附录](references/guide.md#规则)。\n',
    'utf8',
  );
  await fs.writeFile(
    path.join(root, 'skills', 'ygg-demo', 'references', 'guide.md'),
    '# 附录\n\n## 规则\n\n正常正文。\n',
    'utf8',
  );
  await fs.writeFile(
    path.join(root, 'catalog.json'),
    JSON.stringify({
      schemaVersion: 1,
      version: '0.2.0-test',
      compatibleEngineRange: '>=0.8.1',
      categories: [
        {id: 'worldbuilding', displayName: '世界构筑', description: '构筑', status: 'active', optional: false},
        {id: 'play', displayName: '沉浸游玩', description: '游玩', status: 'active', optional: false},
        {id: 'novel', displayName: '小说写作', description: '写作', status: 'planned', optional: false},
        {id: 'sillytavern', displayName: 'SillyTavern 适配', description: '适配', status: 'active', optional: true},
      ],
      skills: [
        {
          id: 'ygg-demo',
          dir: 'skills/ygg-demo',
          category: 'worldbuilding',
          displayName: '示例',
          summary: '示例摘要',
          entryFile: 'skills/ygg-demo/SKILL.md',
          hasReferences: true,
          hasScripts: false,
          requiredTools: ['ygg check'],
          optional: false,
        },
      ],
    }, null, 2),
    'utf8',
  );
}

test('catalog.json、许可、README 与 check-skills.mjs 全仓正例通过', async () => {
  const result = await checkSkills(REPO_ROOT);
  assert.deepEqual(result.errors, [], `不应有任何校验错误：${JSON.stringify(result.errors)}`);
  assert.equal(result.skillCount, 14);
  assert.equal(result.catalogSkills, 14);
  assert.ok(result.files.length >= 30);
  assert.ok(result.linkCount > 0);

  // CLI --json 与默认文本输出
  const {stdout: jsonOut} = await execFileAsync(process.execPath, [CHECK_SCRIPT, '--json'], {cwd: REPO_ROOT});
  const parsed = JSON.parse(jsonOut);
  assert.equal(parsed.skillCount, 14);
  assert.deepEqual(parsed.errors, []);

  let textOut = '';
  const code = await runCli([], {
    stdout: {write: s => { textOut += String(s); }},
    stderr: {write: () => {}},
  });
  assert.equal(code, 0);
  assert.match(textOut, /check-skills: 14 个 Skill.*0 错误/u);

  // 核验 catalog.json 四板块与 14 项明细
  const catalog = JSON.parse(await fs.readFile(path.join(REPO_ROOT, 'catalog.json'), 'utf8'));
  assert.equal(catalog.schemaVersion, 1);
  assert.equal(catalog.version, '0.1.0');
  assert.equal(catalog.compatibleEngineRange, '>=0.8.1');
  assert.deepEqual(catalog.categories.map(c => c.id), ['worldbuilding', 'play', 'novel', 'sillytavern']);
  assert.equal(catalog.categories.find(c => c.id === 'novel').status, 'planned');
  assert.equal(catalog.categories.find(c => c.id === 'sillytavern').optional, true);

  const byCat = id => catalog.skills.filter(s => s.category === id).map(s => s.id);
  assert.deepEqual(byCat('worldbuilding'), [
    'ygg-guide', 'ygg-read', 'ygg-foundation', 'ygg-entries',
    'ygg-skeleton', 'ygg-profile', 'ygg-scenes', 'ygg-edit',
  ]);
  assert.deepEqual(byCat('play'), ['ygg-play']);
  assert.deepEqual(byCat('novel'), []);
  assert.deepEqual(byCat('sillytavern'), [
    'ygg-migrate', 'ygg-theme', 'ygg-pack', 'ygg-playtest', 'ygg-canonize',
  ]);
  for (const s of catalog.skills) {
    assert.equal(s.optional, s.category === 'sillytavern');
  }

  // 核验 LICENSE、NOTICE、README 与 CI 工作流
  const license = await fs.readFile(path.join(REPO_ROOT, 'LICENSE'), 'utf8');
  assert.match(license, /GNU AFFERO GENERAL PUBLIC LICENSE/u);
  for (const docFile of ['NOTICE', 'README.md']) {
    const text = await fs.readFile(path.join(REPO_ROOT, docFile), 'utf8');
    assert.match(text, /AGPL-3\.0-only/u, `${docFile} 应标明 AGPL-3.0-only`);
    assert.match(text, /商业/u, `${docFile} 应包含商业双许可说明`);
    assert.match(text, /创作者作品版权免责声明/u, `${docFile} 应包含创作者作品版权免责声明`);
  }

  const ciYml = await fs.readFile(path.join(REPO_ROOT, '.github', 'workflows', 'ci.yml'), 'utf8');
  assert.match(ciYml, /node-version:\s*\[20,\s*22\]/u);
  assert.match(ciYml, /npm run check:skills/u);
  assert.match(ciYml, /npm test/u);
});

test('核心实战红线、双路径分流、口径校准与 0 退役指引残留守卫', async () => {
  // 4 条机械拆分测试 + 核心参与者最小化 + 世界事件策略完整保留
  for (const rel of [
    'skills/ygg-read/SKILL.md',
    'skills/ygg-migrate/SKILL.md',
    'skills/ygg-skeleton/SKILL.md',
    'skills/shared/写作红线.md',
  ]) {
    const text = await fs.readFile(path.join(REPO_ROOT, rel), 'utf8');
    assert.match(text, /4\s*条机械/u, `${rel} 缺少 4 条机械拆分测试`);
    assert.match(text, /反事实独立成败/u, `${rel} 缺少反事实独立成败测试`);
    assert.match(text, /核心参与者/u, `${rel} 缺少核心参与者最小化原则`);
    assert.match(text, /世界事件/u, `${rel} 缺少世界事件策略`);
  }

  // ygg-guide 双路径分流与 SillyTavern 可选边界
  const guide = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-guide/SKILL.md'), 'utf8');
  assert.match(guide, /原创轻起步/u);
  assert.match(guide, /ygg-play/u);
  assert.match(guide, /零预设热生长/u);
  assert.match(guide, /0→4b/u);
  assert.match(guide, /SillyTavern 可选扩展组/u);
  assert.match(guide, /四项核对/u);
  assert.match(guide, /内置通用子代理/u);

  // 全仓 Markdown 零 ygg view、零 Yggdrasill Studio、零 ../docs/ 跨仓相对路径
  const mdFiles = (await checkSkills(REPO_ROOT)).files;
  for (const rel of mdFiles) {
    const text = await fs.readFile(path.join(REPO_ROOT, rel), 'utf8');
    assert.doesNotMatch(text, /\bygg view\b/u, `${rel} 不得残留已退役 ygg view`);
    assert.doesNotMatch(text, /Yggdrasill Studio/u, `${rel} 不得残留 0.x Yggdrasill Studio`);
    assert.doesNotMatch(text, /\(\.\.\/(?:\.\.\/)?docs\//u, `${rel} 不得残留跨仓相对链接 ../docs/`);
    assert.doesNotMatch(text, /\(\.\.\/(?:\.\.\/)?view\//u, `${rel} 不得残留跨仓相对链接 ../view/`);
  }
});

test('check-skills.mjs 负例契约：精准拦截 catalog 失配、frontmatter 缺失、断链、逃逸链接、坏锚点、禁用词与隐私路径', async t => {
  const tmp = await makeTempDir(t);
  await createMinimalValidRepo(tmp);

  // 基线通过
  const base = await checkSkills(tmp);
  assert.deepEqual(base.errors, []);

  // 1. 磁盘多出未注册 skill 目录
  await fs.mkdir(path.join(tmp, 'skills', 'ygg-extra'), {recursive: true});
  await fs.writeFile(path.join(tmp, 'skills', 'ygg-extra', 'SKILL.md'), '---\nname: extra\ndescription: extra\n---\n# Extra\n');
  const mismatch = await checkSkills(tmp);
  assert.ok(mismatch.errors.some(e => e.rule === 'catalog-mismatch' && e.file === 'skills/ygg-extra'));
  await fs.rm(path.join(tmp, 'skills', 'ygg-extra'), {recursive: true, force: true});

  // 2. frontmatter 缺少 description
  const fmBad = parseFrontmatter('---\nname: only-name\n---\n# Body\n');
  assert.equal(fmBad.ok, true);
  assert.equal(fmBad.data.description, undefined);
  await fs.writeFile(path.join(tmp, 'skills', 'ygg-demo', 'SKILL.md'), '---\nname: ygg-demo\n---\n# Demo\n');
  const noDesc = await checkSkills(tmp);
  assert.ok(noDesc.errors.some(e => e.rule === 'frontmatter' && e.detail.includes('description')));

  // 3. 断链、逃逸链接、失效锚点、禁用术语与隐私路径
  const fakePrivacy = ['/', 'Users', '/alice/secret'].join('');
  await fs.writeFile(
    path.join(tmp, 'skills', 'ygg-demo', 'SKILL.md'),
    [
      '---',
      'name: ygg-demo',
      'description: 负例测试',
      '---',
      '',
      '# Demo',
      '',
      '## 示例节',
      '',
      '断链 [missing](references/not-exist.md)',
      '逃逸 [escape](../../../outside.md)',
      '坏锚点 [bad](references/guide.md#不存在的标题)',
      '禁用术语：请核对原著设定。',
      `隐私路径：${fakePrivacy}`,
    ].join('\n'),
    'utf8',
  );

  const neg = await checkSkills(tmp);
  const rules = new Set(neg.errors.map(e => e.rule));
  assert.ok(rules.has('broken-link'), '应拦截失效相对链接');
  assert.ok(rules.has('escape-link'), '应拦截逃逸出仓根的相对链接');
  assert.ok(rules.has('broken-anchor'), '应拦截失效锚点');
  assert.ok(rules.has('banned-term'), '应拦截禁用术语');
  assert.ok(rules.has('privacy-path'), '应拦截宿主机隐私路径');

  // CLI 失败退出码 1
  let stderr = '';
  const failCode = await runCli([tmp], {
    stdout: {write: () => {}},
    stderr: {write: s => { stderr += String(s); }},
  });
  assert.equal(failCode, 1);
  assert.match(stderr, /共 \d+ 个错误/u);
});
