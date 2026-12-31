import * as fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const DEFAULT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const BANNED_TERMS = ['原著', '完整检查', '孤立事件'];
const LEGACY_SKILL_NAME_RE = /世界树·/u;
const LEGACY_PLAY_PREFS_TERMS = ['<本局游玩偏好>', '## 游玩叙事与本局偏好'];
const MAX_SKILL_LINES = 120;
const MAX_SKILL_LINE_CHARS = 320;
const PRIVACY_CHECKS = [
  {label: ['/', 'home', '/'].join(''), test: line => line.includes(['/', 'home', '/'].join(''))},
  {label: ['/', 'Users', '/'].join(''), test: line => line.includes(['/', 'Users', '/'].join(''))},
  {label: ['C:', 'Users'].join('\\'), test: line => new RegExp(`[A-Za-z]:\\\\${'Users'}`, 'i').test(line)},
  {label: ['sync', 'L'].join(''), test: line => line.includes(['sync', 'L'].join(''))},
  {label: ['reports/', 'YG', '-'].join(''), test: line => new RegExp(`reports/${'YG'}-`, 'i').test(line)},
];

const EXPECTED_CATEGORY_IDS = ['worldbuilding', 'play', 'novel', 'sillytavern'];
const OPTIONAL_WORLD_SKILLS = new Set(['ygg-map']);
const EXPECTED_SKILL_COUNTS_02 = {
  worldbuilding: 8,
  play: 1,
  novel: 1,
  sillytavern: 5,
};
const EXPECTED_SKILL_COUNTS_03 = {
  worldbuilding: 9,
  play: 1,
  novel: 1,
  sillytavern: 5,
};
const CJK_CHAR_RE = /[\u4e00-\u9fff]/u;
const SEMVER_CORE_RE = /^(\d+)\.(\d+)\.(\d+)(?:-[0-9A-Za-z.-]+)?$/;
const isVersionAtLeast040 = version => {
  if (typeof version !== 'string') return false;
  const match = version.trim().match(SEMVER_CORE_RE);
  if (!match) return false;
  const major = Number(match[1]);
  const minor = Number(match[2]);
  return major > 0 || (major === 0 && minor >= 4);
};

const compareCodePoint = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const toPosix = p => p.split(path.sep).join('/');
const ENGINE_RANGE_RE = /^>=\s*(\d+)\.(\d+)\.(\d+)(?:-[0-9A-Za-z.-]+)?$/;
const parseEngineLowerBound = range => {
  if (typeof range !== 'string') return null;
  const match = range.trim().match(ENGINE_RANGE_RE);
  if (!match) return null;
  return {major: Number(match[1]), minor: Number(match[2]), patch: Number(match[3])};
};
const safeDecode = value => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

