import { useState } from 'preact/hooks';
import data from '../../data/part2/loss.json';
import { Seg } from '../ui.jsx';

const chance = (l) => { const p = Math.exp(-l); return p > 0.1 ? `${Math.round(p * 100)}%` : p > 0.001 ? `${(p * 100).toFixed(1)}%` : `1 in ${Number((1 / p).toPrecision(2)).toLocaleString('en-US')}`; };

export default function Surprise() {
  const [k, setK] = useState(0);
  const [m, setM] = useState('small');
  const s = data.sizes.find((x) => x.size === m).shown[k];
  const [at, setAt] = useState(17);
  const i = Math.min(at, s.words.length - 1);
  const avg = s.loss.slice(1).reduce((a, b) => a + b, 0) / (s.loss.length - 1);
  return (
    <figure class="lab not-content">
      <div class="p2-axes">
        <div><p class="case">Text</p><Seg label="Text" options={[{ value: 0, label: 'An ordinary evening' }, { value: 1, label: 'A strange one' }]} value={k} onChange={setK} /></div>
        <div><p class="case">Model</p><Seg label="Model" options={data.sizes.map((x) => ({ value: x.size, label: x.name }))} value={m} onChange={setM} /></div>
      </div>
      <div class="p2-heat" role="group" aria-label="Tap a word">
        {s.words.map((w, j) => <button type="button" key={j} class={`${w.startsWith(' ') || j === 0 ? '' : 'join'} ${s.loss[j] > 5 ? 'hi' : ''}`} aria-pressed={j === i} disabled={j === 0} style={{ '--s': j ? Math.min(s.loss[j] / 11, 1) : 0 }} onClick={() => setAt(j)}>{w.trim()}</button>)}
      </div>
      <div class="p2-pair">
        <p class="p2-big" aria-live="polite"><small>Loss on “{s.words[i].trim()}”</small>{s.loss[i].toFixed(1)}<small>The model gave it a chance of {chance(s.loss[i])}</small></p>
        <p class="p2-big"><small>Average loss</small>{avg.toFixed(2)}<small>Lower is better</small></p>
      </div>
      <p class="legend"><span>Expected</span><i class="p2-ramp" /><span>Surprising</span></p>
    </figure>
  );
}
