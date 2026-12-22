// Compares every Chinese page with its English page: same figures, links, lesson references and numbers.
// Numbers are only a hint, because 774 million becomes 7.74 亿. Run with "node scripts/check-pages.mjs", after "npm run build" to also check the finished pages.
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const EN = 'src/content/docs/lessons', ZH = 'src/content/docs/zh/lessons';
const all = (re, s) => [...s.matchAll(re)].map((m) => m[1] ?? m[0]);
const diff = (a, b) => { const left = [...b]; return a.filter((x) => { const i = left.indexOf(x); if (i < 0) return true; left.splice(i, 1); return false; }); };
const numbers = (s) => all(/\d[\d,.]*\d|\d/g, s.replace(/\\u[0-9a-f]{4}/g, '').replace(/\]\([^)]*\)/g, ']').replace(/^import.*$/gm, '').replace(/answer=\{\d\}|best=\{\d\}/g, ''));
const only = process.argv.slice(2);
let bad = 0;
const say = (slug, text) => { bad += 1; console.log(`${slug}: ${text}`); };

for (const f of readdirSync(ZH).filter((f) => !only.length || only.includes(f.replace('.mdx', '')))) {
  const slug = f.replace(/\.mdx$/, '');
  const en = readFileSync(`${EN}/${f}`, 'utf8'), zh = readFileSync(`${ZH}/${f}`, 'utf8');
  const same = (what, re) => { const a = all(re, en), b = all(re, zh); if (a.join('|') !== b.join('|')) say(slug, `${what} differ. English only: ${diff(a, b).join(', ') || 'none'}. Chinese only: ${diff(b, a).join(', ') || 'none'}. ${diff(a, b).length + diff(b, a).length ? '' : 'Different order.'}`); };
  same('figures', /^<(?!Lesson)([A-Z]\w+)/gm);
  same('answers', /\b(?:answer|best|broken)=(\{\d+\}|"\w")/g);
  same('heading levels', /^(#+) /gm);
  const links = (s) => all(/\]\((https?:[^)]+)\)/g, s).sort(), refs = (s) => all(/<Lesson to="([\w-]+)"/g, s).sort();
  for (const [what, get] of [['links', links], ['lesson references', refs]]) { const a = get(en), b = get(zh); if (a.join() !== b.join()) say(slug, `${what} differ. English only: ${diff(a, b).join(', ')}. Chinese only: ${diff(b, a).join(', ')}`); }
  const count = (s) => (s.match(/^\s*\['.*'\],$/gm) ?? []).length;
  if (count(en) !== count(zh)) say(slug, `${count(en)} English terms, ${count(zh)} Chinese terms`);
  const gone = diff(numbers(en), numbers(zh)); if (gone.length) say(slug, `numbers only in English: ${gone.join(' ')}`);
  const odd = [/进行(?!中)/, /值得注意/, /让我们/, /——/, /总而言之/, /[\u4e00-\u9fff][,;:?!](?=[\u4e00-\u9fff\s])/, /[\u4e00-\u9fff][A-Za-z0-9]/, /[A-Za-z0-9%][\u4e00-\u9fff]/, /推理/];
  zh.split('\n').forEach((line, i) => { if (!line.startsWith('import')) for (const re of odd) { const m = line.match(re); if (m) say(slug, `line ${i + 1}, check "${line.slice(Math.max(0, m.index - 6), m.index + 10)}"`); } });
  const page = `dist/zh/lessons/${slug}/index.html`;
  if (existsSync(page)) { const text = readFileSync(page, 'utf8').replace(/<(script|style)[\s\S]*?<\/\1>|<astro-island [^>]*>|<[^>]+>/g, ' '); const m = text.match(/.{12}\*\*.{12}/); if (m) say(slug, `asterisks show on the page: ${m[0]}`); }
}
console.log(bad ? `\n${bad} things to look at.` : 'The Chinese pages match the English pages.');
