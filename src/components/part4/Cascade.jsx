import { useState } from 'preact/hooks';
import { Slider } from '../ui.jsx';
import data from '../../data/part4/cascade.json';

const BIG = 20; // The large model costs 20 times as much per message, as between the small and middle price tiers.
const rows = [...data.messages].sort((a, b) => a.sure - b.sure);
const pct = (v) => (v > 0.9999 ? 'over 99.99%' : `${(v * 100).toFixed(v > 0.99 ? 2 : 0)}%`);

export default function Cascade() {
  const [sent, setSent] = useState(0);
  const [at, setAt] = useState(null);
  const ok = (x, i) => (i < sent ? x.big.ok : x.small.ok);
  const right = rows.filter(ok).length;
  const cost = (rows.length + sent * BIG) / (rows.length * BIG);
  const m = at === null ? null : rows[at];
  return (
    <figure class="lab not-content">
      <Slider label="Messages passed on, least sure first" min={0} max={rows.length} step={1} value={sent} onInput={setSent} />
      <div class="p4-dots">
        {rows.map((x, i) => (
          <button type="button" key={i} aria-pressed={i === at} class={`${i < sent ? 'up' : ''} ${ok(x, i) ? '' : 'no'}`} aria-label={`${x.text} ${ok(x, i) ? 'Right' : 'Wrong'}, by the ${i < sent ? 'large' : 'small'} model`} onClick={() => setAt(i)}>{ok(x, i) ? '' : '\u2715'}</button>))}
      </div>
      <p class="legend"><span><i class="p4-small" />Small model answered</span><span><i class="p4-b" />Passed on to the large model</span><span>{'\u2715'} Wrong</span></p>
      <div class="p4-tiles" aria-live="polite">
        <div><p>Sorted correctly</p><strong>{right} of {rows.length}</strong></div>
        <div><p>Passed on if less sure than</p><strong>{sent === 0 ? 'Nothing' : sent === rows.length ? 'Everything' : pct(rows[sent].sure)}</strong></div>
        <div><p>Cost, if the large model alone is 100%</p><strong>{Math.round(cost * 100)}%</strong></div>
      </div>
      <p aria-live="polite">{m ? <><strong>“{m.text}”</strong> The small model said {m.small.desk} and was {pct(m.sure)} sure. The large model said {m.big.desk}. It belongs to {m.desk}.</> : 'Each square is one message, and the small model is least sure about the first ones. Tap one to read it.'}</p>
    </figure>
  );
}
