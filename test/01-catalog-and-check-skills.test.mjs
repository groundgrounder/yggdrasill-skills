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

test('catalog.json、许可、README 与 check-skills.mjs 全仓正例通过', async () => {
  const result = await checkSkills(REPO_ROOT);
  assert.deepEqual(result.errors, [], `不应有任何校验错误：${JSON.stringify(result.errors)}`);
  assert.equal(result.skillCount, 16);
  assert.equal(result.catalogSkills, 16);
  assert.ok(result.files.length >= 40);
  assert.ok(result.files.includes('INSTALL.md'), 'checkSkills 应自动收录仓根 INSTALL.md');
  assert.ok(result.linkCount > 0);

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

  // 核验 package.json 与 catalog.json 版本、四板块与 16 项明细
  const pkg = JSON.parse(await fs.readFile(path.join(REPO_ROOT, 'package.json'), 'utf8'));
  assert.equal(pkg.version, '0.3.5');

  const catalog = JSON.parse(await fs.readFile(path.join(REPO_ROOT, 'catalog.json'), 'utf8'));
  assert.equal(catalog.schemaVersion, 1);
  assert.equal(catalog.version, '0.3.5');
  assert.equal(catalog.compatibleEngineRange, '>=1.0.3');
  assert.deepEqual(catalog.categories.map(c => c.id), ['worldbuilding', 'play', 'novel', 'sillytavern']);
  assert.equal(catalog.categories.find(c => c.id === 'play').displayName, '扮演');
  assert.equal(catalog.categories.find(c => c.id === 'novel').status, 'active');
  assert.equal(catalog.categories.find(c => c.id === 'sillytavern').optional, true);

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
    const skillMd = await fs.readFile(path.join(REPO_ROOT, s.entryFile), 'utf8');
    const fm = parseFrontmatter(skillMd);
    assert.equal(fm.ok, true, `${s.entryFile} frontmatter 应合法`);
    assert.equal(fm.data.name, s.id, `${s.entryFile} frontmatter name 应严格等于 ${s.id}`);
  }

  const mapSkillMeta = catalog.skills.find(s => s.id === 'ygg-map');
  assert.equal(mapSkillMeta.displayName, '空间地图');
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
  assert.equal(readSkillMeta.hasReferences, true, 'ygg-read 应声明 hasReferences: true');

  const playSkillMeta = catalog.skills.find(s => s.id === 'ygg-play');
  assert.equal(playSkillMeta.displayName, '扮演');
  assert.deepEqual(playSkillMeta.requiredTools, [
    'ygg play inspect',
    'ygg play sandbox-init',
    'ygg play card-init',
    'ygg play context',
    'ygg play stage',
    'ygg play keep-prompt',
    'ygg play commit',
    'ygg play list',
    'ygg play status',
    'ygg play cast',
    'ygg play config',
    'ygg play undo',
    'ygg play check',
    'ygg play export',
    'ygg norms list',
    'ygg norms show',
    'ygg norms save',
    'ygg norms delete',
    'ygg norms use',
  ]);

  // 核验 ygg-novel 清单元数据与 12 个 ygg novel 子动作 + 5 个 ygg norms 子动作
  const novelSkill = catalog.skills.find(s => s.id === 'ygg-novel');
  assert.equal(novelSkill.displayName, '写作');
  assert.equal(novelSkill.hasReferences, true);
  assert.equal(novelSkill.hasScripts, false);
  assert.equal(novelSkill.optional, false);
  assert.deepEqual(novelSkill.requiredTools, [
    'ygg novel init',
    'ygg novel list',
    'ygg novel new',
    'ygg novel branch',
    'ygg novel context',
    'ygg novel check',
    'ygg novel sync-prompt',
    'ygg novel sync-apply',
    'ygg novel play',
    'ygg novel adapt',
    'ygg novel export',
    'ygg novel config',
    'ygg norms list',
    'ygg norms show',
    'ygg norms save',
    'ygg norms delete',
    'ygg norms use',
  ]);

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

  // 核验仓根 INSTALL.md 完整覆盖环境要求、安装命令、16 项技能 ID 与完整目录回退提醒
  const installDoc = await fs.readFile(path.join(REPO_ROOT, 'INSTALL.md'), 'utf8');
  assert.ok(installDoc.includes('Node.js >= 20'), 'INSTALL.md 应标明 Node.js >= 20 环境要求');
  assert.ok(
    installDoc.includes('npm install -g github:groundgrounder/Yggdrasill'),
    'INSTALL.md 应包含 ygg CLI 安装命令',
  );
  assert.ok(
    installDoc.includes('npx skills add groundgrounder/yggdrasill-skills'),
    'INSTALL.md 应包含 npx skills add 命令',
  );
  for (const s of catalog.skills) {
    assert.ok(installDoc.includes(s.id), `INSTALL.md 应列出技能 ${s.id}`);
  }
  assert.ok(installDoc.includes('references/'), 'INSTALL.md 应提醒完整复制 references/ 目录');
  assert.ok(installDoc.includes('scripts/'), 'INSTALL.md 应提醒完整复制 scripts/ 目录');
  assert.match(installDoc, /完整目录/u, 'INSTALL.md 应提醒完整复制技能目录而非单文件');
  assert.match(installDoc, /compatibleEngineRange/u, 'INSTALL.md 应引导与 catalog.json 的兼容引擎范围比对');
  assert.ok(installDoc.includes('>=1.0.3'), 'INSTALL.md 应写明引擎下限 1.0.3');
  assert.match(installDoc, /不得跳过/u, 'INSTALL.md 应禁止旧版 ygg 跳过安装');
  assert.match(installDoc, /nix profile upgrade/u, 'INSTALL.md 应给出 Nix 旧版升级命令');
  assert.match(installDoc, /npm ci && npm link/u, 'INSTALL.md 应给出 npm link 本地源更新路径');
  assert.match(installDoc, /ygg novel --help/u, 'INSTALL.md 应按范围核验 ygg novel 子命令');
  assert.match(installDoc, /ygg play --help/u, 'INSTALL.md 应按范围核验 ygg play 子命令');
  assert.match(installDoc, /ygg map --help/u, 'INSTALL.md 应按范围核验 ygg map 子命令');
  assert.match(installDoc, /1\.1\.0/u, 'INSTALL.md 应注明 ygg map 需 Yggdrasill >= 1.1.0');
  assert.match(installDoc, /ygg norms/u, 'INSTALL.md 应注明 ygg norms 需求');
  assert.match(installDoc, /ygg novel config/u, 'INSTALL.md 应注明 ygg novel config 需求');
  assert.match(installDoc, /1\.2\.0/u, 'INSTALL.md 应注明 ygg norms / ygg novel config 需最新主仓或 >=1.2.0');
});

