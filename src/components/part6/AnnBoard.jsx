import { useState } from 'preact/hooks';
import ann from '../../data/part6/ann.json';
import { Slider } from '../ui.jsx';

const runs = [...ann.runs.slice(1), ann.runs[0]];
const exact = ann.runs[0];

export default function AnnBoard() {
  const [n, setN] = useState(2);
  const [e, setE] = useState(0);
  const r = runs[n];
  const x = ann.examples[e];
  return (
    <figure class="lab not-content">
      <Slider label="How hard the index looks" min={0} max={runs.length - 1} step={1} value={n} onInput={setN} format={(v) => (runs[v].ef ? `keeps ${runs[v].ef} candidates` : 'checks everything')} />
      <div class="bill" aria-live="polite">
        <div><strong>{r.seen.toLocaleString('en-US')}</strong>of {ann.count.toLocaleString('en-US')} descriptions compared</div>
        <div><strong>{(r.recall * 100).toFixed(1)}%</strong>of the true ten closest found</div>
        <div><strong>{r.ms.toFixed(2)} ms</strong>{r.ef ? `per search, ${Math.round(exact.ms / r.ms)} times faster` : 'per search'}</div>
      </div>
      <label class="pick">What the search finds
        <select value={e} onChange={(ev) => setE(Number(ev.currentTarget.value))}>{ann.examples.map((a, i) => <option value={i} key={i}>{a.q}</option>)}</select>
      </label>
      <ul class="p6-plain">{x.hits.slice(0, 4).map(([name, d, s]) => <li key={name}><b>{s.toFixed(2)}</b><p><code>{name}</code> {d}</p></li>)}</ul>
    </figure>
  );
}