export function slugifyHeading(raw) {
  const plain = raw
    .replace(/`([^`]*)`/g, '$1')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '');
  return plain
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');
}

function updateFence(line, currentFence) {
  if (!currentFence) {
    const open = line.match(/^\s*(`{3,}|~{3,})(.*)$/);
    if (!open) return {inFence: false, nextFence: null, toggled: false};
    const mark = open[1];
    if (mark[0] === '`' && open[2].includes('`')) return {inFence: false, nextFence: null, toggled: false};
    return {inFence: true, nextFence: {char: mark[0], len: mark.length}, toggled: true};
  }
  const close = line.match(/^\s*([`~]{3,})\s*$/);
  if (close && close[1][0] === currentFence.char && close[1].length >= currentFence.len) {
    return {inFence: true, nextFence: null, toggled: true};
  }
  return {inFence: true, nextFence: currentFence, toggled: false};
}

function collectAnchors(text) {
  const anchors = new Set();
  const seen = new Map();
  let fence = null;
  for (const line of text.split(/\r?\n/)) {
    const state = updateFence(line, fence);
    fence = state.nextFence;
    if (state.inFence || state.toggled) continue;
    const match = line.match(/^#{1,6}\s+(.+?)\s*$/);
    if (!match) continue;
    const heading = match[1].replace(/\s+#+\s*$/, '');
    const base = slugifyHeading(heading);
    let count = seen.get(base) ?? 0;
    let slug = count === 0 ? base : `${base}-${count}`;
    while (anchors.has(slug)) {
      count += 1;
      slug = `${base}-${count}`;
    }
    seen.set(base, count + 1);
    anchors.add(slug);
  }
  return anchors;
}

export function parseFrontmatter(text) {
  const lines = text.split(/\r?\n/);
  if (lines[0]?.trim() !== '---') {
    return {ok: false, error: '文件首行缺少 YAML frontmatter 起始分隔符 ---'};
  }
  let endIndex = -1;
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === '---') {
      endIndex = i;
      break;
    }
  }
  if (endIndex === -1) {
    return {ok: false, error: 'YAML frontmatter 缺少闭合分隔符 ---'};
  }
  const data = {};
  for (let i = 1; i < endIndex; i++) {
    const raw = lines[i];
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const match = raw.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (!match) {
      return {ok: false, line: i + 1, error: `YAML frontmatter 第 ${i + 1} 行格式非法：${trimmed}`};
    }
    const key = match[1];
    let val = match[2].trim();
    if ((val.startsWith('"') && val.endsWith('"') && val.length >= 2)
      || (val.startsWith("'") && val.endsWith("'") && val.length >= 2)) {
      val = val.slice(1, -1).trim();
    }
    if (Object.hasOwn(data, key)) {
      return {ok: false, line: i + 1, error: `YAML frontmatter 存在重复键：${key}`};
    }
    data[key] = val;
  }
  return {ok: true, data, endLine: endIndex + 1};
}

async function isRegularFile(filePath) {
  try {
    return (await fs.stat(filePath)).isFile();
  } catch {
    return false;
  }
}

async function hasAnyFilesInDir(dirPath) {
  try {
    const stat = await fs.stat(dirPath);
    if (!stat.isDirectory()) return false;
    const entries = await fs.readdir(dirPath, {withFileTypes: true});
    return entries.some(entry => !entry.name.startsWith('.') && (entry.isFile() || entry.isDirectory()));
  } catch {
    return false;
  }
}

async function walkFiles(absRoot, relDir, filterFn) {
  const start = path.join(absRoot, relDir);
  try {
    if (!(await fs.stat(start)).isDirectory()) return [];
  } catch {
    return [];
  }
  const out = [];
  async function visit(currentAbs, currentRel) {
    const entries = await fs.readdir(currentAbs, {withFileTypes: true});
    entries.sort((a, b) => compareCodePoint(a.name, b.name));
    for (const entry of entries) {
      if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
      const nextRel = toPosix(path.join(currentRel, entry.name));
      const nextAbs = path.join(currentAbs, entry.name);
      if (entry.isDirectory()) {
        await visit(nextAbs, nextRel);
      } else if (entry.isFile() && filterFn(nextRel, entry.name)) {
        out.push(nextRel);
      }
    }
  }
  await visit(start, toPosix(relDir));
  return out;
}

function isOutsideRoot(absRoot, targetAbs) {
  const rel = path.relative(absRoot, targetAbs);
  return rel === '..' || rel.startsWith(`..${path.sep}`) || path.isAbsolute(rel);
}

function scanPrivacyText(relFile, text, errors) {
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (const check of PRIVACY_CHECKS) {
      if (check.test(line)) {
        errors.push({
          rule: 'privacy-path',
          file: relFile,
          line: i + 1,
          detail: `疑似宿主机或私有路径（${check.label}）`,
        });
      }
    }
  }
}

async function validateCatalog(absRoot, errors) {
  const catalogPath = path.join(absRoot, 'catalog.json');
  let rawText;
  try {
    rawText = await fs.readFile(catalogPath, 'utf8');
  } catch {
    errors.push({rule: 'catalog-missing', file: 'catalog.json', line: 1, detail: '缺少根目录 catalog.json'});
    return {skillDirs: [], catalogSkills: 0, version: null, compatibleEngineRange: null};
  }
  scanPrivacyText('catalog.json', rawText, errors);

  let catalog;
  try {
    catalog = JSON.parse(rawText);
  } catch (err) {
    errors.push({rule: 'catalog-json', file: 'catalog.json', line: 1, detail: `catalog.json 不是合法 JSON：${err.message}`});
    return {skillDirs: [], catalogSkills: 0, version: null, compatibleEngineRange: null};
  }

  if (!catalog || typeof catalog !== 'object' || Array.isArray(catalog)) {
    errors.push({rule: 'catalog-schema', file: 'catalog.json', line: 1, detail: 'catalog.json 顶层须为 JSON 对象'});
    return {skillDirs: [], catalogSkills: 0, version: null, compatibleEngineRange: null};
  }
  if (catalog.schemaVersion !== 1) {
    errors.push({rule: 'catalog-schema', file: 'catalog.json', line: 1, detail: 'schemaVersion 须为数字 1'});
  }
  if (typeof catalog.version !== 'string' || !catalog.version.trim()) {
    errors.push({rule: 'catalog-schema', file: 'catalog.json', line: 1, detail: 'version 须为非空字符串'});
  }
  if (typeof catalog.compatibleEngineRange !== 'string' || !catalog.compatibleEngineRange.trim()) {
    errors.push({rule: 'catalog-schema', file: 'catalog.json', line: 1, detail: 'compatibleEngineRange 须为非空字符串'});
  }

  const requireEnglishDefaults = isVersionAtLeast040(catalog.version);
  const packageJsonPath = path.join(absRoot, 'package.json');
  if (await isRegularFile(packageJsonPath)) {
    let packageVersion;
    let packageDescription;
    try {
      const pkg = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'));
      packageVersion = typeof pkg?.version === 'string' ? pkg.version.trim() : null;
      packageDescription = typeof pkg?.description === 'string' ? pkg.description.trim() : null;
    } catch (err) {
      packageVersion = undefined;
      packageDescription = undefined;
      errors.push({
        rule: 'catalog-version-mismatch',
        file: 'package.json',
        line: 1,
        detail: `package.json 不是合法 JSON：${err.message}`,
      });
    }
    if (packageVersion !== undefined && packageVersion !== catalog.version) {
      errors.push({
        rule: 'catalog-version-mismatch',
        file: 'package.json',
        line: 1,
        detail: `package.json version(${packageVersion ?? '缺失'}) 与 catalog.json version(${String(catalog.version)}) 不一致`,
      });
    }
    if (requireEnglishDefaults && packageDescription && CJK_CHAR_RE.test(packageDescription)) {
      errors.push({
        rule: 'non-english-default',
        file: 'package.json',
        line: 1,
        detail: 'package.json description 在 >=0.4.0 中须为纯英文（不得含中文字符）',
      });
    }
  }

  const registersNovel = Array.isArray(catalog.skills) && catalog.skills.some(item => item?.id === 'ygg-novel');
  if (registersNovel) {
    const engineFloor = parseEngineLowerBound(catalog.compatibleEngineRange);
    if (!engineFloor || engineFloor.major < 1) {
      errors.push({
        rule: 'catalog-engine-range',
        file: 'catalog.json',
        line: 1,
        detail: `注册 ygg-novel 时 compatibleEngineRange 须满足语义版本下限 >=1.0.0，当前为 "${String(catalog.compatibleEngineRange)}"`,
      });
    }
  }

  // Validate categories
  const categoryMap = new Map();
  if (!Array.isArray(catalog.categories)) {
    errors.push({rule: 'catalog-categories', file: 'catalog.json', line: 1, detail: 'categories 须为数组'});
  } else {
    for (const cat of catalog.categories) {
      if (!cat || typeof cat !== 'object' || Array.isArray(cat)) {
        errors.push({rule: 'catalog-categories', file: 'catalog.json', line: 1, detail: 'categories 元素须为对象'});
        continue;
      }
      if (typeof cat.id !== 'string' || !cat.id.trim()) {
        errors.push({rule: 'catalog-categories', file: 'catalog.json', line: 1, detail: 'category 缺少非空 id'});
        continue;
      }
      if (categoryMap.has(cat.id)) {
        errors.push({rule: 'catalog-categories', file: 'catalog.json', line: 1, detail: `重复的板块 id：${cat.id}`});
      }
      categoryMap.set(cat.id, cat);
      if (typeof cat.displayName !== 'string' || !cat.displayName.trim()) {
        errors.push({rule: 'catalog-categories', file: 'catalog.json', line: 1, detail: `板块 ${cat.id} 缺少非空 displayName`});
      } else if (requireEnglishDefaults && CJK_CHAR_RE.test(cat.displayName)) {
        errors.push({rule: 'non-english-default', file: 'catalog.json', line: 1, detail: `板块 ${cat.id} 默认 displayName 在 >=0.4.0 中须为纯英文`});
      }
      if (typeof cat.description !== 'string' || !cat.description.trim()) {
        errors.push({rule: 'catalog-categories', file: 'catalog.json', line: 1, detail: `板块 ${cat.id} 缺少非空 description`});
      } else if (requireEnglishDefaults && CJK_CHAR_RE.test(cat.description)) {
        errors.push({rule: 'non-english-default', file: 'catalog.json', line: 1, detail: `板块 ${cat.id} 默认 description 在 >=0.4.0 中须为纯英文`});
      }
      if (cat.i18n?.zh !== undefined) {
        const zh = cat.i18n.zh;
        if (!zh || typeof zh !== 'object' || Array.isArray(zh)) {
          errors.push({rule: 'catalog-i18n', file: 'catalog.json', line: 1, detail: `板块 ${cat.id} 的 i18n.zh 须为对象`});
        } else {
          if (typeof zh.displayName !== 'string' || !zh.displayName.trim()) {
            errors.push({rule: 'catalog-i18n', file: 'catalog.json', line: 1, detail: `板块 ${cat.id} 的 i18n.zh.displayName 须为非空字符串`});
          }
          if (typeof zh.description !== 'string' || !zh.description.trim()) {
            errors.push({rule: 'catalog-i18n', file: 'catalog.json', line: 1, detail: `板块 ${cat.id} 的 i18n.zh.description 须为非空字符串`});
          }
        }
      }
      if (typeof cat.optional !== 'boolean') {
        errors.push({rule: 'catalog-categories', file: 'catalog.json', line: 1, detail: `板块 ${cat.id} 缺少布尔字段 optional`});
      }
    }
    for (const reqId of EXPECTED_CATEGORY_IDS) {
      if (!categoryMap.has(reqId)) {
        errors.push({rule: 'catalog-categories', file: 'catalog.json', line: 1, detail: `缺少必需板块：${reqId}`});
      }
    }
    for (const actualId of categoryMap.keys()) {
      if (!EXPECTED_CATEGORY_IDS.includes(actualId)) {
        errors.push({rule: 'catalog-categories', file: 'catalog.json', line: 1, detail: `未授权的板块 id：${actualId}`});
      }
    }
    if (categoryMap.get('novel')?.status !== 'active') {
      errors.push({rule: 'catalog-categories', file: 'catalog.json', line: 1, detail: 'novel 板块须标注 status: "active"'});
    }
    if (categoryMap.get('sillytavern')?.optional !== true) {
      errors.push({rule: 'catalog-categories', file: 'catalog.json', line: 1, detail: 'sillytavern 板块须标注 optional: true'});
    }
  }

  // Scan actual skills/ygg-* directories
  const skillsRoot = path.join(absRoot, 'skills');
  const actualSkillDirs = [];
  try {
    const entries = await fs.readdir(skillsRoot, {withFileTypes: true});
    entries.sort((a, b) => compareCodePoint(a.name, b.name));
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      if (entry.isDirectory()) {
        if (entry.name === 'shared') continue;
        if (entry.name.startsWith('ygg-')) {
          actualSkillDirs.push(entry.name);
        } else {
          errors.push({rule: 'skills-dir', file: `skills/${entry.name}`, line: 1, detail: `skills/ 下存在非 ygg-* 且非 shared 目录：${entry.name}`});
        }
      }
    }
  } catch {
    errors.push({rule: 'skills-dir', file: 'skills', line: 1, detail: '缺少 skills/ 目录'});
  }

  // Validate catalog.skills array and 1:1 match with skills/ygg-*
  const catalogSkillIds = new Set();
  const categoryCounts = {worldbuilding: 0, play: 0, novel: 0, sillytavern: 0};
  if (!Array.isArray(catalog.skills)) {
    errors.push({rule: 'catalog-skills', file: 'catalog.json', line: 1, detail: 'skills 须为数组'});
  } else {
    for (const item of catalog.skills) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        errors.push({rule: 'catalog-skills', file: 'catalog.json', line: 1, detail: 'skills 数组项须为对象'});
        continue;
      }
      const {id} = item;
      if (typeof id !== 'string' || !/^ygg-[a-z0-9-]+$/.test(id)) {
        errors.push({rule: 'catalog-skills', file: 'catalog.json', line: 1, detail: `非法 skill id：${String(id)}`});
        continue;
      }
      if (catalogSkillIds.has(id)) {
        errors.push({rule: 'catalog-skills', file: 'catalog.json', line: 1, detail: `catalog.json 存在重复 skill id：${id}`});
      }
      catalogSkillIds.add(id);

      const expectedDir = `skills/${id}`;
      const expectedEntry = `skills/${id}/SKILL.md`;
      if (item.dir !== expectedDir) {
        errors.push({rule: 'catalog-skills', file: 'catalog.json', line: 1, detail: `${id} 的 dir 应为 "${expectedDir}"`});
      }
      if (item.entryFile !== expectedEntry) {
        errors.push({rule: 'catalog-skills', file: 'catalog.json', line: 1, detail: `${id} 的 entryFile 应为 "${expectedEntry}"`});
      }
      if (!categoryMap.has(item.category)) {
        errors.push({rule: 'catalog-skills', file: 'catalog.json', line: 1, detail: `${id} 的 category "${String(item.category)}" 未在 categories 中声明`});
      } else {
        categoryCounts[item.category] = (categoryCounts[item.category] ?? 0) + 1;
      }
      if (typeof item.displayName !== 'string' || !item.displayName.trim()) {
        errors.push({rule: 'catalog-skills', file: 'catalog.json', line: 1, detail: `${id} 缺少非空 displayName`});
      } else if (requireEnglishDefaults && CJK_CHAR_RE.test(item.displayName)) {
        errors.push({rule: 'non-english-default', file: 'catalog.json', line: 1, detail: `${id} 默认 displayName 在 >=0.4.0 中须为纯英文`});
      }
      if (typeof item.summary !== 'string' || !item.summary.trim()) {
        errors.push({rule: 'catalog-skills', file: 'catalog.json', line: 1, detail: `${id} 缺少非空 summary`});
      } else if (requireEnglishDefaults && CJK_CHAR_RE.test(item.summary)) {
        errors.push({rule: 'non-english-default', file: 'catalog.json', line: 1, detail: `${id} 默认 summary 在 >=0.4.0 中须为纯英文`});
      }
      if (item.i18n?.zh !== undefined) {
        const zh = item.i18n.zh;
        if (!zh || typeof zh !== 'object' || Array.isArray(zh)) {
          errors.push({rule: 'catalog-i18n', file: 'catalog.json', line: 1, detail: `${id} 的 i18n.zh 须为对象`});
        } else {
          if (typeof zh.displayName !== 'string' || !zh.displayName.trim()) {
            errors.push({rule: 'catalog-i18n', file: 'catalog.json', line: 1, detail: `${id} 的 i18n.zh.displayName 须为非空字符串`});
          }
          if (typeof zh.summary !== 'string' || !zh.summary.trim()) {
            errors.push({rule: 'catalog-i18n', file: 'catalog.json', line: 1, detail: `${id} 的 i18n.zh.summary 须为非空字符串`});
          }
        }
      }
      if (typeof item.hasReferences !== 'boolean') {
        errors.push({rule: 'catalog-skills', file: 'catalog.json', line: 1, detail: `${id} 的 hasReferences 须为布尔值`});
      } else {
        const actualRefs = await hasAnyFilesInDir(path.join(absRoot, expectedDir, 'references'));
        if (item.hasReferences !== actualRefs) {
          errors.push({
            rule: 'catalog-skills',
            file: 'catalog.json',
            line: 1,
            detail: `${id} 的 hasReferences=${item.hasReferences} 与磁盘 references/ 实际状态(${actualRefs})不一致`,
          });
        }
      }
      if (typeof item.hasScripts !== 'boolean') {
        errors.push({rule: 'catalog-skills', file: 'catalog.json', line: 1, detail: `${id} 的 hasScripts 须为布尔值`});
      } else {
        const actualScripts = await hasAnyFilesInDir(path.join(absRoot, expectedDir, 'scripts'));
        if (item.hasScripts !== actualScripts) {
          errors.push({
            rule: 'catalog-skills',
            file: 'catalog.json',
            line: 1,
            detail: `${id} 的 hasScripts=${item.hasScripts} 与磁盘 scripts/ 实际状态(${actualScripts})不一致`,
          });
        }
      }
      if (!Array.isArray(item.requiredTools) || !item.requiredTools.every(t => typeof t === 'string' && t.trim())) {
        errors.push({rule: 'catalog-skills', file: 'catalog.json', line: 1, detail: `${id} 的 requiredTools 须为非空字符串数组`});
      }
      const expectedOptional = item.category === 'sillytavern' || OPTIONAL_WORLD_SKILLS.has(item.id);
      if (typeof item.optional !== 'boolean' || item.optional !== expectedOptional) {
        errors.push({
          rule: 'catalog-skills',
          file: 'catalog.json',
          line: 1,
          detail: `${id} 的 optional 应为 ${expectedOptional}（酒馆扩展组与显式可选世界构筑技能为 true，其余为 false）`,
        });
      }
      if (!(await isRegularFile(path.join(absRoot, expectedEntry)))) {
        errors.push({rule: 'skill-entry-missing', file: expectedEntry, line: 1, detail: `缺少入口文件 ${expectedEntry}`});
      }
    }

    for (const dirName of actualSkillDirs) {
      if (!catalogSkillIds.has(dirName)) {
        errors.push({rule: 'catalog-mismatch', file: `skills/${dirName}`, line: 1, detail: `磁盘目录 skills/${dirName} 未在 catalog.json 注册`});
      }
    }
    for (const id of catalogSkillIds) {
      if (!actualSkillDirs.includes(id)) {
        errors.push({rule: 'catalog-mismatch', file: 'catalog.json', line: 1, detail: `catalog.json 注册的 ${id} 在 skills/ 中不存在对应目录`});
      }
    }
    const expectedCounts = /^0\.2\.\d+$/.test(catalog.version)
      ? EXPECTED_SKILL_COUNTS_02
      : /^0\.(?:[3-9]|\d{2,})\.\d+$/.test(catalog.version)
        ? EXPECTED_SKILL_COUNTS_03
        : null;
    if (expectedCounts) {
      for (const [catId, expectedCount] of Object.entries(expectedCounts)) {
        if (categoryCounts[catId] !== expectedCount) {
          errors.push({
            rule: 'catalog-count',
            file: 'catalog.json',
            line: 1,
            detail: `v${catalog.version} 板块 ${catId} 应含 ${expectedCount} 项，实际 ${categoryCounts[catId]} 项`,
          });
        }
      }
    }
  }

  return {
    skillDirs: actualSkillDirs,
    catalogSkills: catalogSkillIds.size,
    version: typeof catalog.version === 'string' ? catalog.version.trim() : null,
    compatibleEngineRange: typeof catalog.compatibleEngineRange === 'string' ? catalog.compatibleEngineRange.trim() : null,
  };
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function extractRelativeLinkTargets(text) {
  const targets = [];
  let fence = null;
  for (const line of text.split(/\r?\n/)) {
    const state = updateFence(line, fence);
    fence = state.nextFence;
    if (state.inFence || state.toggled) continue;
    const linkLine = line.replace(/`[^`]*`/g, '');
    for (const match of linkLine.matchAll(/!?\[[^\]]*\]\(([^)\r\n]+)\)/g)) {
      const cleaned = match[1].trim()
        .replace(/^<(.+)>$/, '$1')
        .replace(/\s+(?:"[^"]*"|'[^']*')\s*$/, '')
        .trim();
      if (!cleaned || /^(?:https?:|mailto:|tel:|data:|javascript:)/i.test(cleaned)) continue;
      const hashIdx = cleaned.indexOf('#');
      const rawFile = hashIdx === -1 ? cleaned : cleaned.slice(0, hashIdx);
      if (rawFile) targets.push(safeDecode(rawFile));
    }
  }
  return targets;
}

