// Finds the text a reader sees in a figure: JSX text, string literals and template strings.
// The Chinese build replaces these pieces by position, and scripts/zh.mjs lists the ones that still need a translation.
import { parse } from '@babel/parser';

const SKIP_ATTR = new Set(['class', 'className', 'key', 'type', 'role', 'style', 'href', 'src', 'd', 'viewBox', 'id', 'for', 'htmlFor', 'name', 'fill', 'stroke', 'transform', 'points', 'preload', 'aria-live', 'aria-hidden', 'text-anchor', 'dominant-baseline', 'stroke-width', 'stroke-dasharray', 'markerEnd', 'marker-end', 'textAnchor', 'preserveAspectRatio', 'xmlns']);
const LETTER = /\p{L}/u;
const LONG = 700;

/** Returns [{ start, end, text }], in order and without overlaps. */
export function segments(code) {
  const ast = parse(code, { sourceType: 'module', plugins: ['jsx'] });
  const out = [];
  const add = (start, end) => {
    const raw = code.slice(start, end);
    const lead = raw.match(/^\s*/)[0].length, tail = raw.match(/\s*$/)[0].length;
    // A line break and its indentation are layout. A plain space is part of the text.
    const s = /\n/.test(raw.slice(0, lead)) ? start + lead : start;
    const e = tail && /\n/.test(raw.slice(raw.length - tail)) ? end - tail : end;
    if (e > s && LETTER.test(code.slice(s, e))) out.push({ start: s, end: e, text: code.slice(s, e).replace(/\s*\n\s*/g, ' ') });
  };
  const walk = (n, parent, key) => {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) return n.forEach((x) => walk(x, parent, key));
    if (!n.type) return;
    switch (n.type) {
      case 'ImportDeclaration': case 'ExportAllDeclaration': case 'RegExpLiteral': return;
      case 'JSXAttribute': {
        const name = n.name.name?.name ? `${n.name.namespace.name}:${n.name.name.name}` : n.name.name;
        if (SKIP_ATTR.has(name)) return;
        return walk(n.value, n, name);
      }
      case 'JSXText': return add(n.start, n.end);
      case 'JSXElement': case 'JSXFragment': {
        const kids = n.children;
        const mixed = kids.length > 1 && kids.some((k) => k.type === 'JSXText' && LETTER.test(k.value));
        const from = kids[0]?.start, to = kids[kids.length - 1]?.end;
        // Text mixed with values or inline tags is one piece, so that its order can change.
        if (mixed && to - from <= LONG && !/onClick|onInput|onChange|class="track"/.test(code.slice(from, to))) { walk(n.openingElement, n); return add(from, to); }
        walk(n.openingElement, n); return walk(kids, n, 'children');
      }
      case 'StringLiteral': case 'DirectiveLiteral':
        if (parent?.type === 'BinaryExpression' && ['===', '!==', 'in'].includes(parent.operator)) return;
        if (parent?.type === 'MemberExpression' || parent?.type === 'SwitchCase' || parent?.type === 'Directive') return;
        // An id is code, unless it is written like a label and shown to the reader.
        if (key === 'key' || (parent?.type === 'ObjectProperty' && ['id', 'value', 'kind', 'cls'].includes(parent.key?.name) && !/^\p{Lu}/u.test(n.value))) return;
        return add(n.start + 1, n.end - 1);
      case 'TemplateLiteral':
        if (n.quasis.some((q) => LETTER.test(q.value.raw))) return add(n.start + 1, n.end - 1);
        return walk(n.expressions, n);
    }
    for (const k of Object.keys(n)) {
      if (['loc', 'start', 'end', 'type', 'leadingComments', 'trailingComments', 'innerComments', 'extra'].includes(k)) continue;
      walk(n[k], n, k);
    }
  };
  walk(ast.program);
  return out.sort((a, b) => a.start - b.start).filter((s, i, all) => !i || s.start >= all[i - 1].end);
}

/** Every string value in a JSON file, once each. */
export function jsonStrings(value, seen = new Set()) {
  if (typeof value === 'string') { if (LETTER.test(value)) seen.add(value); }
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => jsonStrings(v, seen));
  return [...seen];
}

/** Reads a translation file: the English on one line, the Chinese on the next, then a blank line. */
export function readPairs(text) {
  const map = new Map();
  for (const block of text.split(/\n\s*\n/)) {
    const lines = block.split('\n').filter((l) => l && !l.startsWith('# '));
    if (!lines.length) continue;
    if (lines.length !== 2) throw new Error(`Expected two lines, English then Chinese, but got ${lines.length}:\n${block}`);
    map.set(lines[0], lines[1]);
  }
  return map;
}
