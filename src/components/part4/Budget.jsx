import { useState } from 'preact/hooks';
import { Seg } from '../ui.jsx';
import sizes from '../../data/part4/budget.json';

const n = (v) => v.toLocaleString('en-US');

export default function Budget() {
  const [size, setSize] = useState(200000);
  const [on, setOn] = useState({ rules: true });
  const [last, setLast] = useState(null);
  const items = sizes.filter((x) => on[x.id]);
  const used = items.reduce((s, x) => s + x.tok, 0);
  const over = used > size;
  const l = sizes.find((x) => x.id === last);
  return (
    <figure class="lab not-content">
      <div class="lab-top"><Seg label="Context window" options={[{ value: 200000, label: '200,000 tokens' }, { value: 1000000, label: '1 million tokens' }]} value={size} onChange={setSize} />
        <p class="case" aria-live="polite">{over ? 'Does not fit' : used / size < 0.01 ? 'Less than 1% full' : `${Math.round((used / size) * 100)}% full`}</p></div>
      <div class={`p4-window ${over ? 'over' : ''}`} role="img" aria-label={`${n(used)} of ${n(size)} tokens used`}>
        {items.map((x) => <i key={x.id} class={x.id === last ? 'new' : ''} style={{ width: `${(x.tok / Math.max(size, used)) * 100}%` }} />)}
      </div>
      <p aria-live="polite"><strong>{n(used)}</strong> of {n(size)} tokens. {over ? 'The app has to cut something before it can send this.' : `At $2 per million, reading this costs ${((used * 2) / 1e4).toFixed(used < 5000 ? 1 : 0)} cents on every turn, before any caching.`}</p>
      <div class="p4-switches">
        {sizes.map((x) => <button type="button" key={x.id} aria-pressed={!!on[x.id]} onClick={() => { setOn({ ...on, [x.id]: !on[x.id] }); setLast(on[x.id] ? null : x.id); }}><span class="p4-box" aria-hidden="true" /><span><b>{x.name}</b><small>{n(x.tok)} tokens</small></span></button>)}
      </div>
      {l && <p aria-live="polite"><strong>{l.name}.</strong> {l.note}</p>}
    </figure>
  );
}