function checkSkillBloat(relEntry, text, errors) {
  const lines = text.split(/\r?\n/);
  const effectiveLines = lines.length > 0 && lines.at(-1) === '' ? lines.slice(0, -1) : lines;
  if (effectiveLines.length > MAX_SKILL_LINES) {
    errors.push({
      rule: 'skill-bloat',
      file: relEntry,
      line: 1,
      detail: `SKILL.md 行数 ${effectiveLines.length} 超过上限 ${MAX_SKILL_LINES}`,
    });
  }
  let fence = null;
  for (let i = 0; i < effectiveLines.length; i++) {
    const line = effectiveLines[i];
    const state = updateFence(line, fence);
    fence = state.nextFence;
    if (state.inFence || state.toggled) continue;
    if (line.trim().startsWith('|')) continue;
    if (line.length > MAX_SKILL_LINE_CHARS) {
      errors.push({
        rule: 'skill-bloat',
        file: relEntry,
        line: i + 1,
        detail: `非表格/非代码块单行长度 ${line.length} 超过上限 ${MAX_SKILL_LINE_CHARS} 字符`,
      });
    }
  }
}

function checkDocVersions(absRoot, fileTexts, catalogVersion, engineRange, errors) {
  if (catalogVersion) {
    const versionTargets = [
      {file: 'README.md', re: /(?:当前版本|current(?:\s+version)?)\s*`?v?(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)`?/iu},
      {file: 'README.zh-CN.md', re: /当前版本\s*`?v?(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)`?/u},
      {file: 'skills/README.md', re: /(?:当前|current(?:\s+version)?)\s*`?v?(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)`?/iu},
    ];
    for (const target of versionTargets) {
      const text = fileTexts.get(target.file);
      if (!text) continue;
      const match = text.match(target.re);
      if (!match) {
        errors.push({
          rule: 'doc-version-mismatch',
          file: target.file,
          line: 1,
          detail: `未找到技能集版本声明，应与 catalog.json version(${catalogVersion}) 一致`,
        });
      } else if (match[1] !== catalogVersion) {
        errors.push({
          rule: 'doc-version-mismatch',
          file: target.file,
          line: 1,
          detail: `标注的技能集版本(${match[1]}) 与 catalog.json version(${catalogVersion}) 不一致`,
        });
      }
    }
  }
  if (engineRange) {
    const engineRe = new RegExp(escapeRegExp(engineRange), 'u');
    const rangeChecks = [
      {file: 'README.md', label: '兼容引擎'},
      {file: 'README.zh-CN.md', label: '兼容引擎'},
      {file: 'INSTALL.md', label: '引擎下限'},
      {file: 'INSTALL.zh-CN.md', label: '引擎下限'},
    ];
    for (const check of rangeChecks) {
      const text = fileTexts.get(check.file);
      if (!text) continue;
      if (!engineRe.test(text)) {
        errors.push({
          rule: 'doc-version-mismatch',
          file: check.file,
          line: 1,
          detail: `${check.label} 未匹配 catalog.json compatibleEngineRange(${engineRange})`,
        });
      }
    }
  }
}

