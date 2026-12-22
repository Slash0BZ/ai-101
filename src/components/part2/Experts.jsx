import { useState } from 'preact/hooks';
import data from '../../data/part2/experts.json';
import { Seg, Slider } from '../ui.jsx';

const { shown, texts, experts } = data;
const PAIRS = [{ value: 'es', label: 'Spanish' }, { value: 'code', label: 'Python' }, { value: 'math', label: 'Algebra' }];
// The eight experts a text uses most in a layer. The first token is left out, because it is treated specially.
const favourites = (t, l) => {
  const n = Array(experts).fill(0);
  t.layers[l].slice(1).forEach((p) => p.forEach((e) => { n[e] += 1; }));
  return n.map((c, e) => [c, e]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, 8).map((x) => x[1]);
};
const text = (id) => texts.find((t) => t.id === id);

export default function Experts() {
  const [other, setOther] = useState('es');
  const [l, setL] = useState(3);
  const [side, setSide] = useState('en');
  const [at, setAt] = useState(null);
  const a = favourites(text('en'), l), b = favourites(text(other), l);
  const both = a.filter((e) => b.includes(e)).length;
  const now = at === null ? null : text(side).layers[l][at];
  const line = (id) => (
    <p class="p2-sent" role="group" aria-label={`${text(id).label} text`}>{text(id).words.map((w, i) => <button type="button" key={i} aria-pressed={side === id && at === i} onClick={() => { if (side === id && at === i) setAt(null); else { setSide(id); setAt(i); } }}>{w === ' ' ? '\u00a0' : w}</button>)}</p>
  );
  return (
    <figure class="lab not-content">
      <div class="p2-key"><b><i class="a" />English</b>{line('en')}</div>
      <div class="p2-key"><b><i class="b" />{text(other).label}</b>{line(other)}</div>
      <Seg label="Compare English with" options={PAIRS} value={other} onChange={(v) => { setOther(v); setAt(null); }} />
      <Slider label="Layer" min={0} max={shown.length - 1} step={1} value={l} onInput={setL} format={(v) => `${shown[v]} of 40`} />
      <div class="p2-experts" role="img" aria-label={`64 experts. The two texts share ${both} of their 8 favourites`}>
        {Array.from({ length: experts }, (_, e) => <i key={e} class={now ? (now.includes(e) ? 'tok' : '') : `${a.includes(e) ? 'a' : ''} ${b.includes(e) ? 'b' : ''}`} />)}
      </div>
      <p aria-live="polite">{now ? <>For “<strong>{text(side).words[at].trim() || 'space'}</strong>”, this layer runs 6 of its 64 experts. The other 58 do nothing. Tap the word again to see the whole texts.</> : <>Marked are the 8 experts each text uses most in this layer. The two texts have <strong>{both} of 8</strong> in common. Tap a word to see its own experts.</>}</p>
    </figure>
  );
}