test('核心实战红线、双路径分流、口径校准与 0 退役指引残留守卫', async () => {
  // 4 条机械拆分测试 + 核心参与者最小化 + 世界事件策略完整保留
  for (const rel of [
    'skills/ygg-read/SKILL.md',
    'skills/ygg-read/references/通读与事件拆解规范.md',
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

  // ygg-guide 双路径分流、写作/扮演平权与 SillyTavern 可选边界
  const guide = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-guide/SKILL.md'), 'utf8');
  assert.match(guide, /原创轻起步/u);
  assert.match(guide, /ygg-play/u);
  assert.match(guide, /ygg-novel/u);
  assert.match(guide, /搭世界 ⇄ 扮演找灵感 ⇄ 写作/u);
  assert.match(guide, /零预设开局/u);
  assert.match(guide, /0→4b/u);
  assert.match(guide, /SillyTavern 可选扩展组/u);
  assert.match(guide, /四项核对/u);
  assert.match(guide, /内置通用子代理/u);

  // ygg-novel 结构、12 子动作、14 项 Frontmatter、多预设共创、三级继承、子代理与第四层红线分离守卫
  const novelSkill = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-novel/SKILL.md'), 'utf8');
  const novelFormat = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-novel/references/novel-format.md'), 'utf8');
  const novelWriting = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-novel/references/writing-rules.md'), 'utf8');
  const novelSync = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-novel/references/sync-and-review-agent.md'), 'utf8');
  const novelFm = parseFrontmatter(novelSkill);
  assert.equal(novelFm.ok, true);
  assert.equal(novelFm.data.name, 'ygg-novel');
  for (const action of ['init', 'list', 'new', 'branch', 'context', 'check', 'sync-prompt', 'sync-apply', 'play', 'adapt', 'export', 'config']) {
    assert.match(novelSkill, new RegExp(`ygg novel ${action}\\b`, 'u'), `ygg-novel/SKILL.md 缺少 ygg novel ${action}`);
  }
  for (const flag of ['--branch', '--text-norms', '--style-preset', '--style', '--clear-style']) {
    assert.ok(novelSkill.includes(flag), `ygg-novel/SKILL.md 缺少 ygg novel config 参数 ${flag}`);
  }
  for (const normsAction of ['list', 'show', 'save', 'use']) {
    assert.match(novelSkill, new RegExp(`ygg norms ${normsAction}\\b`, 'u'), `ygg-novel/SKILL.md 缺少 ygg norms ${normsAction}`);
  }
  assert.match(novelSkill, /创作规范与文风共创/u);
  assert.match(novelSkill, /支线\.yaml.*书目\.yaml.*规范\/配置\.yaml/u);
  assert.match(novelSkill, /define_subagent/u);
  assert.match(novelSkill, /\.agents\/agents\//u);
  assert.match(novelSkill, /--dry-run/u);
  assert.match(novelSkill, /不受世界书第四层禁用破折号/u);
  assert.match(novelWriting, /不受.*第四层禁用破折号/u);
  assert.match(novelFormat, /规范\//u);
  assert.match(novelFormat, /66 文件/u);
  for (const field of ['文本规范', '文风预设', '默认文风']) {
    assert.match(novelFormat, new RegExp(`\`${field}\``, 'u'), `novel-format.md 缺少元数据字段 ${field}`);
  }
  for (const field of ['标题', '状态', '梗概', '时间', '世界线', '地点', '场景', '视角', '出场', '锚点事件', '目标事件', '叙事顺序', '来源存档', '已记账']) {
    assert.match(novelFormat, new RegExp(`\`${field}\``, 'u'), `novel-format.md 缺少章节 Frontmatter 字段 ${field}`);
  }
  for (const key of ['newRoles', 'newEntries', 'dynamicEvents', 'confirmEvents']) {
    assert.match(novelSync, new RegExp(`\`${key}\``, 'u'), `sync-and-review-agent.md 缺少提案键 ${key}`);
  }
  assert.match(novelSync, /--dry-run/u);
  assert.match(novelWriting, /支线\.yaml.*书目\.yaml.*规范\/配置\.yaml/u);
  assert.match(novelWriting, /ygg novel adapt/u);
  assert.match(novelWriting, /ygg norms save/u);

  // ygg-play 新底座契约、多预设共创、外部宿主边界、动态伏笔纪律与兼容说明
  const playSkill = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-play/SKILL.md'), 'utf8');
  const playNarrative = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-play/references/narrative-rules.md'), 'utf8');
  const playBookkeeper = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-play/references/bookkeeper-agent.md'), 'utf8');
  const playSandbox = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-play/references/sandbox-spec.md'), 'utf8');
  assert.match(playSkill, /ygg-novel/u);
  assert.match(playSkill, /ygg novel play/u);
  assert.match(playSkill, /ygg novel adapt/u);
  assert.match(playSkill, /ygg-bookkeeper/u);
  assert.doesNotMatch(playSkill, /客户端内置 Agent/u, 'ygg-play/SKILL.md 不应再包含过时的客户端内置 Agent 表述');
  assert.doesNotMatch(playSkill, /run_isolated_subcall/u, 'ygg-play/SKILL.md 不应再包含过时的 run_isolated_subcall 表述');
  assert.doesNotMatch(playBookkeeper, /客户端内置 Agent/u, 'bookkeeper-agent.md 不应再包含过时的客户端内置 Agent 表述');
  assert.doesNotMatch(playBookkeeper, /run_isolated_subcall/u, 'bookkeeper-agent.md 不应再包含过时的 run_isolated_subcall 表述');
  assert.match(playSkill, /外部独立 MCP 宿主/u);
  assert.match(playSkill, /「扮演」模块/u);
  assert.match(playSkill, /不加载 `ygg-play`/u);
  assert.match(playBookkeeper, /## 外部 MCP 宿主流程/u);
  assert.match(playBookkeeper, /「扮演」模块/u);
  assert.match(guide, /外部命令行/u);
  assert.match(guide, /外部 MCP/u);
  assert.match(guide, /「扮演」模块/u);
  assert.match(guide, /不加载 `ygg-play`/u);
  assert.match(playSkill, /define_subagent/u);
  assert.match(playSkill, /ygg play export/u);
  assert.match(playSkill, /创作规范与预设共创/u);
  for (const normsAction of ['list', 'show', 'save', 'use']) {
    assert.match(playSkill, new RegExp(`ygg norms ${normsAction}\\b`, 'u'), `ygg-play/SKILL.md 缺少 ygg norms ${normsAction}`);
  }
  assert.match(playSkill, /内置默认/u);
  assert.match(playSkill, /客观史官/u);
  assert.match(playSkill, /场外吐槽役/u);
  assert.match(playSkill, /--living/u);
  for (const term of ['「扮演」', '「扮演偏好」', '「保存」', '「第 N 轮」']) {
    assert.ok(playSkill.includes(term), `ygg-play/SKILL.md 应统一使用 ${term}`);
  }
  assert.match(playSkill, /`message`/u, 'ygg-play/SKILL.md 应要求输出子代理回传的 message');
  assert.match(playSkill, /已保存 · 第 N 轮/u, 'ygg-play/SKILL.md 应使用已保存 · 第 N 轮');
  assert.match(playNarrative, /扮演叙事与本局偏好/u);
  assert.match(playNarrative, /镜头切口收束/u);
  assert.match(playNarrative, /动态伏笔/u);
  assert.match(playNarrative, /旁白角色/u);
  assert.match(playNarrative, /内置默认/u);
  assert.match(playNarrative, /客观史官/u);
  assert.match(playNarrative, /场外吐槽役/u);
  for (const field of ['`floor`', '`当前时间`', '`当前地点链`', '`当前地点.场景`', '`message`']) {
    assert.ok(playBookkeeper.includes(field), `bookkeeper-agent.md 应基于结构化字段 ${field} 拼装确认提示`);
  }
  assert.ok(playBookkeeper.includes('已保存 · 第 <floor> 轮'), 'bookkeeper-agent.md 应拼装「已保存 · 第 <floor> 轮」');
  assert.match(playBookkeeper, /动态伏笔建档与更新纪律/u);
  assert.ok(playBookkeeper.includes('`落档回执`'), 'bookkeeper-agent.md 应保留旧版 1.0.3 回执兜底说明');
  assert.match(playSandbox, /"扮演偏好":/u, 'sandbox-spec.md 示例应使用首选键 扮演偏好');
  assert.match(playSandbox, /`游玩偏好`/u, 'sandbox-spec.md 应说明兼容旧键 游玩偏好');
  assert.match(playSandbox, /"textNorms":/u, 'sandbox-spec.md 示例应包含 textNorms');
  assert.match(playSandbox, /"mode": "custom"/u, 'sandbox-spec.md 示例应包含 style.mode');
  assert.match(playSandbox, /"preset": ""/u, 'sandbox-spec.md 示例应包含 narratorPersona.preset');
  for (const flag of ['--text-norms', '--text-norms-custom', '--clear-text-norms', '--style-mode', '--narrator-preset', '--living']) {
    assert.ok(playSandbox.includes(flag), `sandbox-spec.md 应列出 ygg play config 参数 ${flag}`);
  }
  for (const normsAction of ['list', 'show', 'save', 'delete', 'use']) {
    assert.match(playSandbox, new RegExp(`ygg norms ${normsAction}\\b`, 'u'), `sandbox-spec.md 应列出 ygg norms ${normsAction}`);
  }
  for (const presetName of ['内置默认', '冷峻简练', '轻对话感', '电影感慢节奏', '古风古典', '克制悬疑', '轻松群像', '客观史官', '场外吐槽役']) {
    assert.ok(playSandbox.includes(presetName), `sandbox-spec.md 应列出内置预设名 ${presetName}`);
  }
  assert.match(playSandbox, /外挂只读世界书/u, 'sandbox-spec.md 应提示外挂只读世界书不可开 --living on');
  assert.match(playSandbox, /66 文件/u, 'sandbox-spec.md 应说明不改变 66 文件运行指纹');

  // ygg-play 实玩回归守卫：stage 传 --input / --input-file、体积预算、记账防呆、防复读与建档要点
  const playLines = playSkill.split(/\r?\n/);
  const effectivePlayLines = playLines.length > 0 && playLines.at(-1) === '' ? playLines.slice(0, -1) : playLines;
  assert.ok(playSkill.length <= 3800, `ygg-play/SKILL.md 正文超 3800 字（当前 ${playSkill.length}）`);
  assert.ok(effectivePlayLines.length <= 75, `ygg-play/SKILL.md 行数超 75（当前 ${effectivePlayLines.length}）`);
  assert.ok(effectivePlayLines.every(line => line.length <= 320), 'ygg-play/SKILL.md 不应有超过 320 字符的行');
  assert.match(playSkill, /ygg play stage <saveId> --narration-file [^\n]*--input\b[^\n]*--input-file\b/u, 'ygg-play/SKILL.md 的 stage 指令须包含 --input 与 --input-file');
  assert.match(playSkill, /开场轮/u, 'ygg-play/SKILL.md 须说明仅无玩家发言的开场轮可省略输入');
  assert.match(playSkill, /输入已随 `stage` 落盘/u, 'ygg-play/SKILL.md 须在完成标准核验输入落盘');
  assert.match(playBookkeeper, /空壳事件/u, 'bookkeeper-agent.md 须防空壳事件');
  assert.match(playBookkeeper, /不填角色名/u, 'bookkeeper-agent.md 须禁将角色名写入关键词');
  assert.match(playBookkeeper, /实际参与者/u, 'bookkeeper-agent.md 须指明角色归属由实际参与者承载');
  assert.match(playBookkeeper, /`世界扩展`/u, 'bookkeeper-agent.md 须提醒经世界扩展建档重要新人物');
  assert.match(playBookkeeper, /2–6 字核心物象短名/u, 'bookkeeper-agent.md 须要求伏笔短 ID');
  assert.match(playBookkeeper, /固定同行队友/u, 'bookkeeper-agent.md 须禁止无脑挂靠固定同行队友');
  assert.match(playBookkeeper, /跨日\/换场时空一致/u, 'bookkeeper-agent.md 须约束跨日时空一致');
  assert.match(playBookkeeper, /80–120 字/u, 'bookkeeper-agent.md 须约束摘要字数精炼');
  assert.match(playBookkeeper, /常驻装备名、招牌技能名或泛设定词/u, 'bookkeeper-agent.md 须禁将装备名与技能名写入关键词');
  assert.match(playBookkeeper, /先 `移除`[^\n]*旧 `体貌变化`[^\n]*再 `新增`/u, 'bookkeeper-agent.md 须要求先移除旧体貌变化再新增');
  assert.match(playBookkeeper, /`知识`[^\n]*单句精炼[^\n]*单句核心事实/u, 'bookkeeper-agent.md 须要求知识单句精炼');
  assert.match(playBookkeeper, /`角色\.玩家\.<字段>`/u, 'bookkeeper-agent.md 须要求自建玩家主动写入角色.玩家.字段');
  assert.match(playBookkeeper, /不把新主线借壳写进无关旧伏笔 ID/u, 'bookkeeper-agent.md 须禁止新线借壳复用旧伏笔 ID');
  assert.match(playNarrative, /意象轮换/u, 'narrative-rules.md 须含意象轮换防复读锚点');
  assert.match(playSandbox, /初始角色建档要点/u, 'sandbox-spec.md 须含初始角色建档要点');
  assert.match(playSandbox, /600 字/u, 'sandbox-spec.md 须含角色印象 600 字预算');
  assert.match(playSandbox, /数字等级/u, 'sandbox-spec.md 须提醒避免写入冲突的数字等级');

  // 共享速查页与 README / skills/README.md 板块结构与 0.3.5 语义对齐
  const toolsDoc = await fs.readFile(path.join(REPO_ROOT, 'skills/shared/工具与检查.md'), 'utf8');
  assert.match(toolsDoc, /十六个官方 Skill/u);
  assert.match(toolsDoc, /ygg map/u);
  assert.match(toolsDoc, /ygg novel/u);
  assert.match(toolsDoc, /12 个子动作/u);
  assert.match(toolsDoc, /`config`/u);
  assert.match(toolsDoc, /创作规范与多预设/u);
  assert.match(toolsDoc, /ygg norms/u);
  assert.match(toolsDoc, /docs\/参考\/小说\.md/u);
  const redlinesDoc = await fs.readFile(path.join(REPO_ROOT, 'skills/shared/写作红线.md'), 'utf8');
  assert.match(redlinesDoc, /十六个官方 Skill/u);
  const rootReadme = await fs.readFile(path.join(REPO_ROOT, 'README.md'), 'utf8');
  assert.doesNotMatch(rootReadme, /16 个|16 项|9 个|1 个|5 个|4 个内置|2 份仓内/u);
  for (const heading of ['### 1. 世界构筑', '### 2. 扮演', '### 3. 写作', '### 4. SillyTavern 适配']) {
    assert.ok(rootReadme.includes(heading), `README.md 应保留板块标题 ${heading}`);
  }
  assert.match(rootReadme, /0\.3\.5/u);
  assert.match(rootReadme, />=1\.0\.3/u);
  assert.match(rootReadme, /ygg norms/u);
  assert.match(rootReadme, /ygg novel config/u);
  assert.match(rootReadme, /1\.2\.0/u);
  assert.match(rootReadme, /ygg map/u);
  assert.match(rootReadme, /ygg mcp/u);
  assert.match(rootReadme, /1\.3\.0/u);
  assert.match(rootReadme, /本机 CLI Agent/u);
  assert.match(rootReadme, /MCP 服务/u);
  assert.match(rootReadme, /「扮演」工作台模块/u);
  assert.match(rootReadme, /屏蔽 `ygg-play`/u);
  assert.match(rootReadme, /--skill ygg-novel/u);
  assert.match(rootReadme, /--skill ygg-map/u);
  assert.match(rootReadme, /\[`INSTALL\.md`\]\(INSTALL\.md\)/u);
  assert.ok(
    rootReadme.includes('请阅读 https://github.com/groundgrounder/yggdrasill-skills 中的 INSTALL.md，为我安装 Yggdrasill 官方技能与 ygg 命令行工具。'),
    'README.md 应包含标准 Agent 一句话安装提示词',
  );
  assert.match(rootReadme, /双引擎协同/u);
  assert.match(rootReadme, /ygg novel play/u);
  assert.match(rootReadme, /ygg novel adapt/u);
  const skillsReadme = await fs.readFile(path.join(REPO_ROOT, 'skills/README.md'), 'utf8');
  assert.match(skillsReadme, /v0\.3\.5/u);
  assert.doesNotMatch(skillsReadme, /16 个|16 项|9 个|1 个|5 个|4 个内置|2 份仓内/u);
  for (const heading of ['### 1. 世界构筑', '### 2. 扮演', '### 3. 写作', '### 4. SillyTavern 适配']) {
    assert.ok(skillsReadme.includes(heading), `skills/README.md 应保留板块标题 ${heading}`);
  }
  assert.match(skillsReadme, /ygg-map/u);
  assert.match(skillsReadme, /ygg-novel/u);
  assert.match(skillsReadme, /「扮演」工作台模块/u);
  assert.match(skillsReadme, /屏蔽 `ygg-play`/u);
  assert.match(skillsReadme, /\(\.\.\/INSTALL\.md\)/u);

  // 主角归角色组、扮演准则禁区与 卡面.yaml 开局职责回归守卫
  for (const rel of [
    'skills/ygg-foundation/SKILL.md',
    'skills/ygg-foundation/references/声明与写作要点.md',
    'skills/ygg-skeleton/SKILL.md',
    'skills/ygg-skeleton/references/骨架字段与检查.md',
    'skills/ygg-guide/SKILL.md',
    'skills/shared/写作红线.md',
  ]) {
    const text = await fs.readFile(path.join(REPO_ROOT, rel), 'utf8');
    assert.match(text, /角色\//u, `${rel} 应指明具名主角建入 角色/`);
    assert.match(text, /扮演准则\//u, `${rel} 应指明 扮演准则/ 容器约束`);
    assert.match(text, /开局|开场白/u, `${rel} 应说明开局或开场白归属`);
    assert.match(text, /卡面\.yaml/u, `${rel} 应指明 卡面.yaml 开局职责`);
  }
  const foundationSkill = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-foundation/SKILL.md'), 'utf8');
  assert.match(foundationSkill, /主角人设\.txt/u);
  assert.match(foundationSkill, /保留字 `玩家`/u);
  const foundationRef = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-foundation/references/声明与写作要点.md'), 'utf8');
  assert.match(foundationRef, /扮演准则.*容器禁区/u);
  assert.match(foundationRef, /具名主角角色组/u);
  assert.match(foundationRef, /匿名槽位/u);
  const skeletonSkill = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-skeleton/SKILL.md'), 'utf8');
  assert.match(skeletonSkill, /全名单包含具名主角/u);
  assert.match(skeletonSkill, /扮演角色组/u);
  assert.match(skeletonSkill, /按方案\./u);
  assert.match(skeletonSkill, /保留字 `玩家`/u);
  const skeletonRef = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-skeleton/references/骨架字段与检查.md'), 'utf8');
  assert.match(skeletonRef, /具名主角必建标准角色组/u);
  assert.match(skeletonRef, /字面保留字 `玩家`/u);
  assert.match(skeletonRef, /扮演角色组/u);
  assert.match(skeletonRef, /项目根 `卡面\.yaml`/u);
  assert.match(guide, /误塞角色或主角人设/u);
  assert.match(guide, /扮演角色组/u);
  assert.match(guide, /打包字段核对/u);
  assert.match(redlinesDoc, /容器越界/u);
  assert.match(redlinesDoc, /保留字 `玩家`/u);
  assert.match(redlinesDoc, /开场白/u);

  // ygg-profile 基本信息姓名/种族/出身纯净边界回归守卫
  const profileRef = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-profile/references/档案字段与红线.md'), 'utf8');
  assert.doesNotMatch(profileRef, new RegExp(['补充', '放括号'].join(''), 'u'), '档案字段与红线.md 不得残留括号补充诱导表述');
  assert.match(profileRef, /\| `姓名` \| 是 \| 单行文本；只写当期使用的姓名或对外化名本身[^\n]*`角色组\.yaml` 的 `别名`[^\n]*不加括号注记/u, '姓名 字段应限定只写当期姓名或化名，称呼归 别名 或分期切换');
  assert.match(profileRef, /\| `种族` \| 是 \| 单行文本；只写世界内的种族名称，不加括号堆叠拟态外观、伪装状态或规则说明[^\n]*常态体貌归 `稳定体貌`/u, '种族 字段应限定纯净种族名称，体貌归 稳定体貌');
  assert.match(profileRef, /\| `出身` \| 是 \| 单行文本；用平实单句写世界内的籍贯或身世起点[^\n]*前史留白直接写“来历未明。”[^\n]*身份转变与经历交给事件[^\n]*严禁借括号塞入当前关系、当前所在或给模型的场外禁令[^\n]*`表现禁区`/u, '出身 字段应限定平实单句，禁令归 表现禁区');

  // ygg-map 契约与既有世界构筑技能联动断言
  const mapSkill = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-map/SKILL.md'), 'utf8');
  const mapRef = await fs.readFile(path.join(REPO_ROOT, 'skills/ygg-map/references/空间与底图规范.md'), 'utf8');
  const mapFm = parseFrontmatter(mapSkill);
  assert.equal(mapFm.ok, true);
  assert.equal(mapFm.data.name, 'ygg-map');
  assert.ok(mapFm.data.description.length <= 75, 'ygg-map description 须 <= 75 字符');
  const mapLines = mapSkill.split(/\r?\n/);
  const mapEffLines = mapLines.at(-1) === '' ? mapLines.slice(0, -1) : mapLines;
  assert.ok(mapEffLines.length <= 100, `ygg-map SKILL.md 行数 ${mapEffLines.length} 须 <= 100`);
  const mapBody = mapLines.slice(mapFm.endLine).join('\n').trim();
  assert.ok(mapBody.length <= 3200, `ygg-map SKILL.md 正文字符 ${mapBody.length} 须 <= 3200`);
  for (const sub of ['tree', 'distance', 'slice', 'canvas', 'validate-svg']) {
    assert.match(mapSkill, new RegExp(`ygg map ${sub}\\b`, 'u'), `ygg-map SKILL.md 缺少 ygg map ${sub}`);
    assert.match(mapRef, new RegExp(`ygg map ${sub}\\b`, 'u'), `空间与底图规范.md 缺少 ygg map ${sub}`);
  }
  for (const toolName of ['ygg_map_tree', 'ygg_map_distance', 'ygg_map_slice', 'ygg_map_canvas', 'ygg_map_save_svg_basemap', 'ygg_check']) {
    assert.ok(mapSkill.includes(toolName), `ygg-map SKILL.md 缺少内置工具 ${toolName}`);
    assert.ok(mapRef.includes(toolName), `空间与底图规范.md 缺少内置工具 ${toolName}`);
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
    assert.ok(mapSkill.includes(cssVar), `ygg-map SKILL.md 缺少语义变量 ${cssVar}`);
    assert.ok(mapRef.includes(cssVar), `空间与底图规范.md 缺少语义变量 ${cssVar}`);
  }
  assert.match(mapRef, /foreignObject/u, '空间与底图规范.md 应说明禁用 foreignObject');
  assert.match(mapRef, /script/u, '空间与底图规范.md 应说明禁用 script');
  assert.match(mapSkill, /指北针/u, 'ygg-map SKILL.md 应提示不重复绘制指北针');
  assert.match(mapSkill, /比例尺/u, 'ygg-map SKILL.md 应提示不重复绘制比例尺');
  assert.match(mapSkill, /1\.1\.0/u, 'ygg-map SKILL.md 应注明 ygg map 需 >= 1.1.0');
  for (const linkedRel of [
    'skills/ygg-foundation/SKILL.md',
    'skills/ygg-foundation/references/声明与写作要点.md',
    'skills/ygg-entries/SKILL.md',
    'skills/ygg-entries/references/条目与红线.md',
    'skills/ygg-guide/SKILL.md',
  ]) {
    const linkedText = await fs.readFile(path.join(REPO_ROOT, linkedRel), 'utf8');
    assert.ok(linkedText.includes('ygg-map'), `${linkedRel} 应补入 ygg-map 指引`);
  }

  // 全仓 Markdown 零 ygg view、零 Yggdrasill Studio、零 ../docs/ 跨仓相对路径；技能目录内零 ../ 跨目录链接与零宿主专名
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

test('check-skills.mjs 负例契约：精准拦截 catalog 失配、frontmatter 缺失与 name 失配、断链、逃逸链接、坏锚点、禁用词与隐私路径', async t => {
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

  // 2b. frontmatter name 不等于目录名
  await fs.writeFile(
    path.join(tmp, 'skills', 'ygg-demo', 'SKILL.md'),
    '---\nname: 世界树·示例\ndescription: 名称失配负例\n---\n# Demo\n',
    'utf8',
  );
  const badName = await checkSkills(tmp);
  assert.ok(
    badName.errors.some(e => e.rule === 'frontmatter' && e.file === 'skills/ygg-demo/SKILL.md' && e.detail.includes('须等于目录名 ygg-demo')),
    '应精准拦截 frontmatter name !== dirName',
  );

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

  // 4. 仓根存在 INSTALL.md 时纳入校验，精准拦截断链、禁用术语与隐私路径
  const tmpInstall = await makeTempDir(t, 'ygg-skills-install-neg-');
  await createMinimalValidRepo(tmpInstall);
  const cleanBase = await checkSkills(tmpInstall);
  assert.deepEqual(cleanBase.errors, []);
  assert.equal(cleanBase.files.includes('INSTALL.md'), false, '无 INSTALL.md 的极简测试仓不受影响');

  await fs.writeFile(
    path.join(tmpInstall, 'INSTALL.md'),
    [
      '# 安装手册',
      '',
      '断链 [missing](skills/ygg-demo/not-exist.md)',
      '禁用术语：请核对原著设定。',
      `隐私路径：${fakePrivacy}`,
    ].join('\n'),
    'utf8',
  );
  const installNeg = await checkSkills(tmpInstall);
  assert.equal(installNeg.files.includes('INSTALL.md'), true, '存在 INSTALL.md 时应自动加入扫描列表');
  const installRules = new Set(installNeg.errors.filter(e => e.file === 'INSTALL.md').map(e => e.rule));
  assert.ok(installRules.has('broken-link'), '应拦截 INSTALL.md 中的失效相对链接');
  assert.ok(installRules.has('banned-term'), '应拦截 INSTALL.md 中的禁用术语');
  assert.ok(installRules.has('privacy-path'), '应拦截 INSTALL.md 中的宿主机隐私路径');
});

test('check-skills.mjs 负例契约：catalog 引擎下限与 package.json 版本失配精准拦截', async t => {
  // 注册 ygg-novel 但兼容下限仍为 0.8.1
  const rangeTmp = await makeTempDir(t, 'ygg-skills-engine-neg-');
  await createMinimalValidRepo(rangeTmp);
  await addNovelSkill(rangeTmp, '>=0.8.1');
  const lowRange = await checkSkills(rangeTmp);
  assert.ok(
    lowRange.errors.some(e => e.rule === 'catalog-engine-range' && e.file === 'catalog.json'),
    '注册 ygg-novel 且 compatibleEngineRange 为 >=0.8.1 时应命中 catalog-engine-range',
  );

  // 无法按语义版本下限解析的写法同样拦截
  await setEngineRange(rangeTmp, '>=1.0');
  const badRange = await checkSkills(rangeTmp);
  assert.ok(
    badRange.errors.some(e => e.rule === 'catalog-engine-range'),
    'compatibleEngineRange 无法解析时应命中 catalog-engine-range',
  );

  // 合法下限放行
  await setEngineRange(rangeTmp, '>=1.0.3');
  assert.deepEqual((await checkSkills(rangeTmp)).errors, []);

  // package.json 版本与 catalog.json 版本失配
  const versionTmp = await makeTempDir(t, 'ygg-skills-version-neg-');
  await createMinimalValidRepo(versionTmp);
  const demoPackagePath = path.join(versionTmp, 'package.json');
  await fs.writeFile(demoPackagePath, `${JSON.stringify({name: 'ygg-skills-demo', version: '9.9.9'}, null, 2)}\n`, 'utf8');
  const versionBad = await checkSkills(versionTmp);
  assert.ok(
    versionBad.errors.some(e => e.rule === 'catalog-version-mismatch' && e.file === 'package.json'),
    'package.json 版本与 catalog.json 版本失配时应命中 catalog-version-mismatch',
  );

  // 版本一致时放行
  await fs.writeFile(demoPackagePath, `${JSON.stringify({name: 'ygg-skills-demo', version: '0.2.0-test'}, null, 2)}\n`, 'utf8');
  assert.deepEqual((await checkSkills(versionTmp)).errors, []);
});

test('check-skills.mjs 新增 4 项门禁负例：orphan-reference、doc-version-mismatch、skill-bloat、legacy-term', async t => {
  // 1. orphan-reference：存在未被 SKILL.md 引用的 references/*.md
  const orphanTmp = await makeTempDir(t, 'ygg-skills-orphan-');
  await createMinimalValidRepo(orphanTmp);
  await fs.writeFile(
    path.join(orphanTmp, 'skills', 'ygg-demo', 'references', 'unused.md'),
    '# 孤立参考\n',
    'utf8',
  );
  const orphanRes = await checkSkills(orphanTmp);
  assert.ok(
    orphanRes.errors.some(e => e.rule === 'orphan-reference' && e.file === 'skills/ygg-demo/references/unused.md'),
    '应拦截未被 SKILL.md 引用的参考文件',
  );

  // 2. doc-version-mismatch：README.md / skills/README.md 版本或引擎下限不一致
  const docVerTmp = await makeTempDir(t, 'ygg-skills-docver-');
  await createMinimalValidRepo(docVerTmp);
  await fs.writeFile(
    path.join(docVerTmp, 'README.md'),
    '# Demo\n\n当前版本 `0.9.9`，兼容引擎 `>=9.0.0`。见 [Demo Skill](skills/ygg-demo/SKILL.md#示例节)。\n',
    'utf8',
  );
  await fs.writeFile(
    path.join(docVerTmp, 'skills', 'README.md'),
    '# Skills\n\n当前 `v0.9.9` 共 1 个技能。\n',
    'utf8',
  );
  await fs.writeFile(
    path.join(docVerTmp, 'INSTALL.md'),
    '# Install\n\n要求引擎 >=9.0.0。\n',
    'utf8',
  );
  const docVerRes = await checkSkills(docVerTmp);
  const docVerFiles = new Set(docVerRes.errors.filter(e => e.rule === 'doc-version-mismatch').map(e => e.file));
  assert.ok(docVerFiles.has('README.md'), '应拦截 README.md 版本或引擎下限不一致');
  assert.ok(docVerFiles.has('skills/README.md'), '应拦截 skills/README.md 版本不一致');
  assert.ok(docVerFiles.has('INSTALL.md'), '应拦截 INSTALL.md 引擎下限不一致');

  // 3. skill-bloat：超 120 行或超 320 字符非表格/非代码块行
  const bloatTmp = await makeTempDir(t, 'ygg-skills-bloat-');
  await createMinimalValidRepo(bloatTmp);
  const longLine = '字'.repeat(325);
  const manyLines = Array.from({length: 120}, (_, i) => `行 ${i + 1}`).join('\n');
  await fs.writeFile(
    path.join(bloatTmp, 'skills', 'ygg-demo', 'SKILL.md'),
    `---\nname: ygg-demo\ndescription: 臃肿测试\n---\n\n# Demo\n\n## 示例节\n\n${longLine}\n\n${manyLines}\n\n参考 [附录](references/guide.md#规则)。\n`,
    'utf8',
  );
  const bloatRes = await checkSkills(bloatTmp);
  const bloatDetails = bloatRes.errors.filter(e => e.rule === 'skill-bloat').map(e => e.detail);
  assert.ok(bloatDetails.some(d => d.includes('行数')), '应拦截超 120 行的 SKILL.md');
  assert.ok(bloatDetails.some(d => d.includes('320')), '应拦截超 320 字符的非表格/非代码块行');

  // 4. legacy-term：拦截 世界树· 旧名（md 与 mjs）及 <本局游玩偏好> / ## 游玩叙事与本局偏好
  const legacyTmp = await makeTempDir(t, 'ygg-skills-legacy-');
  await createMinimalValidRepo(legacyTmp);
  await fs.mkdir(path.join(legacyTmp, 'skills', 'ygg-demo', 'scripts'), {recursive: true});
  await fs.writeFile(
    path.join(legacyTmp, 'skills', 'ygg-demo', 'scripts', 'demo.mjs'),
    '// 世界树·示例 旧注释\nexport const ok = true;\n',
    'utf8',
  );
  await fs.mkdir(path.join(legacyTmp, 'skills', 'ygg-play'), {recursive: true});
  await fs.writeFile(
    path.join(legacyTmp, 'skills', 'ygg-play', 'SKILL.md'),
    '---\nname: ygg-play\ndescription: 扮演负例\n---\n\n旧标签 <本局游玩偏好> 与旧标题 ## 游玩叙事与本局偏好。\n',
    'utf8',
  );
  const legacyRes = await checkSkills(legacyTmp);
  const legacyErrors = legacyRes.errors.filter(e => e.rule === 'legacy-term');
  assert.ok(legacyErrors.some(e => e.file === 'skills/ygg-demo/scripts/demo.mjs'), '应拦截 mjs 脚本中的 世界树·');
  assert.ok(
    legacyErrors.some(e => e.file === 'skills/ygg-play/SKILL.md' && e.detail.includes('<本局游玩偏好>')),
    '应拦截 ygg-play 中的 <本局游玩偏好>',
  );
  assert.ok(
    legacyErrors.some(e => e.file === 'skills/ygg-play/SKILL.md' && e.detail.includes('## 游玩叙事与本局偏好')),
    '应拦截 ygg-play 中的 ## 游玩叙事与本局偏好',
  );
});

test('check-skills.mjs 负例契约：optional 误标与 0.3.x 板块计数失配拦截', async t => {
  // 1. worldbuilding 下非白名单技能误标 optional: true 须被拦截
  const optTmp = await makeTempDir(t, 'ygg-skills-opt-neg-');
  await createMinimalValidRepo(optTmp);
  const optCatalogPath = path.join(optTmp, 'catalog.json');
  const optCatalog = JSON.parse(await fs.readFile(optCatalogPath, 'utf8'));
  optCatalog.skills[0].optional = true;
  await fs.writeFile(optCatalogPath, `${JSON.stringify(optCatalog, null, 2)}\n`, 'utf8');
  const optRes = await checkSkills(optTmp);
  assert.ok(
    optRes.errors.some(e => e.rule === 'catalog-skills' && e.detail.includes('optional')),
    'worldbuilding 非白名单技能误标 optional: true 应被拦截',
  );

  // 2. 0.3.x 板块计数失配须被拦截（worldbuilding 应为 9）
  const countTmp = await makeTempDir(t, 'ygg-skills-count03-neg-');
  await createMinimalValidRepo(countTmp);
  const countCatalogPath = path.join(countTmp, 'catalog.json');
  const countCatalog = JSON.parse(await fs.readFile(countCatalogPath, 'utf8'));
  countCatalog.version = '0.3.1';
  await fs.writeFile(countCatalogPath, `${JSON.stringify(countCatalog, null, 2)}\n`, 'utf8');
  await fs.writeFile(
    path.join(countTmp, 'README.md'),
    '# Demo\n\n当前版本 `0.3.1`，兼容引擎 `>=0.8.1`。见 [Demo Skill](skills/ygg-demo/SKILL.md#示例节)。\n',
    'utf8',
  );
  const countRes = await checkSkills(countTmp);
  assert.ok(
    countRes.errors.some(e => e.rule === 'catalog-count' && e.detail.includes('worldbuilding') && e.detail.includes('9')),
    '0.3.1 板块计数失配应命中 catalog-count',
  );
});