export async function checkSkills(root = DEFAULT_ROOT) {
  const absRoot = path.resolve(root);
  const errors = [];

  const {skillDirs, catalogSkills, version: catalogVersion, compatibleEngineRange} = await validateCatalog(absRoot, errors);

  // Validate SKILL.md YAML frontmatter, bloat guard & orphan references for every skills/ygg-* directory
  for (const dirName of skillDirs) {
    const relEntry = `skills/${dirName}/SKILL.md`;
    const absEntry = path.join(absRoot, relEntry);
    if (!(await isRegularFile(absEntry))) {
      errors.push({rule: 'skill-entry-missing', file: relEntry, line: 1, detail: `缺少 ${relEntry}`});
      continue;
    }
    const text = await fs.readFile(absEntry, 'utf8');
    const fm = parseFrontmatter(text);
    if (!fm.ok) {
      errors.push({rule: 'frontmatter', file: relEntry, line: fm.line ?? 1, detail: fm.error});
    } else {
      if (typeof fm.data.name !== 'string' || !fm.data.name.trim()) {
        errors.push({rule: 'frontmatter', file: relEntry, line: 1, detail: 'SKILL.md frontmatter 缺少非空 name'});
      } else if (fm.data.name.trim() !== dirName) {
        errors.push({rule: 'frontmatter', file: relEntry, line: 1, detail: `SKILL.md frontmatter name 须等于目录名 ${dirName}`});
      }
      if (typeof fm.data.description !== 'string' || !fm.data.description.trim()) {
        errors.push({rule: 'frontmatter', file: relEntry, line: 1, detail: 'SKILL.md frontmatter 缺少非空 description'});
      } else if (isVersionAtLeast040(catalogVersion) && CJK_CHAR_RE.test(fm.data.description)) {
        errors.push({rule: 'non-english-default', file: relEntry, line: 1, detail: 'SKILL.md frontmatter description 在 >=0.4.0 中须为纯英文'});
      }
    }
    checkSkillBloat(relEntry, text, errors);

    const refFiles = await walkFiles(absRoot, `skills/${dirName}/references`, (_rel, name) => name.endsWith('.md'));
    if (refFiles.length > 0) {
      const linkedAbs = new Set(
        extractRelativeLinkTargets(text).map(target => path.resolve(path.dirname(absEntry), target)),
      );
      for (const relRef of refFiles) {
        if (!linkedAbs.has(path.join(absRoot, relRef))) {
          errors.push({
            rule: 'orphan-reference',
            file: relRef,
            line: 1,
            detail: `参考文档未被 ${relEntry} 相对链接引用`,
          });
        }
      }
    }
  }

  // Collect Markdown files (README.md + optional README.zh-CN.md / INSTALL.md / INSTALL.zh-CN.md + skills/**/*.md)
  const mdCandidates = [];
  if (await isRegularFile(path.join(absRoot, 'README.md'))) {
    mdCandidates.push('README.md');
  } else {
    errors.push({rule: 'readme-missing', file: 'README.md', line: 1, detail: '缺少仓库根目录 README.md'});
  }
  for (const optionalRootDoc of ['README.zh-CN.md', 'INSTALL.md', 'INSTALL.zh-CN.md']) {
    if (await isRegularFile(path.join(absRoot, optionalRootDoc))) {
      mdCandidates.push(optionalRootDoc);
    }
  }
  mdCandidates.push(...await walkFiles(absRoot, 'skills', (_rel, name) => name.endsWith('.md')));
  const files = [...new Set(mdCandidates)].sort(compareCodePoint);

  const fileTexts = new Map();
  const anchorCache = new Map();
  await Promise.all(files.map(async rel => {
    const abs = path.join(absRoot, rel);
    const text = await fs.readFile(abs, 'utf8');
    fileTexts.set(rel, text);
    anchorCache.set(abs, collectAnchors(text));
  }));

  async function getAnchorsForFile(absFile) {
    if (anchorCache.has(absFile)) return anchorCache.get(absFile);
    const text = await fs.readFile(absFile, 'utf8');
    const anchors = collectAnchors(text);
    anchorCache.set(absFile, anchors);
    return anchors;
  }

  let linkCount = 0;
  let anchorCount = 0;

  for (const relFile of files) {
    const absFile = path.join(absRoot, relFile);
    const lines = fileTexts.get(relFile).split(/\r?\n/);
    const checkPlayLegacy = relFile.startsWith('skills/ygg-play/')
      || relFile.startsWith('skills/ygg-novel/')
      || relFile.startsWith('skills/shared/');
    let fence = null;

    for (let index = 0; index < lines.length; index++) {
      const lineNo = index + 1;
      const line = lines[index];
      if (LEGACY_SKILL_NAME_RE.test(line)) {
        errors.push({rule: 'legacy-term', file: relFile, line: lineNo, detail: '残留旧技能名前缀“世界树·”'});
      }
      if (checkPlayLegacy) {
        for (const legacy of LEGACY_PLAY_PREFS_TERMS) {
          if (line.includes(legacy)) {
            errors.push({rule: 'legacy-term', file: relFile, line: lineNo, detail: `残留过期引用“${legacy}”`});
          }
        }
      }
      const state = updateFence(line, fence);
      fence = state.nextFence;
      if (state.inFence || state.toggled) continue;

      for (const term of BANNED_TERMS) {
        if (line.includes(term)) {
          errors.push({rule: 'banned-term', file: relFile, line: lineNo, detail: `禁用术语“${term}”`});
        }
      }
      for (const check of PRIVACY_CHECKS) {
        if (check.test(line)) {
          errors.push({rule: 'privacy-path', file: relFile, line: lineNo, detail: `疑似宿主机或私有路径（${check.label}）`});
        }
      }

      const linkLine = line.replace(/`[^`]*`/g, '');
      for (const match of linkLine.matchAll(/!?\[[^\]]*\]\(([^)\r\n]+)\)/g)) {
        const cleaned = match[1].trim()
          .replace(/^<(.+)>$/, '$1')
          .replace(/\s+(?:"[^"]*"|'[^']*')\s*$/, '')
          .trim();
        if (!cleaned || /^(?:https?:|mailto:|tel:|data:|javascript:)/i.test(cleaned)) continue;

        linkCount += 1;
        const hashIdx = cleaned.indexOf('#');
        const rawFile = hashIdx === -1 ? cleaned : cleaned.slice(0, hashIdx);
        const rawAnchor = hashIdx === -1 ? '' : cleaned.slice(hashIdx + 1);
        if (hashIdx !== -1) anchorCount += 1;

        const decodedFile = safeDecode(rawFile);
        const targetAbs = decodedFile ? path.resolve(path.dirname(absFile), decodedFile) : absFile;

        if (isOutsideRoot(absRoot, targetAbs)) {
          errors.push({rule: 'escape-link', file: relFile, line: lineNo, detail: `相对链接逃逸出仓库根：${cleaned}`});
          continue;
        }

        let stat = null;
        if (decodedFile) {
          try {
            stat = await fs.stat(targetAbs);
          } catch {
            stat = null;
          }
          if (!stat) {
            errors.push({rule: 'broken-link', file: relFile, line: lineNo, detail: `失效相对链接：${cleaned}`});
            continue;
          }
        }
        if (hashIdx !== -1 && (!stat || stat.isFile()) && targetAbs.toLowerCase().endsWith('.md')) {
          const decodedAnchor = safeDecode(rawAnchor);
          const anchors = await getAnchorsForFile(targetAbs);
          if (!decodedAnchor || !anchors.has(decodedAnchor)) {
            errors.push({rule: 'broken-anchor', file: relFile, line: lineNo, detail: `失效锚点：${cleaned}`});
          }
        }
      }
    }
  }

  // Validate doc version & engine range alignment with catalog.json
  checkDocVersions(absRoot, fileTexts, catalogVersion, compatibleEngineRange, errors);

  // Also scan bundled scripts & metadata files for privacy path leaks and legacy terms
  const scriptFiles = await walkFiles(absRoot, 'skills', (_rel, name) => name.endsWith('.mjs'));
  for (const rel of scriptFiles) {
    const text = await fs.readFile(path.join(absRoot, rel), 'utf8');
    scanPrivacyText(rel, text, errors);
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      if (LEGACY_SKILL_NAME_RE.test(lines[i])) {
        errors.push({rule: 'legacy-term', file: rel, line: i + 1, detail: '残留旧技能名前缀“世界树·”'});
      }
    }
  }
  const metadataFiles = [
    ...(await isRegularFile(path.join(absRoot, 'NOTICE')) ? ['NOTICE'] : []),
    ...(await isRegularFile(path.join(absRoot, 'package.json')) ? ['package.json'] : []),
  ];
  for (const rel of metadataFiles) {
    const text = await fs.readFile(path.join(absRoot, rel), 'utf8');
    scanPrivacyText(rel, text, errors);
  }

  return {
    skillCount: skillDirs.length,
    catalogSkills,
    files,
    linkCount,
    anchorCount,
    errors,
  };
}

export async function runCli(argv, io = process) {
  let json = false;
  let root = DEFAULT_ROOT;
  for (const arg of argv) {
    if (arg === '--json') json = true;
    else if (arg.startsWith('--')) throw new Error(`未知参数：${arg}`);
    else root = path.resolve(arg);
  }
  const result = await checkSkills(root);
  if (json) {
    io.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  } else if (result.errors.length === 0) {
    io.stdout.write(
      `check-skills: ${result.skillCount} 个 Skill，${result.files.length} 个 Markdown 文件，${result.linkCount} 个相对链接，${result.anchorCount} 个锚点，0 错误\n`,
    );
  } else {
    for (const err of result.errors) {
      io.stderr.write(`${err.rule} ${err.file}:${err.line} ${err.detail}\n`);
    }
    io.stderr.write(
      `check-skills: ${result.skillCount} 个 Skill，${result.files.length} 个 Markdown 文件，${result.linkCount} 个相对链接，${result.anchorCount} 个锚点，共 ${result.errors.length} 个错误\n`,
    );
  }
  return result.errors.length === 0 ? 0 : 1;
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  process.exitCode = await runCli(process.argv.slice(2));
}
