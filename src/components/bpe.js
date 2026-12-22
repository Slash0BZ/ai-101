// The GPT-2 tokenizer, run in the browser. It cuts text into words, then joins the most common pairs.
import url from '../data/gpt2-merges.txt?url';

const WORDS = /'s|'t|'re|'ve|'m|'ll|'d| ?\p{L}+| ?\p{N}+| ?[^\s\p{L}\p{N}]+|\s+(?!\S)|\s+/gu;
const bytes = [];
for (let b = 0; b < 256; b += 1) if ((b >= 33 && b <= 126) || (b >= 161 && b <= 172) || b >= 174) bytes.push(b);
const printable = bytes.length;
for (let b = 0; b < 256; b += 1) if (!bytes.slice(0, printable).includes(b)) bytes.push(b);
const toChar = {};
const toByte = {};
bytes.forEach((b, i) => { const c = String.fromCharCode(i < printable ? b : 256 + i - printable); toChar[b] = c; toByte[c] = b; });

let ranks;
/** Fetches the merge list once. */
export async function load() {
  if (!ranks) {
    ranks = fetch(url).then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then((t) => new Map(t.split('\n').slice(1).filter(Boolean).map((l, i) => [l.trimEnd(), i])));
    ranks.catch(() => { ranks = undefined; });
  }
  return ranks;
}

/** Returns [{ text, key }]. A token that holds part of a character has no text of its own. */
export function encode(text, merges) {
  const out = [];
  for (const word of text.match(WORDS) ?? []) {
    let p = [...new TextEncoder().encode(word)].map((b) => toChar[b]);
    while (p.length > 1) {
      let best = Infinity;
      let at = -1;
      for (let i = 0; i < p.length - 1; i += 1) { const r = merges.get(`${p[i]} ${p[i + 1]}`); if (r < best) { best = r; at = i; } }
      if (at < 0) break;
      p.splice(at, 2, p[at] + p[at + 1]);
    }
    p.forEach((t) => {
      const raw = Uint8Array.from([...t].map((c) => toByte[c]));
      let shown = null;
      try { shown = new TextDecoder('utf-8', { fatal: true }).decode(raw); } catch { /* part of a character */ }
      out.push({ text: shown, key: t });
    });
  }
  return out;
}
