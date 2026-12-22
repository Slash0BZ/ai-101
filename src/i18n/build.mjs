// Writes the Chinese figures to src/zh/, which is not in git. Every figure has one source, in src/components/.
// Its Chinese text is in src/i18n/zh/, and this file puts the two together each time the site is built.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { readPairs, segments } from './segments.mjs';

const OUT = 'src/zh', TEXT = 'src/i18n/zh';
const files = (dir) => readdirSync(dir, { recursive: true }).map(String).sort();
const asJson = (en) => JSON.parse(`"${en}"`);

export function buildChinese() {
  const stale = [];
  const put = (path, text) => { mkdirSync(dirname(path), { recursive: true }); if (!existsSync(path) || readFileSync(path, 'utf8') !== text) writeFileSync(path, text); written.add(path); };
  const written = new Set();
  const pairs = (path) => (existsSync(path) ? readPairs(readFileSync(path, 'utf8')) : new Map());

  for (const f of files('src/data').filter((f) => f.endsWith('.json'))) {
    const map = pairs(join(TEXT, 'data', f.replace(/\.json$/, '.txt')));
    if (!map.size) continue;
    const zh = new Map([...map].map(([a, b]) => [asJson(a), asJson(b)]));
    const used = new Set();
    const swap = (v) => (typeof v === 'string' ? (zh.has(v) ? (used.add(v), zh.get(v)) : v) : Array.isArray(v) ? v.map(swap) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, swap(x)])) : v);
    put(join(OUT, 'data', f), JSON.stringify(swap(JSON.parse(readFileSync(join('src/data', f), 'utf8')))));
    for (const en of zh.keys()) if (!used.has(en)) stale.push(`data/${f}: ${en}`);
  }

  for (const f of files('src/components').filter((f) => /\.(jsx|js|astro)$/.test(f))) {
    const from = join('src/components', f), to = join(OUT, 'components', f);
    let code = readFileSync(from, 'utf8');
    const map = pairs(join(TEXT, 'components', f.replace(/\.\w+$/, '.txt')));
    if (map.size) {
      const used = new Set();
      if (f.endsWith('.astro')) {
        for (const [en, zh] of map) if (code.includes(en)) { code = code.replaceAll(en, () => zh); used.add(en); }
      } else {
        for (const s of segments(code).reverse()) if (map.has(s.text)) { code = code.slice(0, s.start) + map.get(s.text) + code.slice(s.end); used.add(s.text); }
      }
      for (const en of map.keys()) if (!used.has(en)) stale.push(`components/${f}: ${en}`);
    }
    // Files without a Chinese copy are read from their original place.
    code = code.replace(/(from\s+|import\s+|import\(|new URL\()(['"])(\.\.?\/[^'"]+)\2/g, (all, head, q, path) => {
      const real = resolve(dirname(from), path);
      const copy = join(OUT, relative(resolve('src'), real));
      if (written.has(copy) || (real.startsWith(resolve('src/components')) && /\.(jsx|js|astro)$/.test(real))) return all;
      let rel = relative(dirname(resolve(to)), real); if (!rel.startsWith('.')) rel = `./${rel}`;
      return `${head}${q}${rel}${q}`;
    });
    // import.meta.glob paths are also used as keys, so every mention moves together.
    for (const [, dir] of [...code.matchAll(/import\.meta\.glob\(['"](\.\.?\/[^'"*]+\/)/g)]) code = code.replace(new RegExp(`(?<!/)${dir.replace(/[.\/]/g, '\\$&')}`, 'g'), `${relative(dirname(resolve(to)), resolve(dirname(from), dir))}/`);
    put(to, code);
  }
  if (existsSync(OUT)) for (const f of files(OUT)) { const p = join(OUT, f); if (/\.\w+$/.test(f) && !written.has(p)) rmSync(p); }
  return stale;
}
