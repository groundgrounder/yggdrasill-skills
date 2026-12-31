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
const CJK_RE = /[\u4e00-\u9fff]/u;

async function makeTempDir(t, prefix = 'ygg-skills-check-') {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), prefix));
  t.after(() => fs.rm(dir, {recursive: true, force: true}));
  return dir;
}

async function createMinimalValidRepo(root) {
  await fs.mkdir(path.join(root, 'skills', 'ygg-demo', 'references'), {recursive: true});
  await fs.writeFile(
    path.join(root, 'README.md'),
    '# Demo\n\n当前版本 `0.2.0-test`，兼容引擎 `>=0.8.1`。见 [Demo Skill](skills/ygg-demo/SKILL.md#示例节)。\n',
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
        {id: 'play', displayName: '扮演', description: '扮演', status: 'active', optional: false},
        {id: 'novel', displayName: '写作', description: '写作', status: 'active', optional: false},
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

async function addNovelSkill(root, compatibleEngineRange) {
  const catalogPath = path.join(root, 'catalog.json');
  const catalog = JSON.parse(await fs.readFile(catalogPath, 'utf8'));
  catalog.compatibleEngineRange = compatibleEngineRange;
  catalog.skills.push({
    id: 'ygg-novel',
    dir: 'skills/ygg-novel',
    category: 'novel',
    displayName: '写作',
    summary: '示例写作摘要',
    entryFile: 'skills/ygg-novel/SKILL.md',
    hasReferences: false,
    hasScripts: false,
    requiredTools: [],
    optional: false,
  });
  await fs.writeFile(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`, 'utf8');
  await fs.mkdir(path.join(root, 'skills', 'ygg-novel'), {recursive: true});
  await fs.writeFile(
    path.join(root, 'skills', 'ygg-novel', 'SKILL.md'),
    '---\nname: ygg-novel\ndescription: 示例写作技能\n---\n\n# 写作\n',
    'utf8',
  );
}

async function setEngineRange(root, compatibleEngineRange) {
  const catalogPath = path.join(root, 'catalog.json');
  const catalog = JSON.parse(await fs.readFile(catalogPath, 'utf8'));
  catalog.compatibleEngineRange = compatibleEngineRange;
  await fs.writeFile(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`, 'utf8');
  const readmePath = path.join(root, 'README.md');
  const readme = await fs.readFile(readmePath, 'utf8');
  await fs.writeFile(
    readmePath,
    readme.replace(/兼容引擎\s*`[^`]+`/u, `兼容引擎 \`${compatibleEngineRange}\``),
    'utf8',
  );
}

test('catalog.json、双语许可、README/INSTALL 与 check-skills.mjs 全仓正例通过', async () => {
  const result = await checkSkills(REPO_ROOT);
  assert.deepEqual(result.errors, [], `不应有任何校验错误：${JSON.stringify(result.errors)}`);
  assert.equal(result.skillCount, 16);
  assert.equal(result.catalogSkills, 16);
  assert.ok(result.files.length >= 42);
  for (const rootDoc of ['README.md', 'README.zh-CN.md', 'INSTALL.md', 'INSTALL.zh-CN.md']) {
    assert.ok(result.files.includes(rootDoc), `checkSkills 应自动收录仓根 ${rootDoc}`);
  }
  assert.ok(result.linkCount > 0);

  // 确保 skills/ 下不存在中文文件名的 .md 文件
  const chineseMdFiles = result.files.filter(f => f.startsWith('skills/') && CJK_RE.test(f));
  assert.deepEqual(chineseMdFiles, [], `skills/ 下不得残留中文文件名 Markdown：${chineseMdFiles.join(', ')}`);

  // CLI --json 与默认文本输出
  const {stdout: jsonOut} = await execFileAsync(process.execPath, [CHECK_SCRIPT, '--json'], {cwd: REPO_ROOT});
  const parsed = JSON.parse(jsonOut);
  assert.equal(parsed.skillCount, 16);
  assert.deepEqual(parsed.errors, []);

  let textOut = '';
  const code = await runCli([], {
    stdout: {write: s => { textOut += String(s); }},
    stderr: {write: () => {}},
  });
  assert.equal(code, 0);
  assert.match(textOut, /check-skills: 16 个 Skill.*0 错误/u);

  // 核验 package.json 与 catalog.json 版本、英文主字段与 i18n.zh 完整双语映射
  const pkg = JSON.parse(await fs.readFile(path.join(REPO_ROOT, 'package.json'), 'utf8'));
  assert.equal(pkg.version, '0.4.1');
  assert.doesNotMatch(pkg.description, CJK_RE, 'package.json description 须为纯英文');

  const catalog = JSON.parse(await fs.readFile(path.join(REPO_ROOT, 'catalog.json'), 'utf8'));
  assert.equal(catalog.schemaVersion, 1);
  assert.equal(catalog.version, '0.4.1');
  assert.equal(catalog.compatibleEngineRange, '>=1.0.3');
  assert.deepEqual(catalog.categories.map(c => c.id), ['worldbuilding', 'play', 'novel', 'sillytavern']);
  assert.equal(catalog.categories.find(c => c.id === 'worldbuilding').displayName, 'Worldbuilding');
  assert.equal(catalog.categories.find(c => c.id === 'play').displayName, 'Roleplay');
  assert.equal(catalog.categories.find(c => c.id === 'novel').displayName, 'Writing');
  assert.equal(catalog.categories.find(c => c.id === 'novel').status, 'active');
  assert.equal(catalog.categories.find(c => c.id === 'sillytavern').displayName, 'SillyTavern Integration');
  assert.equal(catalog.categories.find(c => c.id === 'sillytavern').optional, true);

  for (const cat of catalog.categories) {
    assert.doesNotMatch(cat.displayName, CJK_RE, `板块 ${cat.id} 默认 displayName 须为纯英文`);
    assert.doesNotMatch(cat.description, CJK_RE, `板块 ${cat.id} 默认 description 须为纯英文`);
    assert.ok(cat.i18n?.zh?.displayName?.trim(), `板块 ${cat.id} 缺少 i18n.zh.displayName`);
    assert.ok(cat.i18n?.zh?.description?.trim(), `板块 ${cat.id} 缺少 i18n.zh.description`);
  }

  const byCat = id => catalog.skills.filter(s => s.category === id).map(s => s.id);
  assert.deepEqual(byCat('worldbuilding'), [
    'ygg-guide', 'ygg-read', 'ygg-foundation', 'ygg-entries',
    'ygg-skeleton', 'ygg-profile', 'ygg-scenes', 'ygg-edit', 'ygg-map',
  ]);
  assert.deepEqual(byCat('play'), ['ygg-play']);
  assert.deepEqual(byCat('novel'), ['ygg-novel']);
  assert.deepEqual(byCat('sillytavern'), [
    'ygg-migrate', 'ygg-theme', 'ygg-pack', 'ygg-playtest', 'ygg-canonize',
  ]);

  for (const s of catalog.skills) {
    assert.equal(s.optional, s.category === 'sillytavern' || s.id === 'ygg-map');
    assert.doesNotMatch(s.displayName, CJK_RE, `${s.id} 默认 displayName 须为纯英文`);
    assert.doesNotMatch(s.summary, CJK_RE, `${s.id} 默认 summary 须为纯英文`);
    assert.ok(s.i18n?.zh?.displayName?.trim(), `${s.id} 缺少 i18n.zh.displayName`);
    assert.ok(s.i18n?.zh?.summary?.trim(), `${s.id} 缺少 i18n.zh.summary`);
    const skillMd = await fs.readFile(path.join(REPO_ROOT, s.entryFile), 'utf8');
    const fm = parseFrontmatter(skillMd);
    assert.equal(fm.ok, true, `${s.entryFile} frontmatter 应合法`);
    assert.equal(fm.data.name, s.id, `${s.entryFile} frontmatter name 应严格等于 ${s.id}`);
    assert.doesNotMatch(fm.data.description, CJK_RE, `${s.entryFile} frontmatter description 须为纯英文`);
    assert.ok(fm.data.description.length <= 160, `${s.entryFile} description 长度应 <= 160（当前 ${fm.data.description.length}）`);
  }

  // 关键技能元信息核验
  const mapSkillMeta = catalog.skills.find(s => s.id === 'ygg-map');
  assert.equal(mapSkillMeta.displayName, 'Spatial Map');
  assert.equal(mapSkillMeta.i18n.zh.displayName, '空间地图');
  assert.equal(mapSkillMeta.hasReferences, true);
  assert.equal(mapSkillMeta.hasScripts, false);
  assert.equal(mapSkillMeta.optional, true);
  assert.deepEqual(mapSkillMeta.requiredTools, [
    'ygg map tree',
    'ygg map distance',
    'ygg map slice',
    'ygg map canvas',
    'ygg map validate-svg',
    'ygg check',
  ]);

  const readSkillMeta = catalog.skills.find(s => s.id === 'ygg-read');
  assert.equal(readSkillMeta.hasReferences, true);

  const playSkillMeta = catalog.skills.find(s => s.id === 'ygg-play');
  assert.equal(playSkillMeta.displayName, 'Roleplay');
  assert.equal(playSkillMeta.i18n.zh.displayName, '扮演');
  assert.equal(playSkillMeta.requiredTools.length, 19);

  const novelSkillMeta = catalog.skills.find(s => s.id === 'ygg-novel');
  assert.equal(novelSkillMeta.displayName, 'Writing');
  assert.equal(novelSkillMeta.i18n.zh.displayName, '写作');
  assert.equal(novelSkillMeta.requiredTools.length, 17);

  // 核验 LICENSE、双语 NOTICE、双语 README 与 CI 工作流
  const license = await fs.readFile(path.join(REPO_ROOT, 'LICENSE'), 'utf8');
  assert.match(license, /GNU AFFERO GENERAL PUBLIC LICENSE/u);

  const notice = await fs.readFile(path.join(REPO_ROOT, 'NOTICE'), 'utf8');
  assert.match(notice, /AGPL-3\.0-only/u);
  assert.match(notice, /## Commercial Dual-Licensing/u);
  assert.match(notice, /## Creator Content Copyright Disclaimer/u);
  assert.match(notice, /## 商业双许可/u);
  assert.match(notice, /## 创作者作品版权免责声明/u);

  const rootReadme = await fs.readFile(path.join(REPO_ROOT, 'README.md'), 'utf8');
  assert.match(rootReadme, /README\.zh-CN\.md/u);
  assert.match(rootReadme, /AGPL-3\.0-only/u);
  assert.match(rootReadme, /Commercial Dual-Licensing/u);
  assert.match(rootReadme, /Creator Content Copyright Disclaimer/u);

  const zhReadme = await fs.readFile(path.join(REPO_ROOT, 'README.zh-CN.md'), 'utf8');
  assert.match(zhReadme, /href="README\.md"/u);
  assert.match(zhReadme, /INSTALL\.zh-CN\.md/u);
  assert.match(zhReadme, /0\.4\.0/u);
  assert.match(zhReadme, /创作者作品版权免责声明/u);

  const ciYml = await fs.readFile(path.join(REPO_ROOT, '.github', 'workflows', 'ci.yml'), 'utf8');
  assert.match(ciYml, /node-version:\s*\[20,\s*22\]/u);
  assert.match(ciYml, /npm run check:skills/u);
  assert.match(ciYml, /npm test/u);

  // 核验英文 INSTALL.md 与中文 INSTALL.zh-CN.md
  const installDoc = await fs.readFile(path.join(REPO_ROOT, 'INSTALL.md'), 'utf8');
  assert.match(installDoc, /INSTALL\.zh-CN\.md/u);
  assert.ok(installDoc.includes('Node.js >= 20'));
  assert.ok(installDoc.includes('npm install -g github:groundgrounder/Yggdrasill'));
  assert.ok(installDoc.includes('npx skills add groundgrounder/yggdrasill-skills'));
  for (const s of catalog.skills) {
    assert.ok(installDoc.includes(s.id), `INSTALL.md 应列出技能 ${s.id}`);
  }
  assert.ok(installDoc.includes('references/'));
  assert.ok(installDoc.includes('scripts/'));
  assert.match(installDoc, /full directory/u);
  assert.match(installDoc, /compatibleEngineRange/u);
  assert.ok(installDoc.includes('>=1.0.3'));
  assert.match(installDoc, /do not skip/iu);
  assert.match(installDoc, /nix profile upgrade/u);
  assert.match(installDoc, /npm ci && npm link/u);
  assert.match(installDoc, /ygg novel --help/u);
  assert.match(installDoc, /ygg play --help/u);
  assert.match(installDoc, /ygg map --help/u);
  assert.match(installDoc, /1\.1\.0/u);
  assert.match(installDoc, /ygg norms/u);
  assert.match(installDoc, /ygg novel config/u);
  assert.match(installDoc, /1\.2\.0/u);

  const installZh = await fs.readFile(path.join(REPO_ROOT, 'INSTALL.zh-CN.md'), 'utf8');
  assert.match(installZh, /href="INSTALL\.md"/u);
  assert.ok(installZh.includes('>=1.0.3'));
});

test('核心英文红线、重命名参考路径、底层字面量与 0 退役指引残留守卫', async () => {
  // 15 份重命名后的英文参考文档必须全部存在
  const expectedRenamed = [
    'skills/shared/writing-redlines.md',
    'skills/shared/tools-and-checks.md',
    'skills/ygg-read/references/reading-and-event-breakdown.md',
    'skills/ygg-foundation/references/schema-and-writing-notes.md',
    'skills/ygg-entries/references/entries-and-redlines.md',
    'skills/ygg-skeleton/references/skeleton-fields-and-checks.md',
    'skills/ygg-profile/references/profile-fields-and-redlines.md',
    'skills/ygg-scenes/references/scene-fields-and-redlines.md',
    'skills/ygg-edit/references/edit-tiers-and-checks.md',
    'skills/ygg-map/references/spatial-and-basemap-spec.md',
    'skills/ygg-migrate/references/card-mapping-and-extraction.md',
    'skills/ygg-theme/references/theme-spec-and-tokens.md',
    'skills/ygg-pack/references/card-manifest-and-pack-checks.md',
    'skills/ygg-playtest/references/five-axis-playtest-matrix.md',
    'skills/ygg-canonize/references/import-rules-and-matrix.md',
  ];
  for (const rel of expectedRenamed) {
    const stat = await fs.stat(path.join(REPO_ROOT, rel));
    assert.ok(stat.isFile(), `缺少英文参考文件 ${rel}`);
  }

  // 4 条机械拆分测试 + 核心参与者最小化 + 世界事件策略
  for (const rel of [
    'skills/ygg-read/SKILL.md',
    'skills/ygg-read/references/reading-and-event-breakdown.md',
    'skills/ygg-migrate/SKILL.md',
    'skills/ygg-skeleton/SKILL.md',
    'skills/shared/writing-redlines.md',
  ]) {
    const text = await fs.readFile(path.join(REPO_ROOT, rel), 'utf8');
    assert.match(text, /4 mechanical split tests/iu, `${rel} 缺少 4 mechanical split tests`);
    assert.match(text, /Counterfactual independent outcome/iu, `${rel} 缺少 counterfactual independent outcome test`);
    assert.match(text, /`core_participants`/u, `${rel} 缺少 core_participants 字面量`);
    assert.match(text, /world events?/iu, `${rel} 缺少 world event 策略`);
  }

  // 跨语种执行铁律
  for (const rel of [
    'skills/shared/writing-redlines.md',
    'skills/ygg-guide/SKILL.md',
    'skills/ygg-play/SKILL.md',
    'skills/ygg-novel/SKILL.md',
  ]) {
    const text = await fs.readFile(path.join(REPO_ROOT, rel), 'utf8');
    assert.match(text, /conversation language/iu, `${rel} 缺少对话语言自适应说明`);
  }

  // ygg-guide 分流与边界
  const guide = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-guide/SKILL.md'), 'utf8');
  assert.match(guide, /Lightweight Original Start/u);
  assert.match(guide, /ygg-play/u);
  assert.match(guide, /ygg-novel/u);
  assert.match(guide, /0→4b/u);
  assert.match(guide, /SillyTavern Integration/u);
  assert.match(guide, /Roleplay/u);
  assert.match(guide, /built-in general subagent/iu);
  assert.match(guide, /roleplay-rules\//u);
  assert.match(guide, /card\.yaml/u);
  assert.match(guide, /ygg-map/u);

  // ygg-novel 结构、12 子动作、14 项 Frontmatter 与第四层边界
  const novelSkill = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-novel/SKILL.md'), 'utf8');
  const novelFormat = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-novel/references/novel-format.md'), 'utf8');
  const novelWriting = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-novel/references/writing-rules.md'), 'utf8');
  const novelSync = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-novel/references/sync-and-review-agent.md'), 'utf8');
  for (const action of ['init', 'list', 'new', 'branch', 'context', 'check', 'sync-prompt', 'sync-apply', 'play', 'adapt', 'export', 'config']) {
    assert.match(novelSkill, new RegExp(`ygg novel ${action}\\b`, 'u'), `ygg-novel/SKILL.md 缺少 ygg novel ${action}`);
  }
  for (const normsAction of ['list', 'show', 'save', 'use']) {
    assert.match(novelSkill, new RegExp(`ygg norms ${normsAction}\\b`, 'u'));
  }
  assert.match(novelSkill, /branch\.yaml.*book\.yaml.*guidelines\/config\.yaml/u);
  assert.match(novelSkill, /define_subagent/u);
  assert.match(novelSkill, /--dry-run/u);
  assert.match(novelSkill, /exempt from Worldbook Layer-4 em-dash/iu);
  assert.match(novelWriting, /Exempt by default/iu);
  assert.match(novelFormat, /guidelines\//u);
  for (const field of ['writing_rules', 'style', 'default_style']) {
    assert.match(novelFormat, new RegExp(`\`${field}\``, 'u'));
  }
  for (const field of ['title', 'status', 'synopsis', 'time', 'worldline', 'location', 'scene', 'pov', 'cast', 'anchor_event', 'target_event', 'narrative_order', 'source_save', 'synced']) {
    assert.match(novelFormat, new RegExp(`\`${field}\``, 'u'));
  }
  for (const key of ['newRoles', 'newEntries', 'dynamicEvents', 'confirmEvents']) {
    assert.match(novelSync, new RegExp(`\`${key}\``, 'u'));
  }

  // ygg-play 体积预算、外部宿主边界、stage --input/--input-file 与记账防呆
  const playSkill = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-play/SKILL.md'), 'utf8');
  const playNarrative = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-play/references/narrative-rules.md'), 'utf8');
  const playBookkeeper = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-play/references/bookkeeper-agent.md'), 'utf8');
  const playSandbox = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-play/references/sandbox-spec.md'), 'utf8');
  const playLines = playSkill.split(/\r?\n/);
  const effectivePlayLines = playLines.length > 0 && playLines.at(-1) === '' ? playLines.slice(0, -1) : playLines;
  assert.ok(effectivePlayLines.length <= 85, `ygg-play/SKILL.md 行数超 85（当前 ${effectivePlayLines.length}）`);
  assert.ok(effectivePlayLines.every(line => line.length <= 320), 'ygg-play/SKILL.md 不得有超过 320 字符的行');
  assert.doesNotMatch(playSkill, /run_isolated_subcall/u);
  assert.doesNotMatch(playBookkeeper, /run_isolated_subcall/u);
  assert.doesNotMatch(playSkill, /客户端内置 Agent/u);
  assert.doesNotMatch(playBookkeeper, /客户端内置 Agent/u);
  assert.match(playSkill, /ygg-bookkeeper/u);
  assert.match(playSkill, /ygg play stage <saveId> --narration-file [^\n]*--input\b[^\n]*--input-file\b/u);
  assert.match(playSkill, /Saved · Turn <floor>/u);
  assert.match(playSkill, /已保存 · 第 N 轮/u);
  assert.match(playNarrative, /live scene cut/iu);
  assert.match(playNarrative, /Rotate imagery/iu);
  for (const field of ['`floor`', '`当前时间`', '`当前地点链`', '`当前地点.场景`', '`message`', '`落档回执`']) {
    assert.ok(playBookkeeper.includes(field), `bookkeeper-agent.md 缺少 ${field}`);
  }
  assert.match(playBookkeeper, /empty-shell/iu);
  assert.match(playBookkeeper, /2–6 char/u);
  assert.match(playBookkeeper, /`appearance_changes`/u);
  assert.match(playBookkeeper, /`knowledge`/u);
  assert.match(playBookkeeper, /`character\.player\.<field>`/u);
  assert.match(playSandbox, /"preferences":/u);
  assert.match(playSandbox, /`guidelines\/config\.yaml`/u);
  for (const presetName of ['builtin', '冷峻简练', '轻对话感', '电影感慢节奏', '古风古典', '克制悬疑', '轻松群像', '客观史官', '场外吐槽役']) {
    assert.ok(playSandbox.includes(presetName), `sandbox-spec.md 应保留内置预设名 ${presetName}`);
  }

  // 主角归角色组、扮演准则禁区与 ygg-profile 纯净边界
  const foundationSkill = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-foundation/SKILL.md'), 'utf8');
  assert.match(foundationSkill, /protagonist\.txt/u);
  assert.match(foundationSkill, /`player`/u);
  const profileRef = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-profile/references/profile-fields-and-redlines.md'), 'utf8');
  assert.match(profileRef, /`name`.*`group\.yaml`.*`aliases`/u);
  assert.match(profileRef, /`species`.*`appearance`/u);
  assert.match(profileRef, /`origin`.*`taboos`/u);

  // v1.4.1 权威英文协议：ygg-migrate / ygg-theme / skills/README.md 覆盖核验
  const migrateSkill = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-migrate/SKILL.md'), 'utf8');
  assert.match(migrateSkill, /--to-english/u);
  assert.match(migrateSkill, /--dry-run/u);
  assert.match(migrateSkill, /--iso-dates/u);
  assert.match(migrateSkill, /--clean-en-ban-prefix/u);
  const themeSkill = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-theme/SKILL.md'), 'utf8');
  assert.match(themeSkill, /appearance\/theme\.yaml/u);
  for (const layoutKey of ['floor_variant', 'prose_enhance', 'dialogue_highlight', 'first_line_indent']) {
    assert.ok(themeSkill.includes(layoutKey), `ygg-theme/SKILL.md 缺少英文 layout 键 ${layoutKey}`);
  }
  const mapSkillRef = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-map/SKILL.md'), 'utf8');
  assert.match(mapSkillRef, /maps\/<name>\.svg/u);
  assert.match(mapSkillRef, /settings\/space\.yaml/u);
  assert.match(mapSkillRef, /day.*hour.*min/u);

  // ygg-map 契约
  const mapSkill = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-map/SKILL.md'), 'utf8');
  const mapRef = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-map/references/spatial-and-basemap-spec.md'), 'utf8');
  const mapFm = parseFrontmatter(mapSkill);
  assert.ok(mapFm.data.description.length <= 75, `ygg-map description 长度应 <= 75（当前 ${mapFm.data.description.length}）`);
  const mapLines = mapSkill.split(/\r?\n/);
  const mapEffLines = mapLines.at(-1) === '' ? mapLines.slice(0, -1) : mapLines;
  assert.ok(mapEffLines.length <= 100, `ygg-map SKILL.md 行数 ${mapEffLines.length} 须 <= 100`);
  for (const sub of ['tree', 'distance', 'slice', 'canvas', 'validate-svg']) {
    assert.match(mapSkill, new RegExp(`ygg map ${sub}\\b`, 'u'));
    assert.match(mapRef, new RegExp(`ygg map ${sub}\\b`, 'u'));
  }
  for (const toolName of ['ygg_map_tree', 'ygg_map_distance', 'ygg_map_slice', 'ygg_map_canvas', 'ygg_map_save_svg_basemap', 'ygg_check']) {
    assert.ok(mapSkill.includes(toolName));
    assert.ok(mapRef.includes(toolName));
  }
  for (const cssVar of [
    'var(--ygg-paper)',
    'var(--ygg-land)',
    'var(--ygg-water)',
    'var(--ygg-ink)',
    'var(--ygg-ink-muted)',
    'var(--ygg-accent)',
    'var(--ygg-border)',
  ]) {
    assert.ok(mapSkill.includes(cssVar));
    assert.ok(mapRef.includes(cssVar));
  }
  assert.match(mapSkill, /compass roses/iu);
  assert.match(mapSkill, /scale bars/iu);

  // README.md 与 skills/README.md 英文板块标题与无硬编码计数
  const rootReadme = await fs.readFile(path.join(REPO_ROOT, 'README.md'), 'utf8');
  assert.doesNotMatch(rootReadme, /\b16 skills\b|\b9 skills\b|\b5 skills\b|\b1 skill\b/iu);
  for (const heading of ['### 1. Worldbuilding', '### 2. Roleplay', '### 3. Writing', '### 4. SillyTavern Integration']) {
    assert.ok(rootReadme.includes(heading), `README.md 应含标题 ${heading}`);
  }
  assert.ok(
    rootReadme.includes('Read INSTALL.md in https://github.com/groundgrounder/yggdrasill-skills and install the official Yggdrasill skills and ygg CLI for me.'),
    'README.md 应包含标准英文一句安装提示词',
  );
  assert.match(rootReadme, /ygg novel play/u);
  assert.match(rootReadme, /ygg novel adapt/u);
  assert.match(rootReadme, /ygg mcp/u);
  assert.match(rootReadme, /1\.3\.0/u);
  assert.match(rootReadme, /hides `ygg-play`/u);

  const skillsReadme = await fs.readFile(path.join(REPO_ROOT, 'skills/README.md'), 'utf8');
  assert.match(skillsReadme, /v0\.4\.1/u);
  for (const heading of ['### 1. Worldbuilding', '### 2. Roleplay', '### 3. Writing', '### 4. SillyTavern Integration']) {
    assert.ok(skillsReadme.includes(heading), `skills/README.md 应含标题 ${heading}`);
  }
  assert.match(skillsReadme, /\(\.\.\/INSTALL\.md\)/u);

  // 全仓零 ygg view / Yggdrasill Studio / ../docs/ / ../view/；技能目录内零 ../ 链接与零宿主专名
  const mdFiles = (await checkSkills(REPO_ROOT)).files;
  for (const rel of mdFiles) {
    const text = await fs.readFile(path.join(REPO_ROOT, rel), 'utf8');
    assert.doesNotMatch(text, /\bygg view\b/u, `${rel} 不得残留已退役 ygg view`);
    assert.doesNotMatch(text, /Yggdrasill Studio/u, `${rel} 不得残留 0.x Yggdrasill Studio`);
    assert.doesNotMatch(text, /\(\.\.\/(?:\.\.\/)?docs\//u, `${rel} 不得残留跨仓相对链接 ../docs/`);
    assert.doesNotMatch(text, /\(\.\.\/(?:\.\.\/)?view\//u, `${rel} 不得残留跨仓相对链接 ../view/`);
    if (/^skills\/ygg-[^/]+\//u.test(rel)) {
      assert.doesNotMatch(text, /\(\.\.\//u, `${rel} 须完全自包含，不含 ../ 跨目录相对链接`);
      assert.doesNotMatch(text, /\b(?:Antigravity|Codex)\b/u, `${rel} 不得硬编码外部宿主专名`);
    }
  }
});

test('check-skills.mjs 负例契约：catalog 失配、frontmatter、断链、逃逸链接、坏锚点、禁用词与隐私路径', async t => {
  const tmp = await makeTempDir(t);
  await createMinimalValidRepo(tmp);
  assert.deepEqual((await checkSkills(tmp)).errors, []);

  // 1. 磁盘多出未注册 skill 目录
  await fs.mkdir(path.join(tmp, 'skills', 'ygg-extra'), {recursive: true});
  await fs.writeFile(path.join(tmp, 'skills', 'ygg-extra', 'SKILL.md'), '---\nname: extra\ndescription: extra\n---\n# Extra\n');
  const mismatch = await checkSkills(tmp);
  assert.ok(mismatch.errors.some(e => e.rule === 'catalog-mismatch' && e.file === 'skills/ygg-extra'));
  await fs.rm(path.join(tmp, 'skills', 'ygg-extra'), {recursive: true, force: true});

  // 2. frontmatter 缺少 description 与 name 失配
  await fs.writeFile(path.join(tmp, 'skills', 'ygg-demo', 'SKILL.md'), '---\nname: ygg-demo\n---\n# Demo\n');
  assert.ok((await checkSkills(tmp)).errors.some(e => e.rule === 'frontmatter' && e.detail.includes('description')));

  await fs.writeFile(
    path.join(tmp, 'skills', 'ygg-demo', 'SKILL.md'),
    '---\nname: 世界树·示例\ndescription: mismatch\n---\n# Demo\n',
    'utf8',
  );
  assert.ok((await checkSkills(tmp)).errors.some(e => e.rule === 'frontmatter' && e.detail.includes('须等于目录名 ygg-demo')));

  // 3. 断链、逃逸链接、坏锚点、禁用词与隐私路径
  const fakePrivacy = ['/', 'Users', '/alice/secret'].join('');
  await fs.writeFile(
    path.join(tmp, 'skills', 'ygg-demo', 'SKILL.md'),
    [
      '---',
      'name: ygg-demo',
      'description: negative test',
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
  for (const r of ['broken-link', 'escape-link', 'broken-anchor', 'banned-term', 'privacy-path']) {
    assert.ok(rules.has(r), `应拦截 ${r}`);
  }

  let stderr = '';
  const failCode = await runCli([tmp], {
    stdout: {write: () => {}},
    stderr: {write: s => { stderr += String(s); }},
  });
  assert.equal(failCode, 1);
  assert.match(stderr, /共 \d+ 个错误/u);

  // 4. INSTALL.md 纳入校验
  const tmpInstall = await makeTempDir(t, 'ygg-skills-install-neg-');
  await createMinimalValidRepo(tmpInstall);
  assert.equal((await checkSkills(tmpInstall)).files.includes('INSTALL.md'), false);
  await fs.writeFile(
    path.join(tmpInstall, 'INSTALL.md'),
    ['# Install', '', '[missing](skills/ygg-demo/not-exist.md)', '原著', fakePrivacy].join('\n'),
    'utf8',
  );
  const installNeg = await checkSkills(tmpInstall);
  const installRules = new Set(installNeg.errors.filter(e => e.file === 'INSTALL.md').map(e => e.rule));
  assert.ok(installRules.has('broken-link'));
  assert.ok(installRules.has('banned-term'));
  assert.ok(installRules.has('privacy-path'));
});

test('check-skills.mjs 负例契约：catalog 引擎下限与 package.json 版本失配', async t => {
  const rangeTmp = await makeTempDir(t, 'ygg-skills-engine-neg-');
  await createMinimalValidRepo(rangeTmp);
  await addNovelSkill(rangeTmp, '>=0.8.1');
  assert.ok((await checkSkills(rangeTmp)).errors.some(e => e.rule === 'catalog-engine-range'));
  await setEngineRange(rangeTmp, '>=1.0');
  assert.ok((await checkSkills(rangeTmp)).errors.some(e => e.rule === 'catalog-engine-range'));
  await setEngineRange(rangeTmp, '>=1.0.3');
  assert.deepEqual((await checkSkills(rangeTmp)).errors, []);

  const versionTmp = await makeTempDir(t, 'ygg-skills-version-neg-');
  await createMinimalValidRepo(versionTmp);
  const pkgPath = path.join(versionTmp, 'package.json');
  await fs.writeFile(pkgPath, `${JSON.stringify({name: 'demo', version: '9.9.9'}, null, 2)}\n`, 'utf8');
  assert.ok((await checkSkills(versionTmp)).errors.some(e => e.rule === 'catalog-version-mismatch'));
  await fs.writeFile(pkgPath, `${JSON.stringify({name: 'demo', version: '0.2.0-test'}, null, 2)}\n`, 'utf8');
  assert.deepEqual((await checkSkills(versionTmp)).errors, []);
});

test('check-skills.mjs 负例契约：orphan-reference、doc-version-mismatch、skill-bloat、legacy-term', async t => {
  const orphanTmp = await makeTempDir(t, 'ygg-skills-orphan-');
  await createMinimalValidRepo(orphanTmp);
  await fs.writeFile(path.join(orphanTmp, 'skills', 'ygg-demo', 'references', 'unused.md'), '# unused\n', 'utf8');
  assert.ok((await checkSkills(orphanTmp)).errors.some(e => e.rule === 'orphan-reference'));

  const docVerTmp = await makeTempDir(t, 'ygg-skills-docver-');
  await createMinimalValidRepo(docVerTmp);
  await fs.writeFile(path.join(docVerTmp, 'README.md'), '# Demo\n\nCurrent version `0.9.9`, engine `>=9.0.0`.\n', 'utf8');
  await fs.writeFile(path.join(docVerTmp, 'skills', 'README.md'), '# Skills\n\nCurrent `v0.9.9`.\n', 'utf8');
  await fs.writeFile(path.join(docVerTmp, 'INSTALL.md'), '# Install\n\nRequires >=9.0.0.\n', 'utf8');
  const docVerFiles = new Set((await checkSkills(docVerTmp)).errors.filter(e => e.rule === 'doc-version-mismatch').map(e => e.file));
  assert.ok(docVerFiles.has('README.md'));
  assert.ok(docVerFiles.has('skills/README.md'));
  assert.ok(docVerFiles.has('INSTALL.md'));

  const bloatTmp = await makeTempDir(t, 'ygg-skills-bloat-');
  await createMinimalValidRepo(bloatTmp);
  const longLine = 'a'.repeat(325);
  const manyLines = Array.from({length: 120}, (_, i) => `Line ${i + 1}`).join('\n');
  await fs.writeFile(
    path.join(bloatTmp, 'skills', 'ygg-demo', 'SKILL.md'),
    `---\nname: ygg-demo\ndescription: bloat\n---\n\n# Demo\n\n${longLine}\n\n${manyLines}\n\n[ref](references/guide.md#规则)\n`,
    'utf8',
  );
  const bloatDetails = (await checkSkills(bloatTmp)).errors.filter(e => e.rule === 'skill-bloat').map(e => e.detail);
  assert.ok(bloatDetails.some(d => d.includes('行数')));
  assert.ok(bloatDetails.some(d => d.includes('320')));

  const legacyTmp = await makeTempDir(t, 'ygg-skills-legacy-');
  await createMinimalValidRepo(legacyTmp);
  await fs.mkdir(path.join(legacyTmp, 'skills', 'ygg-demo', 'scripts'), {recursive: true});
  await fs.writeFile(path.join(legacyTmp, 'skills', 'ygg-demo', 'scripts', 'demo.mjs'), '// 世界树·示例\n', 'utf8');
  await fs.mkdir(path.join(legacyTmp, 'skills', 'ygg-play'), {recursive: true});
  await fs.writeFile(
    path.join(legacyTmp, 'skills', 'ygg-play', 'SKILL.md'),
    '---\nname: ygg-play\ndescription: legacy\n---\n\n<本局游玩偏好> ## 游玩叙事与本局偏好\n',
    'utf8',
  );
  const legacyErrors = (await checkSkills(legacyTmp)).errors.filter(e => e.rule === 'legacy-term');
  assert.ok(legacyErrors.some(e => e.file === 'skills/ygg-demo/scripts/demo.mjs'));
  assert.ok(legacyErrors.some(e => e.file === 'skills/ygg-play/SKILL.md' && e.detail.includes('<本局游玩偏好>')));
  assert.ok(legacyErrors.some(e => e.file === 'skills/ygg-play/SKILL.md' && e.detail.includes('## 游玩叙事与本局偏好')));
});

test('check-skills.mjs 负例契约：optional 误标、0.4.x 计数失配、非英文默认字段与无效 i18n.zh', async t => {
  // 1. worldbuilding 非白名单技能误标 optional: true
  const optTmp = await makeTempDir(t, 'ygg-skills-opt-neg-');
  await createMinimalValidRepo(optTmp);
  const optCatalogPath = path.join(optTmp, 'catalog.json');
  const optCatalog = JSON.parse(await fs.readFile(optCatalogPath, 'utf8'));
  optCatalog.skills[0].optional = true;
  await fs.writeFile(optCatalogPath, `${JSON.stringify(optCatalog, null, 2)}\n`, 'utf8');
  assert.ok((await checkSkills(optTmp)).errors.some(e => e.rule === 'catalog-skills' && e.detail.includes('optional')));

  // 2. 0.4.x 版本触发英文默认字段、i18n.zh 完整性与板块计数（worldbuilding: 9）
  const enTmp = await makeTempDir(t, 'ygg-skills-en04-neg-');
  await createMinimalValidRepo(enTmp);
  await fs.writeFile(
    path.join(enTmp, 'package.json'),
    `${JSON.stringify({name: 'demo', version: '0.4.0', description: '含中文描述'}, null, 2)}\n`,
    'utf8',
  );
  const enCatalogPath = path.join(enTmp, 'catalog.json');
  const enCatalog = JSON.parse(await fs.readFile(enCatalogPath, 'utf8'));
  enCatalog.version = '0.4.0';
  enCatalog.categories[0].i18n = {zh: {displayName: '', description: 'ok'}};
  enCatalog.skills[0].i18n = {zh: {displayName: '示例', summary: ''}};
  await fs.writeFile(enCatalogPath, `${JSON.stringify(enCatalog, null, 2)}\n`, 'utf8');
  await fs.writeFile(
    path.join(enTmp, 'README.md'),
    '# Demo\n\nCurrent version `0.4.0`, engine `>=0.8.1`. See [Demo](skills/ygg-demo/SKILL.md#示例节).\n',
    'utf8',
  );
  const enRes = await checkSkills(enTmp);
  assert.ok(enRes.errors.some(e => e.rule === 'catalog-count' && e.detail.includes('worldbuilding') && e.detail.includes('9')));
  assert.ok(enRes.errors.some(e => e.rule === 'non-english-default' && e.file === 'package.json'));
  assert.ok(enRes.errors.some(e => e.rule === 'non-english-default' && e.file === 'catalog.json'));
  assert.ok(enRes.errors.some(e => e.rule === 'non-english-default' && e.file === 'skills/ygg-demo/SKILL.md'));
  assert.ok(enRes.errors.some(e => e.rule === 'catalog-i18n' && e.detail.includes('i18n.zh.displayName')));
  assert.ok(enRes.errors.some(e => e.rule === 'catalog-i18n' && e.detail.includes('i18n.zh.summary')));
});
