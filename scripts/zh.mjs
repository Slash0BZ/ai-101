// Helps to translate the figures. See "The Chinese version" in README.md.
//   node scripts/zh.mjs list part2/Weights data/part2/base   the numbered English text of a figure or data file, with its Chinese
//   node scripts/zh.mjs fill < file                          adds Chinese by number: "@part2/Weights", then lines such as "3|中文"
//   node scripts/zh.mjs check                                fails when a translation no longer matches the English
//   node scripts/zh.mjs missing                              counts the text without a translation, file by file
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { buildChinese } from '../src/i18n/build.mjs';
import { jsonStrings, readPairs, segments } from '../src/i18n/segments.mjs';

const TEXT = 'src/i18n/zh';
const source = (name) => (name.startsWith('data/') ? `src/${name}.json` : [`src/components/${name}.jsx`, `src/components/${name}.js`, `src/components/${name}.astro`].find(existsSync));
const target = (name) => join(TEXT, name.startsWith('data/') ? `${name}.txt` : `components/${name}.txt`);
const quote = (s) => JSON.stringify(s).slice(1, -1);
function english(name) {
  const path = source(name);
  if (!path || !existsSync(path)) throw new Error(`No figure or data file called ${name}`);
  const text = readFileSync(path, 'utf8');
  if (path.endsWith('.json')) return jsonStrings(JSON.parse(text)).map(quote);
  if (path.endsWith('.astro')) return [];
  return [...new Set(segments(text).map((s) => s.text))];
}
const chinese = (name) => (existsSync(target(name)) ? readPairs(readFileSync(target(name), 'utf8')) : new Map());

const [cmd, ...args] = process.argv.slice(2);
if (cmd === 'list') {
  const full = args.includes('--full'), todo = args.includes('--todo');
  for (const name of args.filter((a) => !a.startsWith('--'))) {
    const zh = chinese(name);
    console.log(`@${name}`);
    english(name).forEach((en, i) => { if (!(todo && zh.has(en))) console.log(`${i}|${name.startsWith('data/') && !full && en.length > 260 ? `${en.slice(0, 120)} [... ${en.length}]` : en}${zh.has(en) ? `\n   => ${zh.get(en)}` : ''}`); });
  }
} else if (cmd === 'fill') {
  let name, en, zh;
  const save = () => { if (name && zh.size) { const p = target(name); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, `${en.filter((e) => zh.has(e)).map((e) => `${e}\n${zh.get(e)}`).join('\n\n')}\n`); } };
  for (const line of readFileSync(0, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    if (line.startsWith('@')) { save(); name = line.slice(1).trim(); en = english(name); zh = chinese(name); continue; }
    const m = line.match(/^(\d+)\|(.*)$/);
    if (!m || en[m[1]] === undefined) throw new Error(`Cannot place this line in ${name}: ${line}`);
    zh.set(en[m[1]], m[2]);
  }
  save();
} else if (cmd === 'check') {
  const stale = buildChinese();
  stale.forEach((s) => console.log(s));
  console.log(stale.length ? `\n${stale.length} translations no longer match the English. Fix them in ${TEXT}.` : 'Every translation matches the English.');
  process.exitCode = stale.length ? 1 : 0;
} else if (cmd === 'missing') {
  for (const f of readdirSync('src/components', { recursive: true }).map(String).filter((f) => /\.jsx?$/.test(f)).sort()) {
    const name = f.replace(/\.\w+$/, ''); const zh = chinese(name); const left = english(name).filter((e) => !zh.has(e));
    if (left.length) console.log(name, left.length, left.slice(0, 4).map((x) => x.slice(0, 50)).join(' ~ '));
  }
} else console.log('Use list, fill, check or missing. The top of this file explains them.');
