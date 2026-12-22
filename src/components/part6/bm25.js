/** Keyword search in the browser. Same words, same formula and same settings as recordings/search.py. */
const STOP = new Set("a an the is it its i i'm m s t to of in on at do does what how can my me my and or if for will that this out want get much be".split(' '));
const words = (s) => s.toLowerCase().match(/[a-z0-9]+(?:-[0-9]+)?/g) ?? [];

export function makeIndex(docs) {
  const all = docs.map(words);
  const mean = all.reduce((n, d) => n + d.length, 0) / all.length;
  const df = {};
  all.forEach((d) => new Set(d).forEach((w) => { df[w] = (df[w] ?? 0) + 1; }));
  const rarity = (w) => Math.log(1 + (all.length - (df[w] ?? 0) + 0.5) / ((df[w] ?? 0) + 0.5));
  return {
    terms: (q) => [...new Set(words(q))].map((w) => ({ w, skip: STOP.has(w), df: df[w] ?? 0, weight: rarity(w) })),
    search: (q) => {
      const terms = words(q).filter((w) => !STOP.has(w));
      return all.map((d, i) => {
        const parts = terms.map((w) => {
          const c = d.filter((x) => x === w).length;
          return { w, s: c ? (rarity(w) * c * 2.5) / (c + 1.5 * (0.25 + (0.75 * d.length) / mean)) : 0 };
        }).filter((p) => p.s);
        return { i, parts, s: parts.reduce((n, p) => n + p.s, 0) };
      }).filter((r) => r.s).sort((a, b) => b.s - a.s);
    },
  };
}
